/**
 * Tests für `MorsePlayer.keyDown()`/`keyUp()` -- die Tastung des
 * Sende-Trainings (Ruling #90, Präzisierungen #101).
 *
 * Node kennt keinen `AudioContext`; darum steht hier eine minimale Attrappe,
 * gerade genug, um die Zeitpunkte zu prüfen, die der Player zurückgibt. Sie
 * simuliert keine echte Uhr -- `currentTime` wird vom Test selbst gesetzt,
 * wie eine kontrollierte Stoppuhr, damit sich die Abweichung zwischen einem
 * angeforderten Gate-Zeitpunkt und dem tatsächlichen Rampenstart exakt
 * nachrechnen lässt (CLAUDE.md 2.1, 7: Ton-Timing < 1 ms).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MorsePlayer } from './player';

interface ParamEvent {
  kind: 'set' | 'ramp' | 'cancel';
  value: number;
  time: number;
}

class FakeAudioParam {
  value = 0;
  /** Alles, was auf der Audio-Uhr geplant wurde -- mit dem geplanten Zeitpunkt. */
  events: ParamEvent[] = [];
  setValueAtTime(value: number, time = 0) {
    this.value = value;
    this.events.push({ kind: 'set', value, time });
  }
  linearRampToValueAtTime(value: number, time = 0) {
    this.value = value;
    this.events.push({ kind: 'ramp', value, time });
  }
  cancelScheduledValues(time = 0) {
    // Attrappe: es wird nie tatsaechlich in der Zukunft geplant, es gibt
    // nichts zurueckzunehmen -- nur vermerkt wird der Aufruf.
    this.events.push({ kind: 'cancel', value: this.value, time });
  }
}

class FakeGainNode {
  gain = new FakeAudioParam();
  connected = false;
  disconnectCalls = 0;
  connect() {
    this.connected = true;
  }
  disconnect() {
    this.connected = false;
    this.disconnectCalls += 1;
  }
}

class FakeOscillatorNode {
  type = 'sine';
  frequency = { value: 0 };
  onended: (() => void) | null = null;
  startedAt: number | null = null;
  stoppedAt: number | null = null;
  connect() {}
  disconnect() {}
  start(time = 0) {
    this.startedAt = time;
  }
  stop(time = 0) {
    this.stoppedAt = time;
  }
}

class FakeAudioContext {
  currentTime = 0;
  state: 'running' | 'suspended' | 'interrupted' = 'suspended';
  destination = {};
  resumeCalls = 0;
  /** In der Reihenfolge ihrer Erzeugung -- der Test liest daran ab, was geplant wurde. */
  gains: FakeGainNode[] = [];
  oscillators: FakeOscillatorNode[] = [];
  createGain() {
    const node = new FakeGainNode();
    this.gains.push(node);
    return node as unknown as GainNode;
  }
  createOscillator() {
    const node = new FakeOscillatorNode();
    this.oscillators.push(node);
    return node as unknown as OscillatorNode;
  }
  async resume() {
    this.resumeCalls += 1;
    this.state = 'running';
  }
}

let context: FakeAudioContext;

beforeEach(() => {
  context = new FakeAudioContext();
  // `new AudioContext()` im Player: eine Funktion, die per `new` aufgerufen
  // wird und ein Objekt zurueckgibt, liefert laut Sprachdefinition dieses
  // Objekt statt eines frischen `this` -- so bekommt jeder Player dieselbe,
  // vom Test steuerbare Attrappe.
  vi.stubGlobal(
    'AudioContext',
    function FakeAudioContextConstructor(this: unknown) {
      return context;
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function readyPlayer(): Promise<MorsePlayer> {
  const player = new MorsePlayer();
  await player.resume();
  return player;
}

describe('keyDown/keyUp: Zeitpunkte kommen von der Audio-Uhr', () => {
  it('liefert exakt die aktuelle Audio-Uhr zurueck, ohne eigene Vorlaufzeit', async () => {
    const player = await readyPlayer();

    context.currentTime = 10;
    const downAt = player.keyDown(600);
    // Keine SchedulING-Abweichung durch den Player selbst: der Rueckgabewert
    // ist exakt `context.currentTime` zum Zeitpunkt des Aufrufs -- anders als
    // `play()` (START_OFFSET_SECONDS Vorlauf) gibt es hier nichts, dessen
    // Zukunft schon feststuende.
    expect(downAt).toBe(10);

    context.currentTime = 10.06;
    const upAt = player.keyUp();
    expect(upAt).toBe(10.06);
  });

  it('misst ein dit-langes Element auf 1 ms genau nach', async () => {
    const player = await readyPlayer();

    context.currentTime = 0;
    const downAt = player.keyDown();
    context.currentTime = 0.06;
    const upAt = player.keyUp();

    expect(upAt - downAt).toBeCloseTo(0.06, 3);
  });

  it('ist ohne resume() nicht bedienbar', () => {
    const player = new MorsePlayer();
    expect(() => player.keyDown()).toThrow();
  });

  it('ist ohne einen gehaltenen Ton ein unschaedlicher Aufruf', async () => {
    const player = await readyPlayer();
    context.currentTime = 5;
    expect(player.keyUp()).toBe(5);
  });
});

describe('keyDown waehrend gehaltener Taste (#101e: event.repeat)', () => {
  it('baut bei wiederholtem keyDown keinen zweiten Ton -- derselbe Startzeitpunkt', async () => {
    const player = await readyPlayer();

    context.currentTime = 1;
    const first = player.keyDown();
    context.currentTime = 1.5;
    // Ein zweiter keyDown() waehrend die Taste noch gehalten wird (die UI
    // filtert das ueber event.repeat; dies ist Verteidigung in der Tiefe im
    // Player selbst) -- er darf die Dauer des Elements nicht verlaengern.
    const second = player.keyDown();

    expect(second).toBe(first);
  });
});

describe('keyDown/keyUp neben einer laufenden play()-Wiedergabe', () => {
  /**
   * Entscheidung (Ruling #90, Teil B.4): **sauber getrennt, nicht gesperrt.**
   * `keyDown()`/`keyUp()` bauen ihren eigenen Oszillator und ihre eigene
   * Huellkurve und ruehren `play()`s Zustand nicht an -- die UI sorgt dafuer,
   * dass beide Wege nie gleichzeitig bedient werden (die Sende-Taste ist
   * deaktiviert, waehrend die Referenz "Hear it" laeuft), aber der Player
   * selbst braucht dafuer keine Sperre. Siehe Kopfkommentar an `keyDown()`.
   */
  it('laesst sich waehrend einer laufenden Wiedergabe bedienen, ohne sie zu beeinflussen', async () => {
    const player = await readyPlayer();

    context.currentTime = 0;
    const handle = player.play({
      tones: [{ start: 0, duration: 0.06 }],
      characters: [],
      duration: 0.06,
      unsupported: [],
    });

    context.currentTime = 2;
    const downAt = player.keyDown(700);
    expect(downAt).toBe(2);

    context.currentTime = 2.06;
    const upAt = player.keyUp();
    expect(upAt).toBeCloseTo(2.06, 5);

    // Die Wiedergabe lief die ganze Zeit unberuehrt weiter -- sie kennt
    // `keyed` nicht und `stop()` auf ihr wirkt weiterhin normal.
    expect(() => handle.stop()).not.toThrow();
  });
});

/**
 * `play()` gegen eine kontrollierte Audio-Uhr und kuenstliche Timer.
 *
 * Die Attrappe laesst die Uhr nicht selbst laufen: der Test stellt
 * `context.currentTime` und weckt danach den Planer ueber die Fake-Timer. So
 * ist nachpruefbar, dass die Tonzeiten von der Audio-Uhr kommen und nicht vom
 * Timer (CLAUDE.md 2.1).
 */
describe('play(): Planung auf der Audio-Uhr', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function scheduleOf(starts: number[], duration: number) {
    return {
      tones: starts.map((start) => ({ start, duration: 0.06 })),
      characters: [],
      duration,
      unsupported: [],
    };
  }

  /** Stellt die Audio-Uhr und weckt den Planer einmal. */
  function advanceClockTo(seconds: number) {
    context.currentTime = seconds;
    vi.advanceTimersByTime(100);
  }

  it('plant jeden Ton bei startTime + tone.start, aber nur innerhalb des Vorlaufs', async () => {
    const player = await readyPlayer();
    context.currentTime = 5;

    const handle = player.play(scheduleOf([0, 0.12, 0.5], 0.56));

    // Start 100 ms nach "jetzt", Vorlauf 300 ms: die Toene bei 5,10 und 5,22
    // liegen im Fenster bis 5,30, der bei 5,60 noch nicht.
    expect(handle.startTime).toBeCloseTo(5.1, 9);
    expect(handle.endTime).toBeCloseTo(5.66, 9);
    expect(context.oscillators.map((o) => o.startedAt)).toHaveLength(2);
    expect(context.oscillators[0].startedAt).toBeCloseTo(5.1, 9);
    expect(context.oscillators[1].startedAt).toBeCloseTo(5.22, 9);

    // Der Planer wird spaet geweckt (Uhr schon bei 5,35) -- der dritte Ton
    // liegt trotzdem exakt auf 5,60, nicht auf dem Zeitpunkt des Weckens.
    advanceClockTo(5.35);
    expect(context.oscillators).toHaveLength(3);
    expect(context.oscillators[2].startedAt).toBeCloseTo(5.6, 9);
    handle.stop();
  });

  it('meldet nach der Dauer der Zeitachse "ended" und raeumt den Planer ab', async () => {
    const player = await readyPlayer();
    context.currentTime = 5;
    const handle = player.play(scheduleOf([0], 0.06));
    let outcome: string | undefined;
    void handle.finished.then((value) => {
      outcome = value;
    });

    // Kurz vor dem Ende (5,16): noch nichts.
    advanceClockTo(5.15);
    await Promise.resolve();
    expect(outcome).toBeUndefined();

    advanceClockTo(5.16);
    expect(await handle.finished).toBe('ended');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('eine leere Zeitachse endet von selbst', async () => {
    const player = await readyPlayer();
    context.currentTime = 5;
    const handle = player.play(scheduleOf([], 0));

    advanceClockTo(5.1);
    expect(await handle.finished).toBe('ended');
    expect(context.oscillators).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('ein zweites play() beendet das erste mit "stopped" (W1)', async () => {
    const player = await readyPlayer();
    context.currentTime = 5;
    const first = player.play(scheduleOf([0, 1], 1.06));
    const second = player.play(scheduleOf([0], 0.06));

    // Ohne dass ein Timer laeuft: das Versprechen des ersten ist sofort da.
    expect(await first.finished).toBe('stopped');

    advanceClockTo(5.16);
    expect(await second.finished).toBe('ended');
    // Der Planer des abgebrochenen ist ebenso weg wie der des beendeten.
    vi.advanceTimersByTime(1000);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stop() am Handle meldet "stopped" und raeumt den Planer ab', async () => {
    const player = await readyPlayer();
    context.currentTime = 5;
    const handle = player.play(scheduleOf([0, 1], 1.06));

    handle.stop();
    expect(await handle.finished).toBe('stopped');

    // Auch wenn die Uhr ueber das Ende laeuft, plant niemand mehr nach.
    advanceClockTo(7);
    expect(context.oscillators).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('haelt die Lautstaerke ueber eine Wiedergabe fest (W15b)', async () => {
    const player = await readyPlayer();
    player.volume = 0.5;
    context.currentTime = 5;
    const handle = player.play(scheduleOf([0, 0.5], 0.56));

    // Mitten im Wort am Regler gedreht: der zweite Ton wird erst jetzt geplant.
    player.volume = 0.9;
    advanceClockTo(5.35);

    // gains[0] ist der Ausgang der Wiedergabe, danach je Ton eine Huellkurve.
    const peaks = context.gains.slice(1).map((envelope) =>
      Math.max(...envelope.gain.events.map((event) => event.value)),
    );
    expect(peaks).toEqual([0.5, 0.5]);
    handle.stop();

    // Erst die naechste Wiedergabe nimmt den neuen Wert.
    const before = context.gains.length;
    const next = player.play(scheduleOf([0], 0.06));
    const nextPeak = Math.max(...context.gains[before + 1].gain.events.map((event) => event.value));
    expect(nextPeak).toBe(0.9);
    next.stop();
  });

  it('trennt den Ausgang beim Abbruch erst nach der Ausblendrampe (W15c)', async () => {
    const player = await readyPlayer();
    context.currentTime = 5;
    const handle = player.play(scheduleOf([0, 1], 1.06));
    const master = context.gains[0];

    context.currentTime = 5.12;
    handle.stop();

    // Die Rampe ist auf der Audio-Uhr geplant: in 8 ms auf null.
    const ramp = master.gain.events.at(-1);
    expect(ramp?.kind).toBe('ramp');
    expect(ramp?.value).toBe(0);
    expect(ramp?.time).toBeCloseTo(5.128, 9);

    // Das Versprechen wartet nicht auf die Rampe ...
    expect(await handle.finished).toBe('stopped');
    // ... der Ausgang schon: nach 7 ms haengt er noch, sonst waere die Rampe stumm.
    vi.advanceTimersByTime(7);
    expect(master.connected).toBe(true);
    vi.advanceTimersByTime(100);
    expect(master.connected).toBe(false);
  });

  it('ein play() direkt nach dem Abbruch behaelt seinen eigenen Ausgang (W15c)', async () => {
    const player = await readyPlayer();
    context.currentTime = 5;
    player.play(scheduleOf([0, 1], 1.06));
    const second = player.play(scheduleOf([0, 1], 1.06));
    const [firstMaster, secondMaster] = [context.gains[0], context.gains[2]];

    // Die verzoegerte Trennung des ersten darf den zweiten nicht treffen.
    vi.advanceTimersByTime(200);
    expect(firstMaster.connected).toBe(false);
    expect(secondMaster.connected).toBe(true);
    expect(secondMaster.gain.value).toBe(1);
    expect(secondMaster.disconnectCalls).toBe(0);
    second.stop();
  });
});

describe('resume(): weckt jeden nicht laufenden Kontext (W15a)', () => {
  it('weckt auch den iOS-Zustand "interrupted"', async () => {
    context.state = 'interrupted';
    const player = new MorsePlayer();
    await player.resume();
    expect(context.resumeCalls).toBe(1);
    expect(context.state).toBe('running');
  });

  it('laesst einen laufenden Kontext in Ruhe', async () => {
    context.state = 'running';
    const player = new MorsePlayer();
    await player.resume();
    expect(context.resumeCalls).toBe(0);
  });
});

describe('stop(): bringt alles zum Schweigen (W15d)', () => {
  it('beendet auch einen gehaltenen Tast-Ton', async () => {
    const player = await readyPlayer();
    context.currentTime = 3;
    player.keyDown();
    const oscillator = context.oscillators[0];

    context.currentTime = 3.5;
    player.stop();
    // Wie keyUp(): ausblenden, dann anhalten -- 8 ms nach dem Aufruf.
    expect(oscillator.stoppedAt).toBeCloseTo(3.508, 9);

    // Der Ton gilt nicht mehr als gehalten: ein neuer keyDown beginnt neu.
    context.currentTime = 4;
    expect(player.keyDown()).toBe(4);
    player.keyUp();
  });

  it('play() laesst einen gehaltenen Tast-Ton dagegen unberuehrt', async () => {
    const player = await readyPlayer();
    context.currentTime = 3;
    const downAt = player.keyDown();
    const handle = player.play({ tones: [], characters: [], duration: 0, unsupported: [] });

    expect(context.oscillators[0].stoppedAt).toBeNull();
    // Immer noch derselbe gehaltene Ton.
    expect(player.keyDown()).toBe(downAt);
    handle.stop();
    player.keyUp();
  });
});
