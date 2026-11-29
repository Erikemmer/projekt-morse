/**
 * Der Kern-Lernloop als reiner Zustandsautomat: hoeren -> antworten -> Feedback.
 *
 * Retrieval-only. Es gibt keinen Mitlese- oder Berieselungsmodus: auf jeden Ton
 * folgt eine aktive Antwort, und erst danach die Aufloesung. Abrufen ist das, was
 * das Erinnern baut; Zuschauen fuehlt sich nur so an.
 *
 * Zwei Regeln stecken in den Uebergaengen und sind keine Willkuer:
 *
 * - **Waehrend des Hoerens kann man nicht antworten.** Ein Muster ist erst am Ende
 *   eindeutig ('.' ist der Anfang von '..' und von '...'), eine Antwort davor waere
 *   geraten -- und die gemessene Zeit waere Unsinn.
 * - **Alle Zeitstempel liegen auf der Uhr des AudioContext**, nie auf `Date.now()`.
 *   Der Ton wird auf dieser Uhr geplant; mischte man zwei Uhren, waere die
 *   Reaktionszeit die Differenz zweier Groessen, die nichts miteinander zu tun
 *   haben. Diese Datei sieht davon nur Sekunden als Zahl -- sie kennt weder
 *   AudioContext noch DOM.
 */

import { drawFromBag, type Bag } from './bag';
import { maybeGrow } from './growth';
import { beginSession, recordAttempt, type Progress } from './stats';
import { freezeNoticeDue, recordPracticeDay } from './streak';
import { maybeSpeedUp } from './tempo';
import { drawPromptTone, drawSessionSound, type SessionSound } from './variability';

export type Phase =
  /** Zeichen steht bereit, wurde aber noch nicht abgespielt. */
  | 'ready'
  /** Der Ton laeuft. Keine Antwort moeglich, keine Anzeige des Musters. */
  | 'listening'
  /** Ton vorbei, Antwort faellig. Ab hier laeuft die Reaktionszeit. */
  | 'answering'
  /** Antwort gegeben, Aufloesung sichtbar. */
  | 'feedback'
  /** Alle Runden durch. */
  | 'finished';

/**
 * Was fuer ein Lauf das ist.
 *
 * `practice` ist die normale Sitzung ueber den aktiven Zeichensatz.
 * `drill` ist die "Speed round" (engine/drill.ts): dieselben Uebungsregeln,
 * aber ein eigener, kleiner Zeichensatz -- und **ausserhalb des
 * Wachstumsfensters**. Siehe `submitAnswer`.
 */
export type SessionKind = 'practice' | 'drill';

export interface Attempt {
  /** Das gesendete Zeichen. */
  char: string;
  /** Was der Nutzer gewaehlt hat. */
  answer: string;
  correct: boolean;
  /**
   * Sekunden zwischen dem Ende des Tons und der Antwort. Naeherungswert fuer
   * Sicherheit -- er enthaelt auch Motorik und die Suche auf dem Antwort-Gitter.
   *
   * **`null`, wenn kein ehrlicher Wert existiert** (Ruling #103a/#103c): ein
   * gepufferter Anschlag, der vor dem Tonende begann, oder eine Antwort ueber
   * das Tastenfeld, deren Zeit vor allem Suchzeit ist. Richtig oder falsch
   * zaehlt trotzdem voll -- nur die Messreihe bleibt unberuehrt
   * (stats.ts, `recordAttempt`).
   */
  reactionSeconds: number | null;
  /** Wie oft der Ton vor der Antwort wiederholt wurde. */
  replays: number;
}

export interface SessionState {
  /** Normale Sitzung oder Drill -- die Unterschiede stehen bei `SessionKind`. */
  readonly kind: SessionKind;
  /** Die geuebten Zeichen: der aktive Satz aus dem Fortschritt, waechst mit ihm. */
  readonly pool: readonly string[];
  readonly totalRounds: number;
  /** Laufende Runde, 1-basiert. */
  readonly round: number;
  readonly prompt: string;
  /**
   * Der Beutel des laufenden Zyklus (engine/bag.ts, Ruling #103b) -- die noch
   * nicht gezogenen Lose. Leer heisst: der naechste Zug fuellt neu.
   */
  readonly bag: Bag;
  readonly phase: Phase;
  /** Ende des Tons auf der Audio-Uhr, oder null solange nichts geplant ist. */
  readonly promptEndsAt: number | null;
  readonly replays: number;
  readonly attempts: readonly Attempt[];
  readonly lastAttempt: Attempt | null;
  /** Mit dieser Antwort neu eingefuehrtes Zeichen -- fuer die Ankuendigung im Feedback. */
  readonly introduced: string | null;
  /**
   * Mit dieser Antwort gefallene Tempo-Stufe (engine/tempo.ts) -- das Tempo
   * davor und danach, oder null.
   *
   * Steht neben `introduced` und verhaelt sich wie es: gesetzt im Feedback der
   * Antwort, die die Stufe ausgeloest hat, und in `advance` wieder null. Beide
   * Zahlen, weil die Fusszeile die Bewegung zeigt ("10 -> 11 wpm") und nicht
   * nur das Ergebnis.
   *
   * Es koennen nie beide zugleich stehen: Wachstum braucht einen Kandidaten,
   * die Tempo-Progression braucht, dass keiner mehr da ist.
   */
  readonly speedUp: { readonly from: number; readonly to: number } | null;
  /** Fortschritt ueber alle Sitzungen -- Grundlage der Gewichtung. */
  readonly progress: Progress;
  /**
   * Der Kalendertag dieser Sitzung, `YYYY-MM-DD`. Wird hereingereicht statt hier
   * gelesen: die Engine bleibt ohne Uhr und ohne DOM (CLAUDE.md 4).
   */
  readonly today: string;
  /** Der Klang dieser Sitzung: Stufe, Sitzungs-Ton, Gesamttempo (variability.ts). */
  readonly sound: SessionSound;
  /**
   * Die Tonhoehe der laufenden Abfrage. Unter Stufe 2 immer der Sitzungs-Ton;
   * ab Stufe 2 pro Abfrage gezogen. Eine Wiederholung derselben Abfrage
   * behaelt sie -- "noch mal hoeren" wiederholt dasselbe Signal.
   */
  readonly promptToneHz: number;
  /**
   * Ob diese Sitzung die einmalige Variabilitaets-Zeile auf dem Start-Screen
   * zeigt. Nur beim ersten Aktivwerden von Stufe 1 true; das Merken uebernimmt
   * `progress.variabilityNoticeSeen`.
   */
  readonly showVariabilityNotice: boolean;
  /**
   * Wo der eine Satz zum Freeze steht (Review D1e): auf dem Start-Screen
   * dieser Sitzung ('start' -- der Freeze wurde anderswo verdient, etwa in
   * Words oder Send, oder die Zeile kam noch nie dran), auf dem Abschluss
   * ('end' -- diese Sitzung hat ihn gerade verdient) oder nirgends. Das
   * Merken uebernimmt `progress.freezeNoticeSeen`, wie bei der
   * Variabilitaets-Zeile.
   */
  readonly freezeNoticeAt: 'start' | 'end' | null;
}

export interface SessionOptions {
  totalRounds: number;
  progress: Progress;
  /** Zufallszahl in [0,1). Als Parameter, damit Tests nicht wuerfeln muessen. */
  random: () => number;
  /** Kalendertag als `YYYY-MM-DD`. Ebenfalls Parameter, aus demselben Grund. */
  today: string;
  /**
   * Der Heimton dieses Geraets in Hz (engine/deviceSettings.ts). Er traegt die
   * Sitzung auf Variabilitaets-Stufe 0; ab Stufe 1 haben die Baender Vorrang.
   * Fehlt er, bleibt es bei DEFAULT_TONE_HZ.
   */
  homeToneHz?: number;
  /** Normale Sitzung (Default) oder Drill. */
  kind?: SessionKind;
  /**
   * Ein **abweichender** Zeichensatz. Nur der Drill setzt ihn (er uebt gezielt
   * ein paar Zeichen, engine/drill.ts); ohne Angabe bleibt es beim aktiven
   * Satz aus dem Fortschritt. Es gibt bewusst keinen dritten Weg, an einen
   * Pool zu kommen.
   */
  pool?: readonly string[];
}

/**
 * Beginnt eine Sitzung. Geuebt wird der aktive Zeichensatz aus dem Fortschritt
 * -- oder, nur beim Drill, der mitgegebene kleine Satz (engine/drill.ts).
 */
export function createSession(options: SessionOptions): SessionState {
  const pool = options.pool ?? options.progress.activeCharacters;
  if (pool.length === 0) throw new RangeError('Der Zeichensatz darf nicht leer sein');
  // Auch NaN und unendlich: `NaN < 1` ist falsch, und eine Sitzung mit so
  // einer Rundenzahl kaeme nie an ihr Ende.
  if (!Number.isFinite(options.totalRounds) || options.totalRounds < 1) {
    throw new RangeError('Eine Sitzung braucht mindestens eine Runde');
  }

  // Die Sitzung wird beim Beginn gezaehlt, und der Tages-Eimer zieht auf heute
  // nach -- sonst stuende morgen noch die Quote von gestern unter "Today".
  let progress = beginSession(options.progress, options.today);

  // Der Klang der Sitzung: einmal gezogen, dann fest (variability.ts).
  const sound = drawSessionSound(progress, options.random, options.homeToneHz);

  // Die einmalige Zeile beim ersten Aktivwerden der Variabilitaet. Das Flag
  // wird sofort gesetzt und mit dem normalen Speichern persistiert; gezeigt
  // wird die Zeile ueber showVariabilityNotice auf dem Start-Screen dieser
  // einen Sitzung.
  const showVariabilityNotice = sound.stage >= 1 && !progress.variabilityNoticeSeen;
  if (showVariabilityNotice) progress = { ...progress, variabilityNoticeSeen: true };

  // Dasselbe fuer den Freeze-Satz: faellig, wenn ein Freeze bereitliegt und
  // der Satz noch nie stand -- der Normalfall ist aber das Sitzungsende
  // (advance), wo er verdient wird.
  const freezeNoticeAt = freezeNoticeDue(progress.streak, options.today, progress.freezeNoticeSeen)
    ? 'start'
    : null;
  if (freezeNoticeAt !== null) progress = { ...progress, freezeNoticeSeen: true };

  const draw = drawFromBag(pool, [], progress, { random: options.random });

  return {
    kind: options.kind ?? 'practice',
    pool,
    totalRounds: options.totalRounds,
    round: 1,
    prompt: draw.char,
    bag: draw.bag,
    phase: 'ready',
    promptEndsAt: null,
    replays: 0,
    attempts: [],
    lastAttempt: null,
    introduced: null,
    speedUp: null,
    progress,
    today: options.today,
    sound,
    promptToneHz: drawPromptTone(sound, options.random),
    showVariabilityNotice,
    freezeNoticeAt,
  };
}

/**
 * Meldet, dass die Wiedergabe geplant ist und wann sie endet (Audio-Uhr).
 *
 * Ein erneuter Aufruf vor der Antwort ist eine Wiederholung und wird gezaehlt --
 * sie gehoert zum Versuch. Nach der Antwort ist Hoeren dagegen Nachhoeren und
 * aendert nichts mehr am Datensatz.
 */
export function beginPlayback(state: SessionState, endsAt: number): SessionState {
  switch (state.phase) {
    case 'ready':
      return { ...state, phase: 'listening', promptEndsAt: endsAt };
    case 'listening':
    case 'answering':
      return { ...state, phase: 'listening', promptEndsAt: endsAt, replays: state.replays + 1 };
    default:
      return state;
  }
}

/** Der Ton ist durch: ab jetzt zaehlt die Zeit bis zur Antwort. */
export function promptFinished(state: SessionState): SessionState {
  return state.phase === 'listening' ? { ...state, phase: 'answering' } : state;
}

/**
 * Verbucht die Antwort. `atAudioTime` ist der Zeitpunkt auf der Audio-Uhr --
 * oder `null`, wenn diese Antwort keine ehrliche Reaktionszeit hat (Ruling
 * #103a: ein gepufferter Anschlag aus 'listening'; #103c: eine Antwort ueber
 * das Tastenfeld). Richtig oder falsch wird davon nicht beruehrt. Ein nicht
 * endlicher Zeitpunkt (NaN, unendlich) ist ebenfalls keine Messung und zaehlt
 * wie `null`.
 *
 * Ausserhalb von 'answering' passiert nichts -- ein zweiter Klick auf dieselbe
 * Antwort darf keinen zweiten Versuch erzeugen.
 */
export function submitAnswer(
  state: SessionState,
  answer: string,
  atAudioTime: number | null,
): SessionState {
  if (state.phase !== 'answering' || state.promptEndsAt === null) return state;

  const correct = answer === state.prompt;
  const attempt: Attempt = {
    char: state.prompt,
    answer,
    correct,
    reactionSeconds: reactionBetween(state.promptEndsAt, atAudioTime),
    replays: state.replays,
  };

  /*
   * Ein Drill verbucht die Antwort ganz normal beim Zeichen -- sie ist echt --,
   * aber **nicht** im Wachstumsfenster, und er laesst den Zeichensatz nicht
   * wachsen (Produktentscheidung, Notion-Log #66).
   *
   * Beides zusammen ist noetig. Das Fenster fernzuhalten reicht nicht: ein
   * Drill aendert auch Versuche und Trefferquote je Zeichen, und das sind die
   * Bedingungen (b) und (c) der Wachstumsregel -- ein neues Zeichen koennte
   * also mitten in einer Therapiesitzung dazukommen. Ueber Wachstum
   * entscheidet die normale Uebung; die naechste normale Antwort holt es nach.
   */
  const drill = state.kind === 'drill';

  // Erst verbuchen, dann die Wachstumsregel fragen -- diese Antwort zaehlt mit.
  const recorded = recordAttempt(
    state.progress,
    attempt.char,
    correct,
    attempt.reactionSeconds,
    state.today,
    { countTowardGrowth: !drill },
  );
  const growth = drill
    ? { progress: recorded, introduced: null as string | null }
    : maybeGrow(recorded);

  /*
   * Und danach die Tempo-Progression (engine/tempo.ts) -- ebenfalls nur in der
   * normalen Uebung, und aus demselben Grund: ein Drill fragt gezielt die
   * langsamen Zeichen ab, aus seinem Verlauf darf keine Stufe folgen.
   *
   * Die Reihenfolge ist unkritisch, weil sich die beiden Regeln ausschliessen:
   * `maybeGrow` braucht einen Kandidaten in CHARACTER_ORDER, `maybeSpeedUp`
   * braucht, dass keiner mehr uebrig ist.
   */
  const stepped = drill
    ? { progress: growth.progress, from: null as number | null, to: null as number | null }
    : maybeSpeedUp(growth.progress);

  return {
    ...state,
    phase: 'feedback',
    attempts: [...state.attempts, attempt],
    lastAttempt: attempt,
    introduced: growth.introduced,
    speedUp:
      stepped.from === null || stepped.to === null
        ? null
        : { from: stepped.from, to: stepped.to },
    /*
     * Eine gefallene Stufe wirkt **ab der naechsten Aufgabe**, nicht rueckwirkend
     * auf die laufende: das neue Tempo wird auf den *gezogenen* Wert dieser
     * Sitzung addiert, nicht neu gezogen. So bleibt die Streuung der Stufe 2
     * genau die, die die Sitzung bekommen hat -- ein zweites Ziehen mitten in
     * der Sitzung waere ein zweiter Klang derselben Sitzung, und `SessionSound`
     * ist bewusst eine einmal gezogene Groesse (variability.ts).
     */
    sound:
      stepped.from === null || stepped.to === null
        ? state.sound
        : { ...state.sound, effectiveWpm: state.sound.effectiveWpm + (stepped.to - stepped.from) },
    pool: growth.introduced === null ? state.pool : growth.progress.activeCharacters,
    progress: stepped.progress,
  };
}

/** Die Zeit vom Tonende bis zur Antwort -- oder null, wenn sie nicht messbar ist. */
function reactionBetween(promptEndsAt: number, atAudioTime: number | null): number | null {
  if (atAudioTime === null) return null;
  const seconds = atAudioTime - promptEndsAt;
  if (!Number.isFinite(seconds)) return null;
  // Negativ kann sie nicht sein; ein Vorzeichen hier waere ein Uhrenfehler.
  return Math.max(0, seconds);
}

/**
 * Weiter zur naechsten Runde -- oder ans Ende der Sitzung.
 *
 * Nur aus 'feedback' heraus: eine Runde ohne Antwort zu ueberspringen wuerde die
 * Statistik verduennen, ohne dass jemand etwas geuebt haette.
 *
 * **Hier faellt der Streak-Tag.** Ein Tag zaehlt als geuebt, sobald an ihm eine
 * Sitzung *beendet* wurde (Notion-Log #29) -- und beendet ist sie genau an
 * dieser Kante. Ein durchgezogener Drill zaehlt dabei mit: er ist eine
 * beendete Sitzung, und der Streak misst Kontinuitaet, nicht Pflichterfuellung
 * (CLAUDE.md 2.8). Sie liegt in der Engine und nicht in der UI, damit "ein Tag
 * gilt als geuebt" ohne Browser pruefbar bleibt; der Kalendertag steht als
 * `state.today` schon fest, eine Uhr braucht es dafuer nicht (CLAUDE.md 4).
 */
export function advance(state: SessionState, random: () => number): SessionState {
  if (state.phase !== 'feedback') return state;
  if (state.round >= state.totalRounds) {
    const streak = recordPracticeDay(state.progress.streak, state.today);
    // Der Freeze-Satz, wenn diese Sitzung den Freeze gerade verdient hat und
    // er noch nie erklaert wurde (Review D1e).
    const freezeNotice = freezeNoticeDue(streak, state.today, state.progress.freezeNoticeSeen);
    return {
      ...state,
      phase: 'finished',
      freezeNoticeAt: freezeNotice ? 'end' : state.freezeNoticeAt,
      progress: {
        ...state.progress,
        streak,
        freezeNoticeSeen: state.progress.freezeNoticeSeen || freezeNotice,
      },
    };
  }

  const draw = drawFromBag(state.pool, state.bag, state.progress, { random, avoid: state.prompt });

  return {
    ...state,
    round: state.round + 1,
    prompt: draw.char,
    bag: draw.bag,
    phase: 'ready',
    promptEndsAt: null,
    replays: 0,
    introduced: null,
    speedUp: null,
    // Pro Abfrage, nicht pro Abspielen: Wiederholungen behalten den Ton.
    promptToneHz: drawPromptTone(state.sound, random),
  };
}

/**
 * Stellt den Heimton einer laufenden Sitzung nach -- **nur auf Stufe 0**.
 *
 * Wer die Tonhoehe in den Einstellungen aendert und zurueck ins Training geht,
 * soll den neuen Ton hoeren und nicht den von vorhin. Auf Stufe 0 ist das
 * unproblematisch: dort *ist* der Sitzungs-Ton der Heimton, es wurde nichts
 * gezogen, was man ueberschriebe.
 *
 * Ab Stufe 1 passiert nichts. Die Tonhoehe dieser Sitzung ist dann ein
 * gezogener Wert, und ein gezogener Wert gehoert der Sitzung -- ihn
 * nachtraeglich zu verschieben, hiesse die Variabilitaet aushebeln.
 *
 * Der Rueckgabewert ist identisch (===), wenn sich nichts aendert.
 */
export function retuneHomeTone(state: SessionState, homeToneHz: number): SessionState {
  if (state.sound.stage !== 0) return state;
  if (state.sound.sessionToneHz === homeToneHz) return state;

  return {
    ...state,
    sound: { ...state.sound, sessionToneHz: homeToneHz },
    // Unter Stufe 2 ist die Tonhoehe der Abfrage der Sitzungs-Ton -- sie muss
    // mitgehen, sonst behauptet das Eyebrow eine Zahl, die nicht gespielt wird.
    promptToneHz: homeToneHz,
  };
}

/**
 * Stellt den Kalendertag einer laufenden Sitzung nach.
 *
 * `today` wird beim Anlegen hereingereicht und galt bisher bis zum Ende. Bleibt
 * die App ueber Nacht offen, wuerde am naechsten Tag fuer gestern verbucht --
 * und der Streak-Tag von heute fehlte. Die UI reicht deshalb vor dem Ueben den
 * aktuellen Tag nach; die Engine bleibt dabei ohne Uhr (CLAUDE.md 4).
 *
 * Nur der Tag wechselt. Der Tages-Eimer zieht beim naechsten Verbuchen von
 * selbst nach (`dayFor` in stats.ts). Der Rueckgabewert ist identisch (===),
 * wenn sich nichts aendert.
 */
export function withToday(state: SessionState, today: string): SessionState {
  return state.today === today ? state : { ...state, today };
}

export interface SessionSummary {
  rounds: number;
  hits: number;
  /** Trefferquote 0..1, oder null wenn nichts beantwortet wurde. */
  accuracy: number | null;
  /** Median der Reaktionszeiten *richtiger* Antworten, oder null. */
  medianReactionSeconds: number | null;
  /** Das am oeftesten verwechselte Paar dieser Sitzung (`confusionPair`), oder null. */
  confusion: ReturnType<typeof confusionPair>;
}

/** Fasst die laufende Sitzung zusammen. Reine Ableitung, kein Zustand. */
export function summarize(state: SessionState): SessionSummary {
  const hits = state.attempts.filter((attempt) => attempt.correct);
  // Ungemessene Treffer (Ruling #103a/#103c) gehen nicht in den Median ein --
  // dieselbe Regel wie in `recordAttempt` (stats.ts).
  const reactions = hits
    .map((attempt) => attempt.reactionSeconds)
    .filter((value): value is number => value !== null)
    .sort((a, b) => a - b);

  const middle = Math.floor(reactions.length / 2);
  const medianReactionSeconds =
    reactions.length === 0
      ? null
      : reactions.length % 2 === 1
        ? reactions[middle]
        : (reactions[middle - 1] + reactions[middle]) / 2;

  return {
    rounds: state.attempts.length,
    hits: hits.length,
    accuracy: state.attempts.length === 0 ? null : hits.length / state.attempts.length,
    medianReactionSeconds,
    confusion: confusionPair(state.attempts),
  };
}

/**
 * Der Rueckblick am Sitzungsende in Zeichen statt in Prozent (Review D1d).
 *
 * - `steady`: in dieser Sitzung mindestens zweimal gefragt und jedes Mal
 *   richtig erkannt.
 * - `settling`: mindestens einmal verfehlt.
 *
 * Zeichen mit nur einem Treffer stehen in keiner der beiden Listen -- eine
 * einzelne Antwort ist keine Aussage ueber Sicherheit (CLAUDE.md 2.6).
 * Reihenfolge: wie zuerst gefragt. Reine Ableitung, kein Zustand.
 */
export interface CharacterReview {
  steady: string[];
  settling: string[];
}

export function reviewCharacters(state: SessionState): CharacterReview {
  const order: string[] = [];
  const asked = new Map<string, { attempts: number; misses: number }>();
  for (const attempt of state.attempts) {
    let entry = asked.get(attempt.char);
    if (entry === undefined) {
      entry = { attempts: 0, misses: 0 };
      asked.set(attempt.char, entry);
      order.push(attempt.char);
    }
    entry.attempts += 1;
    if (!attempt.correct) entry.misses += 1;
  }

  const steady: string[] = [];
  const settling: string[] = [];
  for (const char of order) {
    const entry = asked.get(char)!;
    if (entry.misses > 0) settling.push(char);
    else if (entry.attempts >= 2) steady.push(char);
  }
  return { steady, settling };
}

/** Ab so vielen Verwechslungen in einer Sitzung ist es ein Muster, kein Ausrutscher. */
export const CONFUSION_MIN_COUNT = 2;

/**
 * Das Paar, das in dieser Sitzung am oeftesten verwechselt wurde -- in beide
 * Richtungen gezaehlt (M fuer O und O fuer M sind dasselbe Paar). Uebernommen
 * aus PR #5 (Runde P27): Kompetenz-Information, keine Punktzahl.
 *
 * Nur ueber diese Sitzung, nichts wird gespeichert: eine Behauptung ueber
 * "immer noch" braeuchte eine Historie, die es nicht gibt (CLAUDE.md 2.6).
 * null unter CONFUSION_MIN_COUNT. Bei Gleichstand gewinnt das zuerst
 * aufgetretene Paar -- deterministisch, ohne Zufall.
 */
export function confusionPair(
  attempts: readonly Attempt[],
): { readonly pair: readonly [string, string]; readonly count: number } | null {
  const counts = new Map<string, number>();
  for (const attempt of attempts) {
    if (attempt.correct || attempt.answer === attempt.char) continue;
    const key = [attempt.char, attempt.answer].sort().join('');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let best: { key: string; count: number } | null = null;
  for (const [key, count] of counts) {
    if (count >= CONFUSION_MIN_COUNT && (best === null || count > best.count)) best = { key, count };
  }
  if (best === null) return null;
  const [a, b] = [...best.key];
  return { pair: [a, b], count: best.count };
}
