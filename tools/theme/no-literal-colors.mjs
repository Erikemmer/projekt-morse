/**
 * Waechter gegen Farbliterale ausserhalb der Token-Bloecke (Ruling
 * Notion-Log #111, Punkt 11).
 *
 * Genau diese Regel -- **jede Farbe kommt aus den Tokens, kein Bauteil kennt
 * eine eigene** -- ist der ganze Grund, warum Runde T1 sechs Paletten liefern
 * konnte, ohne ein einziges Bauteil anzufassen. Bisher stand die Regel nur in
 * Kommentaren (CLAUDE.md 2.9) und hing an Disziplin; ab jetzt bewacht sie
 * sich selbst.
 *
 * **Zwei Bereiche, zwei Massstaebe:**
 * - `src/styles.css`: Farbliterale sind nur **innerhalb** der Token-Bloecke
 *   erlaubt (`:root`, die `prefers-color-scheme`-Medienabfrage und die sechs
 *   `[data-theme='...']`-Bloecke). Ueberall sonst im Stylesheet ist ein
 *   Literal ein Fund.
 * - Jede `.ts`/`.tsx`-Datei unter `src/`: **kein** Farbliteral, an keiner
 *   Stelle. Diese Dateien kennen nur Klassennamen und CSS-Variablen, nie eine
 *   eigene Hex-Zahl.
 *
 * **Kommentare zaehlen nicht als Fund.** Rulings heissen hier "#103c",
 * "#105", "#110" -- vierstellige Zahlen mit einer hexadezimalen Ziffer sind
 * syntaktisch von einer viergliedrigen Kurzform-Hexfarbe (`#RGBA`) nicht zu
 * unterscheiden. Das Skript entfernt deshalb zuerst jeden Kommentar
 * (`/​* ... *​/` in CSS, `//` und `/​* ... *​/` in TS/TSX) und sucht erst danach
 * -- eine Ruling-Nummer in einem Kommentar loest damit nie einen
 * Falschalarm aus.
 *
 * **In TS/TSX wird in den Strings gesucht, nicht um sie herum.** Eine Farbe
 * kann dort nur in einem String- oder Template-Literal stehen
 * (`style={{ color: '#ff0000' }}`, `fill="#B45309"`). Frueher blendete das
 * Skript alle Strings aus, um Ruling-Nummern in Testtiteln loszuwerden -- und
 * konnte damit in diesen Dateien gar nichts mehr finden (Qualitaetsrunde T5).
 * Die Falschalarme haelt jetzt eine genauere Regel draussen, siehe
 * `scanSource`.
 *
 * Ein Treffer im CSS ist ein Hex-Code (`#abc`, `#aabbcc`, `#aabbccdd`) oder
 * ein `rgb(`/`rgba(`/`hsl(`/`hsla(`-Aufruf.
 *
 * Aufruf: `npm run verify:colors`. Die Sucher `scanCss` und `scanSource` sind
 * rein und exportiert (`no-literal-colors.test.mjs`); der Lauf ueber `src/`
 * startet nur beim direkten Aufruf (siehe Ende).
 */

import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, relative, resolve } from 'node:path';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SRC = join(ROOT, 'src');

const COLOR_PATTERN = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\s*\(/g;

/** Blendet Kommentar-Inhalt aus, ohne Zeilen/Spalten zu verschieben. */
function blank(text) {
  return text.replace(/[^\n]/g, ' ');
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, blank);
}

/**
 * Hex-Farbe in einem String: `#` plus genau 3, 4, 6 oder 8 Hex-Ziffern als
 * **ganzes Token**. Davor darf kein Wortzeichen, kein `&` und kein `/` stehen
 * (`&#8217;` ist ein Zeichenverweis, `seite/#abc` ein Sprungziel), danach kein
 * Wortzeichen und kein Bindestrich (`#add-button` ist ein Selektor).
 */
const HEX_IN_STRING = /(?<![\w&/])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;

const COLOR_FUNCTION = /\b(?:rgb|rgba|hsl|hsla)\s*\(/g;

/** Woerter, nach denen `#103a` ein Verweis ist und keine Farbe ("Ruling #109",
 * "Notion-Log #111", "PR #123"). */
const REFERENCE_BEFORE = /(?:Ruling|Log|PR|Issue|Finding)\s*$/;

/** Aufruf, dessen erstes Argument ein Testtitel ist: `it('...'`, `describe.skip(`...``. */
const TEST_TITLE_CALL = /\b(?:describe|it|test)(?:\.\w+)*\s*\(\s*/g;

/** Zeichen, nach denen ein `/` einen regulaeren Ausdruck beginnt, keine Division. */
const BEFORE_REGEX = '(,=:[!&|?{};+-*%~^';

/**
 * Zerlegt TS/TSX in einem Durchgang in Kommentar, String und Code.
 *
 * Ein Durchgang statt mehrerer Ersetzungen, weil die Reihenfolge sonst
 * falsch entscheidet: `'https://...'` ist kein Kommentar, und ein Apostroph
 * in einem Kommentar oeffnet keinen String.
 *
 * Rueckgabe, alles gleich lang wie die Eingabe (Zeilen bleiben, wo sie sind):
 * - `code`: die Eingabe ohne Kommentare,
 * - `strings`: nur der Inhalt der String- und Template-Literale,
 * - `spans`: Beginn → Ende jedes Literals (Position des oeffnenden Zeichens).
 *
 * Kein vollstaendiger Tokenizer (CLAUDE.md 3) -- drei bewusste Vergroeberungen:
 * - Ein `'`/`"`-String endet spaetestens am Zeilenende. JSX-Text wie
 *   `<p>don't</p>` oeffnet sonst einen String, der nie schliesst; so bleibt
 *   der Schaden auf den Rest dieser einen Zeile begrenzt.
 * - Regulaere Ausdruecke werden nur an der Stelle davor erkannt
 *   (`BEFORE_REGEX`), nicht nach Schluesselwoertern wie `return`.
 * - `${...}` in einem Template ist wieder Code (private Felder darin sind
 *   keine Farben); geschweifte Klammern werden dafuer nur gezaehlt.
 */
function splitJs(source) {
  const code = [...source];
  const strings = code.map((char) => (char === '\n' ? '\n' : ' '));
  const spans = new Map();
  // Offene Template-Ausdruecke: je einer die Klammertiefe seit seinem `${`.
  const templates = [];
  let last = '';
  let i = 0;

  const blankUntil = (end) => {
    for (; i < end; i += 1) if (code[i] !== '\n') code[i] = ' ';
  };

  /** Liest Template-Text ab `i` bis zum schliessenden Backtick oder zum naechsten `${`. */
  const readTemplate = (start) => {
    while (i < source.length && source[i] !== '`') {
      if (source[i] === '\\') {
        i += 2;
      } else if (source[i] === '$' && source[i + 1] === '{') {
        templates.push(0);
        i += 2;
        spans.set(start, i);
        return;
      } else {
        strings[i] = source[i];
        i += 1;
      }
    }
    i += 1;
    spans.set(start, i);
    last = '`';
  };

  while (i < source.length) {
    const char = source[i];
    const next = source[i + 1];

    if (char === '/' && next === '/') {
      const end = source.indexOf('\n', i);
      blankUntil(end === -1 ? source.length : end);
    } else if (char === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2);
      blankUntil(end === -1 ? source.length : end + 2);
    } else if (char === '/' && (last === '' || BEFORE_REGEX.includes(last))) {
      let inClass = false;
      for (i += 1; i < source.length && source[i] !== '\n'; i += 1) {
        if (source[i] === '\\') i += 1;
        else if (source[i] === '[') inClass = true;
        else if (source[i] === ']') inClass = false;
        else if (source[i] === '/' && !inClass) break;
      }
      i += 1;
      last = '/';
    } else if (char === "'" || char === '"') {
      const start = i;
      for (i += 1; i < source.length && source[i] !== char && source[i] !== '\n'; i += 1) {
        if (source[i] === '\\') i += 1;
        else strings[i] = source[i];
      }
      if (source[i] === char) i += 1;
      spans.set(start, i);
      last = char;
    } else if (char === '`') {
      i += 1;
      readTemplate(i - 1);
    } else if (char === '}' && templates.length > 0 && templates[templates.length - 1] === 0) {
      templates.pop();
      i += 1;
      readTemplate(i - 1);
    } else {
      if (templates.length > 0 && char === '{') templates[templates.length - 1] += 1;
      if (templates.length > 0 && char === '}') templates[templates.length - 1] -= 1;
      if (!/\s/.test(char)) last = char;
      i += 1;
    }
  }

  return { code: code.join(''), strings: strings.join(''), spans };
}

/**
 * Sucht Farbliterale in TS/TSX. Reine Funktion: Quelltext hinein, Funde
 * (`{ text, line }`) heraus.
 *
 * Die Regel, die Farben findet und Verweise durchlaesst:
 * - Kommentare zaehlen nicht (siehe Kopfkommentar).
 * - **Testtitel zaehlen nicht** -- das erste Argument von `describe`/`it`/
 *   `test`. Dort stehen die Ruling-Nummern (`'... (Ruling #103a/#103c)'`,
 *   `'(#101e: event.repeat)'`), und ein Titel faerbt nichts.
 * - Eine **Hex-Farbe** zaehlt nur in einem String, und nur als ganzes Token
 *   mit 3/4/6/8 Ziffern (`HEX_IN_STRING`). Ausserhalb eines Strings ist `#abc`
 *   in TypeScript ein privates Klassenfeld, keine Farbe.
 * - Steht direkt davor ein Verweiswort ("Ruling #109", "Notion-Log #111"),
 *   ist es eine Nummer, keine Farbe.
 * - `rgb(`/`hsl(` zaehlt ueberall ausserhalb von Kommentaren und Testtiteln.
 */
export function scanSource(source) {
  const { code, strings, spans } = splitJs(source);

  const titles = [];
  for (const match of code.matchAll(TEST_TITLE_CALL)) {
    const start = match.index + match[0].length;
    if (spans.has(start)) titles.push([start, spans.get(start)]);
  }
  const inTitle = (index) => titles.some(([start, end]) => index >= start && index < end);

  const hits = [];
  for (const match of strings.matchAll(HEX_IN_STRING)) {
    if (inTitle(match.index)) continue;
    if (REFERENCE_BEFORE.test(strings.slice(Math.max(0, match.index - 16), match.index))) continue;
    hits.push({ index: match.index, text: match[0] });
  }
  for (const match of code.matchAll(COLOR_FUNCTION)) {
    if (!inTitle(match.index)) hits.push({ index: match.index, text: match[0] });
  }

  return hits
    .sort((a, b) => a.index - b.index)
    .map((hit) => ({ text: hit.text, line: lineOf(source, hit.index) }));
}

/**
 * Findet die Spanne eines Blocks, dessen Selektor `selectorPattern` matcht --
 * vom Selektor bis zur **passenden** schliessenden Klammer, mit Tiefenzaehlung
 * (nicht nur bis zum naechsten `}`, falls doch einmal etwas Verschachteltes
 * hineingeriete).
 */
function findBlockSpans(css, selectorPattern) {
  const spans = [];
  const re = new RegExp(selectorPattern, 'g');
  let match;
  while ((match = re.exec(css)) !== null) {
    const openBrace = css.indexOf('{', match.index);
    if (openBrace === -1) break;
    let depth = 0;
    let end = -1;
    for (let i = openBrace; i < css.length; i += 1) {
      if (css[i] === '{') depth += 1;
      else if (css[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (end === -1) break;
    spans.push([match.index, end + 1]);
    re.lastIndex = end + 1;
  }
  return spans;
}

/** Blendet alle Token-Bloecke aus -- der Rest von styles.css muss frei von Literalen sein. */
function maskTokenBlocks(css) {
  const spans = [
    ...findBlockSpans(css, ':root\\s*(?::not\\([^)]*\\))?\\s*\\{'),
    ...findBlockSpans(css, "\\[data-theme='[a-z]+'\\]\\s*\\{"),
  ].sort((a, b) => a[0] - b[0]);

  let masked = css;
  for (const [start, end] of spans) {
    masked = masked.slice(0, start) + blank(masked.slice(start, end)) + masked.slice(end);
  }
  return masked;
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

async function collectFiles(dir, extensions) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(full, extensions)));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      files.push(full);
    }
  }
  return files;
}

/**
 * Sucht Farbliterale in einem Stylesheet, ausserhalb der Token-Bloecke und
 * der Kommentare. Reine Funktion wie `scanSource`.
 */
export function scanCss(css) {
  const searchable = maskTokenBlocks(stripCssComments(css));

  const hits = [];
  for (const match of searchable.matchAll(COLOR_PATTERN)) {
    hits.push({ text: match[0], line: lineOf(css, match.index) });
  }
  return hits;
}

async function main() {
  const problems = [];

  const cssFiles = await collectFiles(SRC, ['.css']);
  for (const file of cssFiles) {
    const hits = scanCss(await readFile(file, 'utf8'));
    for (const hit of hits) {
      problems.push(`${relative(ROOT, file)}:${hit.line}: ${hit.text}`);
    }
  }

  const sourceFiles = await collectFiles(SRC, ['.ts', '.tsx']);
  for (const file of sourceFiles) {
    const hits = scanSource(await readFile(file, 'utf8'));
    for (const hit of hits) {
      problems.push(`${relative(ROOT, file)}:${hit.line}: ${hit.text}`);
    }
  }

  if (problems.length > 0) {
    console.log('Farbliterale außerhalb der Token-Definition (CLAUDE.md 2.9):');
    for (const problem of problems) console.log(`  - ${problem}`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `Keine Farbliterale außerhalb der Tokens: ${cssFiles.length} CSS-Datei(en), ` +
      `${sourceFiles.length} TS/TSX-Datei(en) geprüft.`,
  );
}

// Nur beim direkten Aufruf laufen -- der Test importiert die Sucher oben und
// soll dabei nicht den ganzen Baum pruefen.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
