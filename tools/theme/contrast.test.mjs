/**
 * Tests für den Kontrast-Report (`contrast.mjs`).
 *
 * Zwei Dinge, die still falsch sein können: die Kontrastformel selbst --
 * geprüft gegen bekannte Referenzwerte der WCAG, nicht gegen die eigene
 * Rechnung (CLAUDE.md 8) -- und der Selbstcheck der Farbkopie gegen
 * `src/styles.css`. Der hat eine Abweichung lange nur gedruckt und das Skript
 * grün enden lassen (Qualitätsrunde T6).
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { THEMES, contrastRatio, findDrift, report } from './contrast.mjs';

const CSS = readFileSync(fileURLToPath(new URL('../../src/styles.css', import.meta.url)), 'utf8');

describe('contrastRatio', () => {
  it('ergibt für Schwarz auf Weiß 21:1, in beiden Reihenfolgen', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 10);
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 10);
  });

  it('ergibt für eine Farbe mit sich selbst 1:1', () => {
    expect(contrastRatio('#B35209', '#b35209')).toBeCloseTo(1, 10);
  });

  it('trifft die bekannten Grenzfälle #777777 (4,48:1) und #767676 (4,54:1) auf Weiß', () => {
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
  });
});

describe('findDrift', () => {
  it('findet keine Abweichung zwischen der Kopie und src/styles.css', () => {
    expect(findDrift(THEMES, CSS)).toEqual([]);
  });

  it('meldet ein Token, dessen Wert im CSS anders lautet', () => {
    const changed = { ...THEMES, Frost: { ...THEMES.Frost, gray: '#123456' } };
    expect(findDrift(changed, CSS)).toEqual(['Frost: --gray (#123456) steht nicht im CSS-Block']);
  });

  it('meldet ein Theme, dessen Block im CSS fehlt', () => {
    const drift = findDrift({ Sepia: { paper: '#F6F1E8' } }, CSS);
    expect(drift).toHaveLength(1);
    expect(drift[0]).toMatch(/^Sepia: Block .* nicht in styles\.css gefunden$/);
  });

  it('sucht jeden Wert nur im Block seines eigenen Themes', () => {
    // Frosts Grund steht im CSS, aber nicht im Block von Night.
    const swapped = { Night: { ...THEMES.Night, paper: THEMES.Frost.paper } };
    expect(findDrift(swapped, CSS)).toHaveLength(1);
  });
});

describe('report', () => {
  it('ist für die echten Werte fehlerfrei', () => {
    const result = report(THEMES, CSS);
    expect(result.drift).toEqual([]);
    expect(result.rows).toHaveLength(24);
    expect(result.rows.every((row) => row.ok)).toBe(true);
    expect(result.failed).toBe(false);
  });

  it('schlägt fehl, wenn die Kopie vom CSS abweicht, auch bei gutem Kontrast (T6)', () => {
    // #6F6456 statt #6F6455: der Kontrast bleibt über der Grenze, die Kopie ist aber falsch.
    const changed = { ...THEMES, Paper: { ...THEMES.Paper, gray: '#6F6456' } };
    const result = report(changed, CSS);
    expect(result.rows.every((row) => row.ok)).toBe(true);
    expect(result.drift).toHaveLength(1);
    expect(result.failed).toBe(true);
  });

  it('schlägt fehl, wenn ein Kontrast seine Grenze unterschreitet', () => {
    const weak = { Paper: { ...THEMES.Paper, gray: '#B0A89A' } };
    const result = report(weak, CSS);
    expect(result.rows.find((row) => row.label.startsWith('gray/paper')).ok).toBe(false);
    expect(result.failed).toBe(true);
  });
});
