/**
 * Wiedergabe einer Morse-Zeitachse ueber die Web Audio API.
 *
 * Timing-Grundsatz: Toene werden *nie* von einem Timer ausgeloest. Jeder Ton
 * bekommt seine Start- und Endzeit auf der Uhr des AudioContext (`currentTime`),
 * die in Samples laeuft und von Layout, GC oder einem beschaeftigten Main-Thread
 * unberuehrt bleibt. `setInterval` weckt hier nur den *Planer*, der ein Stueck
 * Zukunft vorbereitet -- verspaetet er sich, verschiebt das keinen einzigen Ton,
 * solange er innerhalb des Vorlauffensters bleibt. (Das ist das Muster aus
 * Chris Wilsons "A Tale of Two Clocks".)
 *
 * Warum das zaehlt: Morse *ist* Timing. Ein um 30 ms verrutschtes dit macht aus
 * korrektem Code eine falsche Lektion.
 */

import type { Schedule } from '../engine/schedule';
import { DEFAULT_TONE_HZ, DEFAULT_VOLUME, TONE_RAMP_SECONDS, VOLUME_RANGE } from '../engine/settings';

export interface PlayerOptions {
  /** Tonhoehe in Hz. Default: DEFAULT_TONE_HZ aus der Engine. */
  frequency?: number;
  /** Lautstaerke innerhalb von VOLUME_RANGE (settings.ts); ausserhalb wird geklemmt. */
  volume?: number;
  /**
   * Ein- und Ausblendzeit pro Ton in Sekunden. Ohne Rampe knackt jeder
   * Tonanfang hoerbar; der Default (TONE_RAMP_SECONDS, 8 ms) veraendert das
   * Timing nicht, weil die Rampe innerhalb der Tondauer liegt.
   */
  rampSeconds?: number;
}

/** Wie eine Wiedergabe aufgehoert hat: von selbst oder durch Abbruch. */
export type PlaybackOutcome = 'ended' | 'stopped';

export interface PlaybackHandle {
  /** Bricht die Wiedergabe ab. Mehrfacher Aufruf ist unschaedlich. */
  stop(): void;
  /**
   * Erfuellt sich am Ende der Zeitachse mit `'ended'` -- oder beim Abbruch
   * (stop(), ein weiteres play()) mit `'stopped'`. Wer nach dem Ton etwas
   * freischaltet, muss die beiden unterscheiden: ein abgebrochener Ton ist
   * nicht zu Ende gehoert.
   */
  finished: Promise<PlaybackOutcome>;
  /**
   * Start des ersten Tons auf der Audio-Uhr (`AudioContext.currentTime`).
   *
   * Steht schon *vor* dem ersten Ton fest, weil die Zeitachse im Voraus geplant
   * wird. Wer Reaktionszeiten misst, braucht diese Uhr -- nicht `Date.now()`.
   */
  startTime: number;
  /** Ende des letzten Tons auf derselben Uhr. */
  endTime: number;
}

/** Wie weit im Voraus geplant wird und wie oft der Planer nachlegt (Sekunden). */
const LOOKAHEAD_SECONDS = 0.3;
const SCHEDULER_INTERVAL_MS = 100;

/** Vorlauf vor dem ersten Ton, damit auch der erste sauber geplant ist. */
const START_OFFSET_SECONDS = 0.1;

/**
 * Zuschlag auf die Ausblendrampe, bevor der Ausgang einer abgebrochenen
 * Wiedergabe getrennt wird. Der Timer laeuft auf der Uhr des Main-Threads,
 * die Rampe auf der Audio-Uhr; der Zuschlag stellt sicher, dass die Rampe
 * sicher vorbei ist. Zu spaet schadet nicht -- der Ausgang steht dann auf null.
 */
const DISCONNECT_MARGIN_MS = 20;

export class MorsePlayer {
  private context: AudioContext | null = null;
  private readonly frequency: number;
  private readonly rampSeconds: number;
  private current: { stop: () => void } | null = null;
  /** Der aktuell gehaltene Ton des Sende-Trainings (keyDown/keyUp), oder null. */
  private keyed: { oscillator: OscillatorNode; envelope: GainNode; downAt: number } | null = null;

  /**
   * Die Lautstaerke (VOLUME_RANGE aus settings.ts) -- als einziger Wert hier
   * veraenderlich.
   *
   * Der Player lebt so lange wie die Seite (an ihm haengt der AudioContext),
   * die Einstellung darf sich dazwischen aendern. Ein neuer Player je
   * Lautstaerke haette einen neuen Kontext -- und damit eine neue Uhr, auf der
   * keine Reaktionszeit mehr vergleichbar waere (CLAUDE.md 2.1).
   *
   * Gesetzt wird sie vor dem naechsten `play()`; eine laufende Wiedergabe
   * behaelt bis zu ihrem Ende den Wert, mit dem sie begonnen hat -- sonst
   * spraenge die Lautstaerke mitten im Wort.
   */
  private currentVolume: number;

  constructor(options: PlayerOptions = {}) {
    this.frequency = options.frequency ?? DEFAULT_TONE_HZ;
    this.currentVolume = clampVolume(options.volume ?? DEFAULT_VOLUME);
    this.rampSeconds = options.rampSeconds ?? TONE_RAMP_SECONDS;
  }

  get volume(): number {
    return this.currentVolume;
  }

  set volume(value: number) {
    this.currentVolume = clampVolume(value);
  }

  /**
   * Der aktuelle Stand der Audio-Uhr in Sekunden.
   *
   * Vor `resume()` gibt es noch keinen Kontext und damit keine Uhr -- dann 0.
   * Zeitstempel fuer Reaktionszeiten kommen von hier, damit Ton und Messung
   * dieselbe Zeitbasis haben.
   */
  get currentTime(): number {
    return this.context?.currentTime ?? 0;
  }

  /**
   * Legt den AudioContext an bzw. weckt ihn auf.
   *
   * Muss aus einer echten Nutzergeste heraus laufen -- Browser starten Audio
   * sonst nicht. Deshalb ruft die UI das beim Klick auf "Abspielen" auf.
   *
   * Geweckt wird in jedem Zustand ausser `running`: iOS kennt neben
   * `suspended` auch `interrupted` (nach Anruf oder Siri), und ein Kontext,
   * der dort stehen bleibt, liesse die Wiedergabe fuer immer haengen.
   */
  async resume(): Promise<void> {
    this.context ??= new AudioContext();
    if (this.context.state !== 'running') await this.context.resume();
  }

  /**
   * Spielt `schedule` ab. `frequencyHz` ueberschreibt die Tonhoehe fuer diese
   * eine Wiedergabe -- die Klang-Variabilitaet (engine/variability.ts) zieht
   * pro Sitzung bzw. pro Abfrage, und der Player soll dafuer nicht jedes Mal
   * neu gebaut werden (der AudioContext haengt an ihm).
   */
  play(
    schedule: Schedule,
    onProgress?: (elapsedSeconds: number) => void,
    frequencyHz?: number,
  ): PlaybackHandle {
    // Nur die Wiedergabe abloesen -- ein gehaltener Tast-Ton gehoert nicht
    // dazu (siehe keyDown()).
    this.stopPlayback();

    const context = this.context;
    if (context === null) {
      throw new Error('resume() muss vor play() aufgerufen werden (Browser-Autoplay-Regel)');
    }

    const startTime = context.currentTime + START_OFFSET_SECONDS;
    let nextIndex = 0;
    let stopped = false;
    let resolveFinished: (outcome: PlaybackOutcome) => void;
    const finished = new Promise<PlaybackOutcome>((resolve) => {
      resolveFinished = resolve;
    });
    // Einmal je Wiedergabe gelesen: der Planer legt Toene nach, waehrend sie
    // laeuft, und alle sollen gleich laut sein.
    const volume = this.currentVolume;
    const toneHz = frequencyHz ?? this.frequency;

    const master = context.createGain();
    master.gain.value = 1;
    master.connect(context.destination);

    const scheduleWindow = () => {
      const horizon = context.currentTime + LOOKAHEAD_SECONDS;
      while (nextIndex < schedule.tones.length) {
        const tone = schedule.tones[nextIndex];
        const toneStart = startTime + tone.start;
        if (toneStart > horizon) break;
        this.scheduleTone(context, master, toneStart, tone.duration, toneHz, volume);
        nextIndex += 1;
      }
    };

    const timer = setInterval(() => {
      if (stopped) return;
      scheduleWindow();
      if (nextIndex >= schedule.tones.length && context.currentTime >= startTime + schedule.duration) {
        finish();
      }
    }, SCHEDULER_INTERVAL_MS);

    // Das erste Fenster sofort, nicht erst beim naechsten Tick.
    scheduleWindow();

    let progressFrame = 0;
    if (onProgress) {
      const tick = () => {
        if (stopped) return;
        onProgress(Math.max(0, context.currentTime - startTime));
        progressFrame = requestAnimationFrame(tick);
      };
      progressFrame = requestAnimationFrame(tick);
    }

    const settle = (outcome: PlaybackOutcome) => {
      stopped = true;
      clearInterval(timer);
      if (progressFrame) cancelAnimationFrame(progressFrame);
      this.current = null;
      resolveFinished(outcome);
    };

    const finish = () => {
      if (stopped) return;
      master.disconnect();
      settle('ended');
    };

    const abort = () => {
      if (stopped) return;
      // Kurz ausblenden statt hart trennen -- sonst knackt es beim Abbrechen.
      const now = context.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + this.rampSeconds);
      // Getrennt wird erst, wenn die Rampe vorbei ist -- sofort getrennt waere
      // sie nie zu hoeren. Der Timer loest keinen Ton aus, er raeumt nur ab;
      // das Versprechen wartet nicht auf ihn.
      setTimeout(() => master.disconnect(), this.rampSeconds * 1000 + DISCONNECT_MARGIN_MS);
      settle('stopped');
    };

    this.current = { stop: abort };
    return { stop: abort, finished, startTime, endTime: startTime + schedule.duration };
  }

  /**
   * Bringt alles zum Schweigen: bricht eine laufende Wiedergabe ab und
   * beendet einen gehaltenen Tast-Ton (wie `keyUp()`). Die UI ruft das beim
   * Aufraeumen -- danach darf nichts mehr klingen.
   */
  stop(): void {
    this.stopPlayback();
    this.keyUp();
  }

  /** Bricht nur die laufende `play()`-Wiedergabe ab. */
  private stopPlayback(): void {
    this.current?.stop();
    this.current = null;
  }

  /**
   * Beginnt einen gehaltenen Ton -- die Tastung des Sende-Trainings
   * (engine/sending.ts). Gibt den Zeitpunkt des Rampenstarts auf der Audio-Uhr
   * zurueck, damit die Dauer des Elements exakt aus zwei Zeitstempeln
   * hervorgeht (CLAUDE.md 2.1: nie `Date.now()`).
   *
   * **Keine Vorlaufzeit wie bei `play()`.** Dort ist die ganze Zeitachse im
   * Voraus bekannt, hier nicht -- wann `keyUp()` kommt, weiss niemand vorher.
   * Der Ton beginnt deshalb bei `context.currentTime` selbst: die einzige
   * verbleibende Abweichung zwischen dem angeforderten Gate-Zeitpunkt (der
   * Tastendruck) und dem tatsaechlichen Rampenstart ist die Zeit, die diese
   * Zeile hier braucht, um zu laufen -- und die liegt bei einem synchronen
   * Aufruf ohne zusaetzliche Wartezeit im Mikrosekundenbereich (siehe
   * player.test.ts, das genau das gegen eine kontrollierte Uhr misst).
   *
   * **`keyDown()` waehrend einer laufenden `play()`-Wiedergabe ist bewusst
   * sauber getrennt, nicht gesperrt.** Beide Pfade bauen ihren eigenen
   * Oszillator und ihre eigene Huellkurve und teilen sich nichts als den
   * `AudioContext` -- `play()` ruft nie in `keyed` hinein und umgekehrt. Eine
   * Sperre haette hier eine zweite Zustandsmaschine gebraucht (wer darf
   * gerade, wer wartet), obwohl der Player selbst nicht rechnet -- er spielt
   * ab, er entscheidet nicht, was wann darf (CLAUDE.md 4: Wiedergabe rechnet
   * nicht). Diese Entscheidung trifft die UI: der Sende-Screen deaktiviert
   * die Taste, waehrend die Referenz ("Hear it") laeuft -- dasselbe Muster,
   * mit dem auch das Antwort-Gitter des Trainings waehrend des Tons
   * deaktiviert ist. Zwei gleichzeitig klingende Toene sind damit ein
   * UI-Zustand, den es nicht gibt, keine Eigenschaft, die der Player selbst
   * durchsetzen muesste.
   *
   * Ein wiederholter Aufruf, waehrend schon ein Ton gehalten wird, ist
   * unschaedlich und liefert denselben Startzeitpunkt zurueck: er baut
   * keinen zweiten Oszillator. Das ist Verteidigung in der Tiefe -- die UI
   * filtert wiederholte `keydown`-Ereignisse bei gehaltener Taste selbst
   * ueber `event.repeat` (sonst wuerde aus einem Strich eine Kette von
   * Punkten, #101e).
   */
  keyDown(frequencyHz?: number): number {
    const context = this.context;
    if (context === null) {
      throw new Error('resume() muss vor keyDown() aufgerufen werden (Browser-Autoplay-Regel)');
    }
    // Verteidigung in der Tiefe (#101e): der Player selbst antwortet auf
    // einen wiederholten keyDown() waehrend gehaltener Taste mit dem
    // *urspruenglichen* Startzeitpunkt, nicht mit einem neuen -- er baut
    // keinen zweiten Ton.
    if (this.keyed !== null) return this.keyed.downAt;

    const now = context.currentTime;
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequencyHz ?? this.frequency;

    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0, now);
    envelope.gain.linearRampToValueAtTime(this.currentVolume, now + this.rampSeconds);

    oscillator.connect(envelope);
    envelope.connect(context.destination);
    oscillator.start(now);

    this.keyed = { oscillator, envelope, downAt: now };
    return now;
  }

  /**
   * Beendet den gehaltenen Ton. Ohne einen laufenden ist der Aufruf
   * unschaedlich und liefert die aktuelle Audio-Uhr zurueck (0 ohne Kontext).
   *
   * Dieselbe Ausblendrampe wie beim Abbruch einer Wiedergabe (`abort` in
   * `play()`): kurz ausblenden statt hart trennen, sonst knackt es.
   */
  keyUp(): number {
    const context = this.context;
    if (context === null || this.keyed === null) return context?.currentTime ?? 0;

    const { oscillator, envelope } = this.keyed;
    const now = context.currentTime;

    envelope.gain.cancelScheduledValues(now);
    envelope.gain.setValueAtTime(envelope.gain.value, now);
    envelope.gain.linearRampToValueAtTime(0, now + this.rampSeconds);

    const stopAt = now + this.rampSeconds;
    oscillator.stop(stopAt);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };

    this.keyed = null;
    return now;
  }

  /** Ein einzelner Ton: eigener Oszillator, Huellkurve auf der Audio-Uhr. */
  private scheduleTone(
    context: AudioContext,
    destination: GainNode,
    startTime: number,
    duration: number,
    frequencyHz: number,
    volume: number,
  ): void {
    // Die Rampen muessen in den Ton passen, sonst ueberlappen sie sich.
    const ramp = Math.min(this.rampSeconds, duration / 3);
    const endTime = startTime + duration;

    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequencyHz;

    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0, startTime);
    envelope.gain.linearRampToValueAtTime(volume, startTime + ramp);
    envelope.gain.setValueAtTime(volume, endTime - ramp);
    envelope.gain.linearRampToValueAtTime(0, endTime);

    oscillator.connect(envelope);
    envelope.connect(destination);
    oscillator.start(startTime);
    oscillator.stop(endTime + ramp);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
  }
}

/**
 * Lautstaerke in die zulaessige Spanne ziehen.
 *
 * Die Grenzen stehen in der Engine (settings.ts), nicht hier: der Player ist
 * die Wiedergabe, nicht die Quelle der Kennwerte.
 */
function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_VOLUME;
  return Math.min(VOLUME_RANGE.max, Math.max(VOLUME_RANGE.min, value));
}
