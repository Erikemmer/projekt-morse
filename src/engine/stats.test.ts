/**
 * Tests fuer das Lesen eines gespeicherten Standes (`parseProgress`) und die
 * Eingangspruefung von `recordAttempt` -- Qualitaetsrunde W10, W11, W14.
 *
 * Der Massstab ist CLAUDE.md 4: Persistenz verliert keine Nutzerdaten. Ein
 * einzelnes kaputtes Feld darf hoechstens sich selbst kosten.
 */

import { describe, expect, it } from 'vitest';

import { STARTING_CHARACTERS } from './settings';
import { emptyProgress, parseProgress, recordAttempt, recordFor } from './stats';

const START = [...STARTING_CHARACTERS];
/** Ein auf zwoelf Zeichen gewachsener Satz (Start + die naechsten sechs der Reihe). */
const GROWN = [...START, 'P', 'T', 'L', 'O', 'W', 'I'];

describe('parseProgress: ein kaputtes Feld `characters` kostet nur sich selbst (W10)', () => {
  /** Der Fall aus der Bestandsaufnahme: 12 Zeichen, 14 WpM, Streak 33. */
  const stored = {
    version: 1,
    activeCharacters: GROWN,
    effectiveWpm: 14,
    sessionsStarted: 57,
    introSeen: true,
    introducedCharacters: GROWN,
    streak: { days: 33, lastPracticedDay: '2026-11-28', freezeReady: true, daysTowardFreeze: 0, freezeUsedDay: '' },
    sendCharacters: { K: { attempts: 4, correct: 3, lastDahDitRatio: 3.1, lastGapRatio: 1.2 } },
  };

  for (const characters of [null, undefined, 'kaputt', 7]) {
    it(`behaelt alles andere bei characters = ${JSON.stringify(characters)}`, () => {
      const parsed = parseProgress({ ...stored, characters });

      expect(parsed.characters).toEqual({});
      expect(parsed.activeCharacters).toEqual(GROWN);
      expect(parsed.effectiveWpm).toBe(14);
      expect(parsed.sessionsStarted).toBe(57);
      expect(parsed.introSeen).toBe(true);
      expect(parsed.introducedCharacters).toEqual(GROWN);
      expect(parsed.streak.days).toBe(33);
      expect(parsed.streak.freezeReady).toBe(true);
      expect(parsed.sendCharacters.K.attempts).toBe(4);
    });
  }

  it('ein Objekt ohne ein einziges brauchbares Feld bleibt der Leerstand', () => {
    expect(parseProgress({})).toEqual(emptyProgress());
    expect(parseProgress({ characters: null })).toEqual(emptyProgress());
  });
});

describe('parseProgress: der aktive Zeichensatz (W11)', () => {
  function activeOf(activeCharacters: unknown): string[] {
    return parseProgress({ characters: {}, activeCharacters }).activeCharacters;
  }

  it('laesst Fremdzeichen fallen und behaelt den Rest', () => {
    // '#' und 'ä' haben kein Morsemuster in der Reihe -- eine stumme Abfrage,
    // die niemand richtig beantworten kann.
    expect(activeOf([...GROWN, '#', 'ä'])).toEqual(GROWN);
    expect(activeOf(['#', ...START])).toEqual(START);
  });

  it('liest Kleinbuchstaben als das Zeichen, das sie meinen', () => {
    expect(activeOf(['k', 'm', 'r', 's', 'u', 'a', 'p'])).toEqual([...START, 'P']);
  });

  it('eine Dublette kostet einen gewachsenen Satz nicht sein Wachstum', () => {
    expect(activeOf([...GROWN, 'P'])).toEqual(GROWN);
    expect(activeOf(['K', 'K', ...GROWN.slice(1)])).toEqual(GROWN);
  });

  it('behaelt die gespeicherte Reihenfolge, wenn der Start-Satz vollstaendig ist', () => {
    const reordered = ['A', 'U', 'S', 'R', 'M', 'K', 'T', 'P'];
    expect(activeOf(reordered)).toEqual(reordered);
  });

  it('ergaenzt einen fehlenden Start-Satz vorn und behaelt, was dazugewachsen war', () => {
    expect(activeOf(['K', 'M', 'P', 'T'])).toEqual([...START, 'P', 'T']);
  });

  it('ein leeres Feld oder kein Feld ergibt den Start-Satz', () => {
    expect(activeOf([])).toEqual(START);
    for (const notAnArray of ['KMRSUA', 42, null, undefined, { 0: 'K' }]) {
      expect(activeOf(notAnArray)).toEqual(START);
    }
  });
});

describe('parseProgress: Schluessel der Zeichen-Tabellen (Schutz vor __proto__)', () => {
  // JSON.parse legt "__proto__" als eigene Eigenschaft an -- genau so kommt
  // ein gespeicherter Stand herein.
  const raw = JSON.parse(
    `{"characters": {"K": {"attempts": 3, "hits": 2}, "__proto__": {"attempts": 9, "hits": 9}, "KM": {"attempts": 1, "hits": 1}, "": {"attempts": 1, "hits": 1}},
      "sendCharacters": {"K": {"attempts": 3, "correct": 2}, "__proto__": {"attempts": 9, "correct": 9}, "KM": {"attempts": 1, "correct": 1}}}`,
  );

  it('uebernimmt nur Schluessel aus genau einem Zeichen', () => {
    const parsed = parseProgress(raw);
    expect(Object.keys(parsed.characters)).toEqual(['K']);
    expect(Object.keys(parsed.sendCharacters)).toEqual(['K']);
  });

  it('laesst den Prototyp der Tabellen unberuehrt', () => {
    const parsed = parseProgress(raw);
    expect(Object.getPrototypeOf(parsed.characters)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(parsed.sendCharacters)).toBe(Object.prototype);
    // Ein nie geuebtes Zeichen darf keine geerbten Zahlen zeigen.
    expect(recordFor(parsed, 'attempts')).toEqual({ attempts: 0, hits: 0, recentReactions: [] });
  });
});

describe('recordAttempt: eine nicht endliche Reaktionszeit zaehlt wie keine (W14)', () => {
  for (const reaction of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    it(`verbucht den Versuch, aber keine Zeit bei ${reaction}`, () => {
      const before = recordAttempt(emptyProgress(), 'K', true, 1.2, '2026-11-29');
      const after = recordAttempt(before, 'K', true, reaction, '2026-11-29');

      expect(after.characters.K.attempts).toBe(2);
      expect(after.characters.K.hits).toBe(2);
      expect(after.characters.K.recentReactions).toEqual([1.2]);
    });
  }
});
