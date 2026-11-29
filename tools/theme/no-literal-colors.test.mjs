/**
 * Tests für den Farbwächter (`no-literal-colors.mjs`).
 *
 * Anlass ist T5 der Qualitätsrunde: der Wächter blendete in TS/TSX jeden
 * String aus, bevor er suchte -- eine Farbe kann dort aber nur in einem
 * String stehen. Er konnte in diesen Dateien also nichts finden. Die Tests
 * halten beide Richtungen fest: was ein Fund sein muss, und was keiner sein
 * darf (Ruling-Nummern, private Klassenfelder).
 */

import { describe, expect, it } from 'vitest';

import { scanCss, scanSource } from './no-literal-colors.mjs';

const texts = (hits) => hits.map((hit) => hit.text);

describe('scanSource: Farben in TS/TSX', () => {
  it('findet eine Hex-Farbe in einem Style-Objekt', () => {
    expect(texts(scanSource("const a = <p style={{ color: '#ff0000' }} />;"))).toEqual(['#ff0000']);
  });

  it('findet eine Hex-Farbe in einem JSX-Attribut', () => {
    expect(texts(scanSource('const a = <path fill="#B45309" />;'))).toEqual(['#B45309']);
  });

  it('findet einen rgb()-Aufruf in einem String', () => {
    expect(texts(scanSource("const c = 'rgb(1,2,3)';"))).toEqual(['rgb(']);
  });

  it('findet Farben in Template-Literalen, auch neben einem Ausdruck', () => {
    expect(texts(scanSource('const c = `1px solid #abc`;'))).toEqual(['#abc']);
    expect(texts(scanSource('const c = `hsla(${hue}, 50%, 50%, 1)`;'))).toEqual(['hsla(']);
    expect(texts(scanSource('const c = `${width}px solid #aabbccdd`;'))).toEqual(['#aabbccdd']);
  });

  it('nennt die Zeile des Fundes', () => {
    const hits = scanSource("const a = 1;\n\nconst b = '#fff';\n");
    expect(hits).toEqual([{ text: '#fff', line: 3 }]);
  });

  it('findet die Farbe auch hinter einem String mit Kommentarzeichen', () => {
    // Ein "//" in einem String ist kein Kommentar -- der Rest der Zeile zählt.
    expect(texts(scanSource("const u = 'https://morse-lab.com'; const c = '#123456';"))).toEqual(['#123456']);
  });
});

describe('scanSource: was kein Fund ist', () => {
  it('lässt private Klassenfelder in Ruhe', () => {
    const code = [
      'class Tone {',
      '  #fade = 0.005;',
      '  #bed;',
      '  stop() { return this.#fade + (#bed in this ? 1 : 0); }',
      '  label() { return `${this.#fade} s`; }',
      '}',
    ].join('\n');
    expect(scanSource(code)).toEqual([]);
  });

  it('lässt Ruling- und Log-Nummern in Strings in Ruhe', () => {
    expect(scanSource("const why = 'seit Ruling #109 der Standard';")).toEqual([]);
    expect(scanSource("const why = 'Notion-Log #111, Punkt 9';")).toEqual([]);
    expect(scanSource('const why = "siehe PR #123 und Ruling #103a";')).toEqual([]);
  });

  it('lässt Nummern in Testtiteln in Ruhe', () => {
    const code = [
      "describe('keyDown waehrend gehaltener Taste (#101e: event.repeat)', () => {",
      "  it('verbucht ohne Reaktionszeit (Ruling #103a/#103c)', () => {});",
      "  it.skip('issue #123', () => {});",
      '  test(`bleibt bei #105`, () => {});',
      '});',
    ].join('\n');
    expect(scanSource(code)).toEqual([]);
  });

  it('findet eine Farbe im Rumpf eines Tests trotzdem', () => {
    const code = "it('faerbt nach Ruling #110', () => {\n  expect(color).toBe('#110011');\n});";
    expect(scanSource(code)).toEqual([{ text: '#110011', line: 2 }]);
  });

  it('lässt Kommentare in Ruhe', () => {
    expect(scanSource('// Ruling #103c, früher #fff\nconst a = 1; /* #105 und rgb(0,0,0) */')).toEqual([]);
    expect(scanSource('const a = <div>{/* #abc */}</div>;')).toEqual([]);
  });

  it('hält nur ganze Token mit 3, 4, 6 oder 8 Hex-Ziffern für eine Farbe', () => {
    expect(scanSource("const a = '#12345';")).toEqual([]);
    expect(scanSource("const a = '#abcdefg';")).toEqual([]);
    expect(scanSource("const a = '#add-button';")).toEqual([]);
    expect(scanSource("const a = '&#8217;';")).toEqual([]);
    expect(scanSource("const a = '/learn/#faq';")).toEqual([]);
  });

  it('lässt sich von einem Apostroph im JSX-Text nicht aus dem Tritt bringen', () => {
    const code = "const a = <p>don't</p>;\nconst b = <i style={{ color: '#fff' }} />;\nclass C { #abc = 1; }";
    expect(scanSource(code)).toEqual([{ text: '#fff', line: 2 }]);
  });

  it('hält einen regulären Ausdruck mit Anführungszeichen nicht für einen String', () => {
    const code = "const quote = /['\"`]/;\nclass C { #abc = 1; }\nconst c = '#abc';";
    expect(scanSource(code)).toEqual([{ text: '#abc', line: 3 }]);
  });
});

describe('scanCss: Farben im Stylesheet', () => {
  const css = [
    ':root {',
    '  --paper: #f6f1e8;',
    '  --ink: rgb(34, 29, 22);',
    '}',
    '',
    "[data-theme='night'] {",
    '  --paper: #17140f;',
    '}',
    '',
    '@media (prefers-color-scheme: dark) {',
    '  :root:not([data-theme]) {',
    '    --paper: #17140f;',
    '  }',
    '}',
    '',
    '/* Ruling #103c: kein Rahmen, früher #ccc */',
    '.card {',
    '  color: var(--ink);',
    '}',
  ].join('\n');

  it('erlaubt die Token-Definitionen und Nummern in Kommentaren', () => {
    expect(scanCss(css)).toEqual([]);
  });

  it('findet ein Literal außerhalb der Token-Blöcke, mit Zeile', () => {
    const withLiteral = `${css}\n.button {\n  background: #B45309;\n  color: hsl(0 0% 100%);\n}\n`;
    expect(scanCss(withLiteral)).toEqual([
      { text: '#B45309', line: 21 },
      { text: 'hsl(', line: 22 },
    ]);
  });
});
