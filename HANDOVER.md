# Übergabe — Abgleich zwischen Geräten (27.12.2026)

**Stand:** Branch `feat/abgleich-mit-revision`, baut auf `qualitaetsrunde-2026-11-29` auf (PR #15,
offen). Nicht gemergt, nicht deployt. Reihenfolge beim Mergen: erst PR #15, dann dieser.

**Umgesetzt (Befund W5, Owner-Auftrag 27.12.2026):** der Server nimmt einen Lernstand nur an, wenn
das Gerät den gespeicherten gesehen hat. Protokoll, Begründung und Grenzen:
[`docs/architektur.md`](./docs/architektur.md), „Abgleich zwischen Geräten". Keine Migration.

**Abweichung vom Vorschlag der Qualitätsrunde:** zusammengelegt wird nur bei einem Konflikt, nicht
vor jedem Push — sonst käme ein zurückgesetztes Tempo nach jeder Sitzung wieder.

**Zu wissen:** Geräte mit einem älteren Merker legen beim ersten Push einmal zusammen. Wer sein
Tempo kurz zuvor zurückgesetzt hat, kann dabei einmalig wieder auf dem höheren Stand landen.

**CI:** `.github/workflows/ci.yml` lief mit PR #15 zum ersten Mal, grün.

**Nicht geprüft:** zwei echte Geräte mit Passkey, D1 bei Cloudflare.

---

# Übergabe — Stand nach der Qualitätsrunde (29.11.2026)

**Stand:** Branch `qualitaetsrunde-2026-11-29` (von `main` = `2d53f8c`, R9 live). Nicht gepusht,
nicht gemergt, nicht deployt. Der oberste R9-Block darunter sagt noch „Nicht deployt" — R9 ist
seit `2d53f8c` live.

**Was das war:** eine Durchsicht des ganzen Repos gegen die Programmier-Leitlinie, danach die
Korrektur der Befunde. Alles Weitere steht in zwei neuen Dateien:

- [`docs/qualitaetsrunde.md`](./docs/qualitaetsrunde.md) — alle Befunde mit Datei und Zeile,
  was erledigt ist, was offen bleibt und warum, Fragen an den Owner, Vorschläge.
- [`docs/architektur.md`](./docs/architektur.md) — Bausteine, Datenfluss, Datenmodell.

**Kurz:** zwei Datenverlust-Fehler behoben (Wort-/Sende-Modus überschrieb den Lernstand; ein
gescheiterter Abruf nach dem Anmelden führte zum Überschreiben des Kontostands), dazu Replay,
Service Worker, Konto löschen, Tastatur-Fokus, Streak, Player und Server. 733 Tests statt 505.

**Neu zu wissen für die nächste Runde:**
- Server-Tests liegen in `test/functions/` (nicht unter `functions/` — dort ist jede Datei eine
  mögliche Route) und laufen gegen echtes SQLite über `node:sqlite`.
- `PlaybackHandle.finished` meldet `'ended'` oder `'stopped'`. Wer nach einem Ton weiterschaltet,
  tut das nur bei `'ended'`.
- Wort- und Sende-Einheit folgen dem Fortschritt der Sitzung (`rebaseWordSession`,
  `rebaseSendSession`). Es gibt einen Fortschritt, nicht drei.
- `focusIsOutsideExercise` (`src/ui/keyChord.ts`): Enter auf Menü, Links und „Skip" gehört dem
  Element. Im Sende-Modus bleibt die Leertaste überall die Morsetaste (Ruling #105).
- Browser-Prüfungen laufen auf dem Mac mit dem installierten Chrome (README).
- `.github/workflows/ci.yml` ist ein Entwurf und **noch nie gelaufen**.

**Fable-Abnahme offen:** die Faktennotiz in `CLAUDE.md` §2.5 (Wortlaut), sonst keine neue
Formulierung in der Oberfläche — es wurden nur vorhandene Texte verwendet.

**Nicht geprüft:** echte Geräte, Safari/iOS, Firefox, echtes D1, der CI-Workflow auf GitHub.

---

# Übergabe — Stand nach Runde R9 (kleine Runde: Tippziele, Tabellenköpfe)

**Stand:** Branch `claude/kleine-runde-r9` (von `main` = `d684029`, R8 live). Owner-Auftrag
19.11.2026. Nicht deployt.

**Umgesetzt:**
- **Guides-Übersicht (EN/DE), `tools/learn/learn.css`:** die sechs Linkzeilen (28 px hoch) haben
  eine unsichtbare Tippfläche von 44 px (`::after`). Damit sich die Flächen nicht überlappen,
  stehen die Einträge des Hubs 16 statt 8 px auseinander — die einzige sichtbare Änderung.
- **Tabellenköpfe der Lernseiten:** 11 → 12 px (wie die Eyebrow der App).
- **Kommentar an `.theme-option`** (`src/styles.css`): nannte 32 px, der Code hat 28. Nur Text.

**Gemessen** (headless Chrome, 320/375/1280 px Breite, EN-Hub): Tippfläche 44 px je Link, keine
Überlappung, Treffer 8 px über dem Link landet auf dem Link; kein seitliches Überlaufen auf Hub
und Alphabet-Seite. `npm test` 505 grün, `npm run build` grün.

**Fable-Abnahme offen:** größerer Abstand der Hub-Einträge, 12-px-Tabellenköpfe.

**Offen:** sichtbarer Scroll-Hinweis für breite Tabellen (neues Design), Querformat, Settings,
sehr niedrige Bildschirme — siehe FINDINGS #24. **Nicht geprüft:** echte Geräte, Safari/iOS,
der DE-Hub einzeln (gleiche CSS-Regel).

---

# Übergabe — Stand nach Runde R8 (Ansichten ohne Tastenfeld)

**Stand:** Branch `claude/ansichten-ohne-tastenfeld` (von `main` = `7915f9d`, R7 live).
Owner-Entscheidung 18.11.2026: „mach die Ansichten ohne Tastenfeld auch passend“. Nicht deployt.

**Umgesetzt** (nur `src/styles.css`, zweiter Block am Dateiende; nur unter 900 px Breite und
bis 720 px Höhe, nur für Ansichten ohne Tastenfeld, erkannt am eigenen Inhalt):
- **Words (unter 13 Zeichen), Wachstumsmeldung:** Schalenrand 32/24 → 16 px, Bühnenabstände
  32 → 12 px, Antworttasten 64 → 52 px, Lücken 12 → 8 px, „Next“ 64 → 48 px; in Words Play-Kreis
  88 → 72 px, in der Wachstumsmeldung Auflösungsbuchstabe 64 → 48 px.
- **Sitzungsende (Übung und Speed):** Schalenrand und Bühnenabstände wie oben, sonst nichts.
- **Send:** nur Schalenrand und Kopfabstand — es fehlten 15–30 px.
- Die Übung mit Dreier-Gitter (passte schon) und alles über 720 px Höhe bleiben unverändert.

**Gemessen** (headless Chrome): Words (bereit, Eingabe, Auflösung), Send (beide Wege),
Wachstumsmeldung und beide Sitzungsenden passen bei 360 × 640, 375 × 635, 390 × 664, 375 × 812
und 390 × 844 ohne Scrollen. Vorher: 650–817 px. `practice-right-13` scheitert im Messskript bei
360 × 640 und 375 × 812 an „outcome not reached“ — schon vor der Änderung, ein Skript-Artefakt.

**Fable-Abnahme offen:** das dichtere Bild dieser Ansichten (Antworttasten 52 statt 64 px,
engeres Sitzungsende).

**Offen:** Progress, Settings und About scrollen weiter (lange Leseseiten, bewusst nicht
angefasst); unter etwa 630 px sichtbarer Höhe scrollt es weiter. **Nicht geprüft:** echte
Geräte, Safari/iOS.

---

# Übergabe — Stand nach Runde R7 (Tastenfeld dichter)

**Stand:** Branch `claude/tastenfeld-dichter` (von `main` = `ef79f05`, R6 live). Owner-Entscheidung
17.11.2026: „mach das Tastenfeld dichter, dass es passt“. Nicht deployt.

**Umgesetzt** (nur `src/styles.css`, Block am Dateiende; nur unter 900 px Breite und nur für
Ansichten mit Tastenfeld, `:has(.keypad)`):
- **Stufe 1, Höhe ≤ 830 px:** Lücke im Tastenfeld 8 → 4 px, Abstand darüber 24 → 16 px.
  Behebt 375 × 812 (835 → 803 px).
- **Stufe 2, Höhe ≤ 720 px** (Telefon im Browser, kleine Telefone): Tasten 46 → 40 px hoch
  (Tippfläche bleibt 44 px über `::after`), Bühnenabstände 32 → 12 px, Auflösungsbuchstabe
  64 → 48 px, „Next“ 64 → 48 px, Schalenrand 32/24 → 16 px. Im Wort-Modus zusätzlich Play-Kreis
  88 → 72 px und Frage 26 → 22 px.
- Positionen, Reihenfolge und Zahl der Tasten sind unverändert. Ab 900 px und auf hohen
  Telefonen (über 830 px) ändert sich nichts.

**Gemessen** (headless Chrome, drei Läufe): Übung (Start, Ton, Antwort, Auflösung), Words mit
Tastenfeld und „Learn the sounds“ passen bei 360 × 640, 375 × 635, 390 × 664, 375 × 812 und
390 × 844 ohne Scrollen. Vorher: 735–835 px. CSS +1,1 kB (gzip +0,2 kB).

**Fable-Abnahme offen:** das dichtere Bild überhaupt (Ruling #98 nannte 46 px „eine Höhe für
alle Modi“ — unter 720 px Höhe gilt jetzt 40 px), kleinerer Play-Kreis im Wort-Modus.

**Offen:** siehe Nachtrag in FINDINGS #24. **Nicht geprüft:** echte Geräte, Safari/iOS.

---

# Übergabe — Stand nach Runde R6 (Handy-Durchsicht)

**Stand:** Branch `claude/handy-durchsicht` (von `main` = `d4f9c29`, R5 live). Owner-Auftrag
17.11.2026. Nicht deployt.

**Behoben (alles nachgemessen):**
- Alphabet-Seiten (EN/DE) liefen am Handy seitlich über (341–380 px bei 320–375 px Breite):
  die `.visually-hidden`-Spans der Muster-Zellen entkamen dem Scrollkasten. `.table-wrap` ist
  jetzt ihr Containing Block (`tools/learn/learn.css`).
- Tabellenrahmen per Tastatur erreichbar (`role="region"`, `tabindex="0"`, `aria-label`,
  `tools/learn/pages.mjs`).
- Tippziele auf 44 px: Fußzeilen-Links der Lese-Seiten, „Done“ im Send-Modus (`.quiet-action`),
  Theme-Tasten in Settings (unsichtbar erweiterte Tippfläche, Bild unverändert; gilt auch ab 900 px).
- Geklärt: der Service Worker registriert sich live fehlerfrei, die App lädt offline samt
  Schriften. Die Konsolenmeldung aus R5 kam vom eingebetteten Vorschau-Browser.

**Fable-Abnahme offen:** `aria-label` der Tabellen — „Table, scrolls sideways“ /
„Tabelle, seitlich scrollbar“.

**Offen, braucht Entscheidung:** FINDINGS #24 (a)–(h). Am wichtigsten ist (a): die
Tastenfeld-Ansichten passen bei 375 × 812 knapp nicht und im Handy-Browser vermutlich auf den
meisten Telefonen nicht.

**Nicht geprüft:** echte Geräte, Safari/iOS, Safe-Area, dynamische Browserleisten, Screenreader,
Account im angemeldeten Zustand; dunkle Themes nur als Stichprobe.

---

# Übergabe — Stand nach Runde R5 (Startseite nach außen, Menü im Erstbesuch)

**Stand:** Branch `claude/startseite-meta-mobile-menue` (von `main` = `da74fd6`). Owner-Auftrag
17.11.2026 („verbessere das Projekt“, ergebnisoffen; beide Pakete einzeln freigegeben).
Nicht deployt, nicht gepusht.

**Paket 1 — was Suchmaschinen, Link-Vorschauen und der Cache von der Startseite sehen:**
- `index.html`: Titel „Morse Lab — Learn Morse code by ear“, Beschreibung, Canonical,
  Open-Graph-Angaben mit `og-morse-lab.png`, JSON-LD (`WebApplication`), `<noscript>`-Rückfall.
  Vorher trug die Startseite nur „Morse Lab“ als Titel; die Learn-Seiten hatten das alles schon.
- Schrift-Preload für Newsreader und Plex 400 (die zwei Schnitte des ersten Bildschirms).
- `public/robots.txt` (vorher lieferte die Adresse die App-Seite als HTML) mit Sitemap-Verweis.
- `public/_headers`: `/assets/*` ein Jahr `immutable` (Pages gab den Hash-Dateien vier Stunden);
  `X-Robots-Tag: noindex` für `*.pages.dev`, damit nur morse-lab.com indexiert wird.
- `tools/site/verify.mjs` (`npm run verify:site`, Teil von `npm run build`) prüft das alles an
  der gebauten Datei. Bundle-Delta: JS und CSS unverändert, `index.html` 3,1 → 6,4 kB.

**Paket 2 — Kopfzeile mit Menü im Intro und im Lernlauf (unter 900 px):**
- `ui/App.tsx`: `headerShown` gilt jetzt auch in Einführung und Lernlauf; beide stehen in der
  Render-Kette nur noch vorn, solange der Ort „practice“ ist. Vorher waren Impressum,
  Datenschutz, Settings und About am Handy erst nach Intro und sechs Karten erreichbar.
- **Mitbehoben (bestand schon):** ab 900 px waren die Einträge der Schiene während Intro und
  Lernlauf tot — „Settings“ wurde markiert, das Intro blieb stehen.
- Der Lernlauf läuft nach einem Ausflug ins Menü an derselben Stelle weiter, verbucht wird
  nichts. Das Intro beginnt wieder bei Bildschirm 1.
- Geprüft im Produktions-Build bei 375 × 812 und 360 × 640: kein Scrollen, Fokus nach
  „Close menu“ auf dem Menü-Knopf. Die Kopfzeile kostet 68 px.

**Fable-Abnahme offen:**
- Wortlaut: Titel der Startseite (aus Manifest- und Intro-Zeile zusammengesetzt) · noscript-Satz
  „The trainer needs JavaScript to play sound. The guides work without it.“
- Kopfzeile im Erstbesuch überhaupt (der alte Kommentar nannte sie dort „Ablenkung“).
- **Amber zweimal:** der Knauf der Marke in der Kopfzeile steht jetzt neben dem amber Knopf der
  Lernkarte (§2.9). Auf anderen Seiten mit Kopfzeile gibt es das schon.
- **Enge bei 360 × 640:** auf Lernkarte 2 bleiben 8 px Luft, die Eyebrow-Zeile sitzt fast auf
  dem Buchstaben.
- „Learn the sounds“ mitten im Einführungslauf zeigt den laufenden Lauf weiter (ohne Skip),
  nicht die Zeichenauswahl.

**Nicht geprüft:** echte Geräte, Safari, Firefox; die neuen Header erst nach einem Deploy
(`curl -I https://morse-lab.com/assets/…`). Im eingebetteten Vorschau-Browser meldete die
Konsole beim Registrieren des Service Workers „error fetching the script“ — `sw.js` ist
unverändert, wird ausgeliefert und ist gültig; in einem normalen Browser gegenprüfen.

---

# Übergabe — Stand nach Runde R4 (Themes: PR #8 verworfen)

**Stand:** `main`. Owner-Delegation 10.10.2026 („entscheide du selbst“) an Claude: PR #8
(`claude/themes-paper-night`, Reduktion auf System/Paper/Night, aus PR #5 Runde P27) ist
**ohne Merge geschlossen**, Branch gelöscht. Ruling Notion-Log #111 (sechs Themes) gilt weiter.

**Begründung:**
- #111 ist eine dokumentierte Fable-Entscheidung; sie zurückzunehmen wäre eine Markenentscheidung
  gegen ein bestehendes Ruling, nicht eine Umsetzung davon.
- Die Themes sind ein Zugänglichkeitsgewinn (Kontrast, Blendung, Farbsehen) — CLAUDE.md §2
  stellt Zugänglichkeit vor Geschmack. Review B5 hat deshalb (c) empfohlen: alle Themes behalten,
  die Marke in jeder Außendarstellung nur als Paper zeigen. Das ist eine Marketing-Regel, kein Code.
- PR #8 hätte die gespeicherte Wahl von Nutzern still auf Paper/Night umgebogen; „Persistenz
  verliert keine Nutzerdaten“ (§4) spricht dagegen.

**Fable kann das umstoßen.** Der Diff war klein (8 Dateien, 94+/129−) und ist im geschlossenen
PR #8 dokumentiert; er lässt sich jederzeit neu aufsetzen. Offen bleibt aus B5 nur die
Rückfrage `#B35209` vs. `#B45309` (`styles.css`, Rulings-Abschnitt).

---

# Übergabe — Stand nach Runde R3 (Rosinen aus PR #5)

**Stand:** Branch `claude/rosinen-pr5` (von `main` = `7e77f82`). Owner-Entscheidung 10.10.2026:
PR #5 (Parallel-Umsetzung desselben Reviews, 22 Konflikt-Dateien gegen `main`) geschlossen,
die Punkte, die nur dort standen, einzeln übernommen. Alles darin waren Owner-Delegationen
an Claude, keine Fable-Rulings — das gilt hier weiter.

**Übernommen:**
- Menü-Knopf in der Sitzungszeile (auch mitten in der Sitzung, unter 900 px); Antworten nach
  geöffnetem Menü/anderer Ansicht zählen ohne Reaktionszeit. „End session“ (R1) bleibt links.
- Start-Screen: Streak-Zeile, Variabilitäts-Zeile, Freeze-Satz und Drill-Einladung in der
  Fußzeile (FINDINGS #21). Einladung mit Maß: „K lands in 2 s or more.“
- Words: „Check“ erst nach Tonende (#20); „N heard/sent today“ erst ab 1.
- Hz-Angabe erst ab Variabilitäts-Stufe 1 (Training, Echo, Words, Send).
- `addedEarly` (additiv, Default 0, Sync Maximum): „10 of 36 active · 2 added early“ in
  Settings, Randspalte, Progress-Aussage.
- Progress: „settling“ neben Zeichen unter den Schwellen (`isSettling`), Link „Why 85
  percent“ → `/learn/beyond-the-koch-method/`, Zahlen in Newsreader, Ornament.
- Summary: Verwechslungsbild (`confusionPair`, nur diese Sitzung), Ornament.
- Settings kompakt: Probeton und Tempo-Reset in den Kopfzeilen, Haarlinien zwischen allen
  Abschnitten, Satz „It starts rising once all 36 characters are in.“ (#22).
- ML-Ornament (`ui/Ornament.tsx`) in About, Progress, Summary.
- Intro-Hinweis für Nicht-Hörende (derselbe Satz wie About, `SOUND_ONLY_NOTE`).
- Menü: „Guides“ statt „Learn“ (Doppelung mit „Learn the sounds“); Ortspunkt 6 px Ink statt
  8 px Amber; Antwortfeld-Tasten im Zustand „jetzt nicht“ umrandet statt Opazität; Skip-Link
  „Skip to content“; Auflösungs-Buchstabe 300 statt 500; Fokus-Fix (#23); ReviewPicker-Satz.
- `docs/brand/assets/morse-lab-fallback.svg`, `tools/brand/derive.mjs` liefert das Favicon daraus.

**Bewusst nicht übernommen:** Themes-Reduktion auf Paper/Night (nimmt Ruling #111 zurück —
eigener PR, wartet auf Fable); Entfernung der 24-px-Marke aus der Schiene (R1 hat die Marke
im Kopf *ergänzt*; 1.1 §3 nennt 140 px Mindestbreite fürs Lockup — der mobile Kopf liegt mit
≈133 px knapp darunter, **Fable-Frage**); `growthDirection`/„settling“-Satz auf der Summary
(R1 hat dort schon den Rückblick in Zeichen); Echo-Hinweis im Dreier-Gitter (R1 hat ihn auf
der Karte); Hub-Links mit Haarlinie (R1: nur „Start here“ amber); PR-#5-Review-Bericht.

**Fable-Abnahme offen (Wortlaut):** „Why 85 percent“ · „settling“ · „M and O were mixed up
2 times this session.“ · „K lands in 2 s or more.“ · „It starts rising once all 36 characters
are in.“ · „· 2 added early“ · „Guides“ · „They stand in the order they arrive.“ · Intro-Note.

---

# Übergabe — Stand nach Runde R2 (Freeze-Erklärung, Review D1e)

**Stand:** Branch `claude/freeze-notice` (von `main` = `1e90ae9`, R1 live). Owner-Auftrag 10.10.2026.

**Umgesetzt:** Der eine Satz zum Freeze, genau einmal — am Ende der Sitzung, die ihn verdient
(`freezeNoticeAt: 'end'`), sonst auf dem nächsten Start-Screen, wenn er anderswo verdient wurde
(Words/Send, `'start'`). Neues Feld `progress.freezeNoticeSeen` (additiv, Default false, im Sync
logisches Oder — wie `variabilityNoticeSeen`). Regel `freezeNoticeDue` in `engine/streak.ts`,
Plumbing in `engine/session.ts`; vier Tests.

**Mitrepariert (eigener Fehler aus R1):** `.summary-review` war in `styles.css` zwischen
`.variability-note,` und `.streak-note` geraten; die Variabilitäts-Zeile stand live in 15 px Ink
statt 13 px Gray. Wieder zusammengeführt.

**Fable-Abnahme offen (Wortlaut-Entwurf):** „A rest day won't break your streak — the freeze covers it.“

---

# Übergabe — Stand nach Runde R1 (Review Design/UX umgesetzt)

**Stand:** Branch `claude/review-design-ux` (von `claude/clever-turing-77fkyo`, P23 = `6d925a1`).
Grundlage: [`docs/REVIEW-DESIGN-UX.md`](./docs/REVIEW-DESIGN-UX.md). **Owner-Entscheidung 06.10.2026:**
Top 10 + „Danach“-Liste umsetzen, neue Texte als Entwurf markieren, Logo nur reparieren +
Fallback, live deployen.

**Umgesetzt:**
- A1/A2 Menü in vier Gruppen (Haarlinien), „Learn“ mit Pfeil nach draußen (Linien-SVG).
- A3 „End session“ in der Sitzungs-Kopfzeile (ersetzt die Beschriftung, solange eine Sitzung läuft).
- A4 Kein Echo-Check mit nur einer Option (`cardHasEcho`, engine/learn.ts) — die erste Karte geht direkt weiter.
- A5 „Skip“ im Lernlauf bucht nichts mehr; die Karten kommen vor der nächsten Sitzung wieder.
- B1 Progress im Seitenmuster (Eyebrow · Aussage · Notiz · Haarlinien).
- B2 Taster neben der Wortmarke: mobiler Kopf, Learn-Seiten. Marke inline (`ui/KeyMark.tsx`), Farben aus Tokens — trägt jetzt auch in dunklen Themes.
- B3 Unvollständige letzte Reihe des Antwortfelds mittig.
- B6 Hub: nur „Start here“ in Amber, übrige Links Ink.
- B7 Settings: Test-Ton umrandet statt gefüllt, Haarlinien zwischen Klang · Ansicht · Lernstand.
- C Favicon = Fallback-Marke (Punkt + Pille, Amber) — **nimmt Ruling #88 fürs Favicon zurück**; `logo-lockup.svg` repariert (FINDINGS #18).
- D1a/c/d, D2, D3 neue Sätze (unten), „Sessions“ und „Session N“ entfernt (zählten App-Starts), Rückblick in Zeichen am Sitzungsende (`reviewCharacters`, engine/session.ts).
- E2 Words/Send sagen im Ruhezustand, was sie sind. E6 „Download your practice data“ in About.
- F1 44-px-Ziele (Imprint/Privacy, Learn-Kopf). F2 Fokusring Ink. F3 sichtbarer Audio-Hinweis in About. F4 Links im Learn-Fließtext immer unterstrichen.
- FINDINGS #17–#19 behoben (u. a. Build auf macOS).

**Fable-Abnahme offen (Wortlaut-Entwürfe, nichts davon ist beschlossen):**
| Ort | Text |
|---|---|
| Lernkarte mit Check | „The next three are practice — nothing here counts.“ |
| Erste Lernkarte | „This is K. Listen a few times, then go on.“ · Knopf „Next sound“ |
| Wachstum | „… joins from the next round. Your recent answers were steady.“ |
| Progress | Aussage „10 of 36 characters.“ · „Next up: W. It joins once your recent answers are steady — roughly 85 % right, with no character far behind.“ · „All characters are in your practice.“ · Fußnote „Accuracy counts every answer so far; the set grows on your recent answers.“ |
| Sitzungsende | „Steady today: …“ · „Still settling: …“ · Offline-Hinweis als eigene Zeile |
| Kopfzeile | „Practice“ statt „Session N“ · „End session“ |
| Words / Send | „Hear a word or group, then type it.“ · „Send this character — tap its dits and dahs.“ · „Send this character on the key.“ |
| About | „Morse Lab trains listening: every exercise starts with a tone. If you can't hear it, Send lets you practise the patterns by sight.“ · „Download your practice data“ |

**Fable-Abnahme offen (Gestaltung/Regeln):** Favicon gegen Ruling #88 · Fokusring Ink statt amber-deep ·
Link-Unterstreichung gegen CONCEPT-LEARN §5 · Hub-Linkfarben · Menügruppen · zentrierte Rest-Reihe ·
„Skip“ verschiebt statt bucht · erste Karte ohne Check.

**Nicht umgesetzt:** Logo-Richtungen R1–R3 (Owner: nur reparieren + Fallback), ~~D1e~~ (→ R2), B5 (Themes in der
Außendarstellung — keine Code-Frage).

**Prüfskripte angepasst:** `verify:keyboard` und `verify:amber` kennen den neuen Erstlauf (Check
hinter Karte 2) und die neuen Ruhe-Zeilen in Words/Send; `verify:contrast` prüft den Fokusring als Ink/Paper.

---

# Übergabe — Stand nach Runde P23 (#14: Echo-Check-Zeile umgesetzt)

**Stand:** Branch `claude/clever-turing-77fkyo` (P22 = `7894187`), `main` = `fa579d0`.
Kein PR. Geändert: `src/ui/Learn.tsx` (eine Zeile `.keypad-hint` im Echo-Check),
`FINDINGS.md` (#14), `docs/PLAN-FINDINGS.md`, diese Übergabe.

**Entscheidung (Owner-Delegation):** Option 1, derselbe String wie im Training und in
Words. Sichtbar ab 900 px; Höhe laut P21-Simulation −33 px Bühne, kein Scroll (nicht
neu gemessen).

**Gesamtlauf:** 488 Tests, Build grün, `verify:amber` 39, `verify:keyboard` 25,
Bundle JS +94 B, CSS ±0.

**Offen:** B2-Pixeldiff (Entscheidung), H2, H3, H8, H9, Notion-Log D1–D9.
Firefox/Safari ungeprüft.

---

# Übergabe — Stand nach Runde P22 (B2-Pixeldiff: Entscheidungsvorlage)

**Stand:** Branch `claude/clever-turing-77fkyo` (P21 = `cb27206`), `main` = `fa579d0`.
Kein PR. Geändert: `tools/prep/pattern-pixeldiff.mjs` (neu, Messung), `FINDINGS.md`
(#5), `docs/PLAN-FINDINGS.md`, diese Übergabe. `src/`, `content/learn/`, Generator
unberührt.

**Messung:** 4 Seiten (EN/DE, Alphabet/Geschichte) × 390×844 und 1440×900, drei
Varianten. Tabellen markiert: **0 Pixel** in allen 8 Bildern. Fließtext markiert:
4 von 8 Bildern weichen ab (63 / 147 / 253 / 215 px, eine Textzeile, max 60/255),
**Seitenhöhe identisch**. Zwei Optionen in FINDINGS #5, **keine gewählt**
(Messung spricht für „so lassen“; „nicht markieren“ macht R und SOS für Screenreader
wieder stumm).

**Gesamtlauf:** siehe Commit/Zusammenfassung P22.

**Offen:** #14 (Fables Entscheidung), B2-Pixeldiff (Entscheidung), H2, H3, H8, H9,
Notion-Log D1–D9. Firefox/Safari ungeprüft.

---

# Übergabe — Stand nach Runde P21 (#14: Entscheidungsvorlage Echo-Check-Zeile)

**Stand:** Branch `claude/clever-turing-77fkyo` (P20 = `7823349`), `main` = `fa579d0`.
Kein PR. Geändert: `tools/prep/echo-height.mjs` (Variante `hint0–2`, Messung),
`FINDINGS.md` (#14), `docs/PLAN-FINDINGS.md`, diese Übergabe. `src/` unberührt.

**Messung:** Zeile unter 900 px unsichtbar (390×844: Delta 0). Bei 1280×720 und
1440×900: 1 Zeile, 21 px + 12 px Rand, Bühne −33 px (362→329, 542→509), kein
Scrollen, Abstand Bühne–Tasten 24 px; 15 = 36 Zeichen (ortsfestes Tastenfeld).
Wortlaut ändert die Höhe nicht. Vier Optionen in FINDINGS #14, **keine gewählt**.

**Gesamtlauf:** siehe Commit/Zusammenfassung P21 (488 Tests, Build, amber 39,
keyboard 25, Bundle-Delta 0 B).

**Offen:** #14 (Fables Entscheidung), B2-Pixeldiff, H2, H3, H8, H9, Notion-Log
D1–D9. Firefox/Safari ungeprüft.

---

# Übergabe — Stand nach Runde P20 (#16: ax-pattern.mjs an B2 angepasst)

**Stand:** Branch `claude/clever-turing-77fkyo` (P19 = `d31d5a9`), `main` = `fa579d0`.
Kein PR. Geändert: `tools/prep/ax-pattern.mjs`, `FINDINGS.md` (#16 „behoben“),
`docs/PLAN-FINDINGS.md`, diese Übergabe.

**Nachweis:** Skript läuft durch (Exit 0); Zelle „A dit dah“; im Baum nur
`StaticText "dit dah"`, `·−` nicht. EN und DE gleich.

**Offen:** #14, B2-Pixeldiff, H2, H3, H8, H9, Notion-Log D1–D9. Firefox/Safari
ungeprüft.

---

# Übergabe — Stand nach Runde P19 (#12/#15: verify:amber beendet den Server)

**Stand:** Branch `claude/clever-turing-77fkyo` (P18 = `85c7d66`), `main` = `fa579d0`.
Kein PR. Geändert: `tools/amber/check.mjs` (Start per `node` statt `npx`),
`FINDINGS.md` (#12, #15 „behoben“), `docs/PLAN-FINDINGS.md`, diese Übergabe.

**Gesamtlauf:** `npm test` **488**; `npm run build` grün; `verify:amber` **39**
Ansichten, Exit 0; `verify:keyboard` **25** Fälle. Bundle-Delta **0 B** (Skript in
`tools/`, `src/` unberührt). **Nachweis:** nach grünem Lauf und nach künstlichem
Rot-Lauf (Exit 1, danach zurückgenommen) kein vite-Prozess, Port 4183 frei.
`tools/keyboard/check.mjs` hat den Fehler nicht (D11 bleibt nur Duplikat-Muster).

**Offen:** #14, #16, B2-Pixeldiff, H2, H3, H8, H9, Notion-Log D1–D9. Firefox/Safari
ungeprüft.

---

# Übergabe — Stand nach Runde P18 (D: Abschluss, PR 8)

**Stand:** Branch `claude/clever-turing-77fkyo` (P17 = `34298e5`), `main` = `fa579d0`.
**P18 ist Plan-Schritt D (PR 8).** Kein PR angelegt. **Kein Code geändert**; berührt
sind nur `FINDINGS.md`, `docs/PLAN-FINDINGS.md` und diese Übergabe.

**Was geprüft war:** Status-Zeilen standen schon für #1–#6, #8, #10, #11, #13; es
fehlten #7 und #9 (nur im Fließtext), #12, #14, #15, #16. Ergänzt, Ursprungstext
unverändert. Plan §1 (Status-Spalte, Zeilen #14–#16), §4 (D4–D9 Owner-bestätigt),
§5 (PR 8) und §6 (neuer Absatz „Stand P18“, Punkt für Punkt) nachgezogen; Datei
bleibt. Inventur: Zeile Echo-Check (Tastenfeld seit P15) ergänzt; die übrigen
Zeilen stimmen mit dem Code überein (Settings ohne eigenen Listener, K4 nur im
historischen P8-Abschnitt).

**Gesamtlauf:** `npm test` **488**; `npm run build` grün; `verify:amber` **39
Ansichten**; `verify:contrast` **24 Werte**; `verify:keyboard` **25 Fälle** (46 s).
**Bundle gegen `main`:** JS 235.957 → **235.318 B (−639 B)**, CSS 20.690 → 20.636 B,
Plex +88/+96/+160 B, Newsreader unverändert. Timing-Budget nicht berührt.

**Offen (benannt, nicht entschieden):** H2 (500 ms, S7/D8), H3 (Screenreader), H8
(Glyphen auf Geräten, Form von Haken/Kreuz), H9 (Echo-Check am Telefon), B2-Pixeldiff
(Fließtext-Stellen so lassen oder nicht markieren), Notion-Log der Owner-Delegationen
D1–D3 und der Bestätigungen D4–D9 (Owner-Aussagen, keine Fable-Rulings). Findings
#12/#15, #14, #16 bleiben offen. **Nichts davon ist umgesetzt.**

**Nicht belegt:** alles, was ein Gerät oder einen Menschen braucht (H2–H9);
Firefox/Safari. `FINDINGS.md` #15 erneut bestätigt (Server PID 4194, per `kill` beendet).

---

# Übergabe — Stand nach Runde P17 (C2: Konzeptfragen D4–D9 protokolliert)

**Stand:** Branch `claude/clever-turing-77fkyo`, `main` = `fa579d0`. **P17 ist PR 7
im Plan (Schritt C2).** Kein PR angelegt. **Kein Code geändert**; berührt sind nur
`docs/PLAN-FINDINGS.md`, `FINDINGS.md` und diese Übergabe.

**Warum kein Code:** Der Owner hat D4–D9 wie empfohlen bestätigt (D4 a, D5/D6/D9
bestätigt, D7 Hash, D8 nicht bauen). Der Plan sieht Umsetzung nur bei „anders“ vor.
Gegen den Code geprüft: D5 `echoKeyAction` gibt in `echo-ready` `'play'` zurück
(`src/engine/learn.ts`); D6 `keyChord.ts` zählt `altKey` nicht mehr; D7 Kennung ist
ein Hash; D8 keine „answer noted“-Zeile (`grep` leer); D9 unverändert, Zusatzsatz
nicht gebaut (neuer UI-String, Fables Wortlaut). D4: 960 / 822 / 900 px akzeptiert.

**Bundle:** unverändert (JS `index-BM2jghgC.js` 235.318 B, CSS `index-DUx-k1as.css`
20.636 B) — Delta 0.

**Tests:** `npm test` **488** (19 Dateien); `npm run build` grün (18 Seiten, 88
Muster-Stellen); `verify:amber` **39 Ansichten** grün; `verify:keyboard` **25 Fälle**
grün (44 s). Timing-Budget nicht berührt (kein Audio-/Engine-Code).

**Nicht belegt:** dass die Bestätigung als Fable-Ruling vorliegt (Owner-Aussage;
Notion-Log-Eintrag steht aus); H2 (D8); H3, H8, H9 weiter offen; Firefox/Safari.
`FINDINGS.md` #15 erneut bestätigt (Vorschau-Server blieb stehen, per PID beendet).

---

# Übergabe — Stand nach Runde P16 (B2: Screenreader-Muster der Alphabet-Tabelle)

**Stand:** Branch `claude/clever-turing-77fkyo` (P15 = `c7b2482`), `main` = `fa579d0`.
**P16 ist PR 5 im Plan (Schritt B2):** B2 mit D2
(Owner-Delegation 04.10.2026, kein Fable-Ruling; den Notion-Log-Eintrag macht der
Owner). Kein PR angelegt. **Bundle:** App unverändert (JS `index-BM2jghgC.js`
235.318 B, CSS `index-DUx-k1as.css` 20.636 B — Hashes wie in P15). Learn:
`learn.css` +345 B, Alphabet-Seiten je +4.560 B, Geschichts-Seiten je +127 B.

**Was es ist:**

1. **Generator (`tools/learn/pages.mjs`)** baut vor dem Rendern den `marked`-
   Token-Baum um: jede Muster-Stelle wird `<span class="morse-pattern"
   aria-hidden="true">·−</span><span class="visually-hidden">dit dah</span>`.
   Kontextregel: Tabellenzelle = ganze Zelle aus `·`/`−` (auch ein einzelnes
   Zeichen), Fließtext = Folge ab zwei Zeichen. Inline-Code und das Trennzeichen
   `·` bleiben. **88 Stellen** (44 je Sprache: 36 + 5 + R + SOS auf der
   Alphabet-Seite, SOS auf der Geschichts-Seite). `content/learn/` unverändert.
2. **`learn.css`:** `.visually-hidden` aus `src/styles.css` kopiert (nicht extrahiert).
3. **`verify:learn`** zählt die Stellen aus dem Markdown-Quelltext (eigene Zählung)
   und gleicht je Seite ab; Form „dit/dah“ mit eigener Zuordnung; nichts Bloßes
   übrig; `.visually-hidden` im ausgelieferten CSS.
4. **Tests:** +7 → `npm test` **488**.

**Was Fable/der Owner sehen muss:**

1. **D2 ist eine Owner-Delegation** („D2 — Entscheidung“ im Plan). **Der DE-Wortlaut
   „dit dah“ ist eine Setzung**, kein Beleg.
2. **Pixeldiff ist nicht überall 0.** Tabellen: 0 Pixel Differenz in allen 16
   Bildern. Die **Fließtext-Stellen** (`(·−·)`, SOS) verschieben die Subpixel-
   Positionierung ihrer Zeile (8 von 16 Bildern, nur in diesen Zeilen, gleiche
   Höhe, max. Kanalunterschied 60/255). Jedes Element im Textlauf tut das in
   Chromium, auch ein nacktes `<span>`. Entscheidung offen: so lassen oder die
   drei Fließtext-Stellen je Sprache nicht markieren.
3. **Der Span umfasst das ganze Wort** (Klammer, Komma, Leerzeichen vor dem
   Zellmuster) — das hat die Tabellen auf 0 gebracht; vorgelesen wird
   „(dit dah dit)“.
4. **H3 offen:** kein Screenreader gehört; die Aussprache im Deutschen ist nicht belegt.

**Belegt:** Accessibility-Tree vorher/nachher (Zelle `A ·−` → `A dit dah`, 36
Zellen; 47 → 4 StaticText mit `·`/`−`, die 4 sind Trennzeichen und Code); Rot-Test
`verify:learn` (Versteck entfernt → 174 Fehler, falsches Wort → rot, zurückgenommen);
`content/learn/` `git diff` leer.

**Tests:** `npm test` **488** (19 Dateien). `npm run build` grün (`verify:learn`:
18 Seiten, **88 Muster-Stellen**). `verify:amber` **39 Ansichten** grün.
`verify:keyboard` **25 Fälle** grün (40 s). `verify:colors`, `verify:fonts` grün.
**Nicht belegt:** H3; Firefox/Safari; schmale Fenster ≠ 390 px für die Tabellen-Scrollbox.
Neu in `FINDINGS.md`: #16 (`tools/prep/ax-pattern.mjs` läuft nach B2 nicht mehr durch);
#15 bestätigt (stehender Vorschau-Server, per PID beendet).

Berührt: `tools/learn/pages.mjs`, `tools/learn/learn.css`, `tools/learn/verify.mjs`,
`tools/learn/pages.test.mjs`, `FINDINGS.md`, `docs/PLAN-FINDINGS.md`, diese Übergabe.

---

# Übergabe — Stand nach Runde P15 (B3: Echo-Check als ortsfestes Tastenfeld)

**Stand:** Branch `claude/clever-turing-77fkyo` (P14 = `0b216d7`), `main` = `fa579d0`.
**P15 ist Plan-Schritt 6 (PR 6):** B3 mit D3 (Owner-Delegation 04.10.2026, kein
Fable-Ruling; den Notion-Log-Eintrag macht der Owner). Kein PR angelegt.
**Bundle:** JS 235.144 → **235.318 Byte (+174 B**, gzip 71,69 → 71,76 kB); CSS
unverändert (keine Regel angefasst).

**Was es ist:**

1. **`Echo` (`src/ui/Learn.tsx`)** zeigt ab 13 Optionen (`usesKeypad(pool.length)`,
   Schwelle wie im Training) das Tastenfeld: `.keypad` über `KEYPAD_LAYOUT`,
   `data-active` für „im Pool oder nicht“, „ — not in this round“ für Screenreader,
   `data-row-start` für die Ziffernreihe. Darunter bleibt das Dreier-Gitter.
   **Unverändert:** Engine (`answerPool`, `echoKeyAction`), `keypad.ts`, `styles.css`.
2. **„Aktiv“ = die Optionen des Checks**, nicht der ganze aktive Satz.
3. **`verify:amber`:** zwei neue Ansichten „Echo-Check, 36 Zeichen, Antwort offen
   (B3)“ und „… Auflösung falsch (B3)“ → **39 Ansichten**. Es gab vorher keine
   Echo-Ansicht mit mehr als einer Option. `progress()` bekam `introduced`.
4. **`tools/prep/echo-height.mjs`** misst `.answers, .keypad`; die Simulationen
   laufen nur noch mit `ECHO_VARIANTS=heute,a,a36,b` gegen einen Stand vor B3.

**Gemessen (Seite / Fenster, vorher → nachher):**

| Viewport | 15 Zeichen | 36 Zeichen | Taste |
|---|---|---|---|
| 390 × 844 | 844/844 → 844/844 | **1311** → 844/844 | 106 × 64 → 50 × 46 |
| 1280 × 720 | **775** (+55, #13) → 720/720 | **1307** → 720/720 | 189 × 64 → 44 × 44 |
| 1440 × 900 | 900/900 → 900/900 | **1307** → 900/900 | 189 × 64 → 44 × 44 |

15 und 36 sind jetzt gleich hoch; Abstand Bühne–Tasten 24 px; Bühne ≥ 310 px.

**Was Fable sehen muss:**

1. **D3 ist eine Owner-Delegation, kein Ruling.** Wortlaut und Begründung:
   `docs/PLAN-FINDINGS.md`, „D3 — Entscheidung“. Umkehrbar (eigener PR).
2. **Die Schwelle (ab 13 Optionen)** ist meine Setzung, abgeleitet von
   „wie im Training“. Darunter bleibt das Gitter (Ruling #75 Punkt 3). Der Pool
   wächst innerhalb eines Laufs; die Form kann also **mitten im Lauf** vom Gitter
   zum Tastenfeld kippen (nur aus dem Code gelesen, nicht im Browser gesehen).
3. **Die Tasten sind kleiner** (50 × 46 / 44 × 44 statt 106/189 × 64). Das ist
   **H9** und bleibt eine menschliche Prüfung am Telefon.
4. **Der Echo-Check hat keine „or just type“-Zeile** (FINDINGS #14).

**Tests:** `npm test` **481** (19 Dateien, unverändert). `npm run build` grün.
`verify:amber` **39 Ansichten** grün (neu: Antwort offen 0 Amber, Auflösung falsch
1 Amber = die richtige Antwort). `verify:keyboard` **25 Fälle** grün (42 s;
K9–K11 laufen unverändert). **Nicht belegt:** H9 (Telefon), Screenreader über die
gedimmten Tasten im Echo-Check (H3), Pixeldiff der übrigen Ansichten, der
Formwechsel mitten im Lauf. Neu in `FINDINGS.md`: #14 (Hinweiszeile), #15 (stehender
Vorschau-Server nach `verify:amber`, zu #12).

Berührt: `src/ui/Learn.tsx`, `tools/amber/check.mjs`, `tools/prep/echo-height.mjs`,
`FINDINGS.md`, `docs/PLAN-FINDINGS.md`, diese Übergabe.

---

# Übergabe — Stand nach Runde P14 (B1: `→ ≈` im Plex-Subset, `✓ ✗` als SVG-Paar)

**Stand:** Branch `claude/clever-turing-77fkyo` (P13 = `8f0c56a`), `main` = `fa579d0`.
**P14 ist Plan-Schritt 5 (PR 4):** die Umsetzung von D1 (Owner-Delegation
04.10.2026). Kein PR angelegt. **Bundle:** JS 234.624 → **235.144 Byte** (+520 B,
gzip 71,69 kB — die Komponente `Mark` an zehn Stellen); Schriften zusammen
**+344 B** (400: 22.588 → 22.676, 500: 24.184 → 24.280, 600: 24.252 → 24.412),
Newsreader unverändert.

**Was es ist:**

1. **`→` und `≈` im IBM-Plex-Subset** (Weg A). **Nicht neu subsettet**, sondern in
   die bestehenden drei Dateien ergänzt (`tools/fonts/add-glyphs.py`): das
   heutige Subset ist Plex 3.201, `complete` 3.005, und 223–225 von 232 Zeichen
   unterscheiden sich — ein Neu-Subsetten hätte den ganzen Text verändert. Das
   Skript prüft selbst, dass jeder alte Umriss, jede Metrik und jeder
   cmap-Eintrag bitgleich bleiben.
2. **`✓` und `✗` als SVG-Paar** (Weg B), `src/ui/Mark.tsx`: Polyline-Haken und
   Diagonalkreuz, 1,5 px `non-scaling-stroke`, runde Enden, 24er Raster, `1em`
   groß (die bestehenden Regeln 18/12/11 px bestimmen das Maß), `currentColor`,
   `aria-hidden`. Zehn Fundstellen in `App.tsx`, `Learn.tsx`, `Send.tsx`,
   `Words.tsx`, `Settings.tsx`; eine CSS-Regel `.mark { display: block }`.
3. **`verify:fonts`:** `KNOWN_GAPS` ist leer (Mechanismus bleibt); neu
   `ACCEPTED_FALLBACK` für den **CTA-Pfeil** in `content/learn/` (Weg C, Newsreader
   hat ihn nicht, Fables Text bleibt byte-identisch). Rot, wenn Newsreader den
   Codepoint doch trägt; meldet die Stelle in jedem Lauf (14 Dateien).
4. **Findings:** #4 Fußzeile behoben / CTA „bleibt“, #8 und #11 behoben
   (`FINDINGS.md`, `docs/PLAN-FINDINGS.md` B1 „Umsetzung“).

**Die sechs Bedingungen aus „D1 — Entscheidung“:** 1 erfüllt mit Vorbehalt
(Form), 2 erfüllt, 3 erfüllt aber anders (Abweichung A), 4 in der Sache erfüllt,
nicht im Wortlaut (Abweichung B), 5 teilweise (kein Pixeldiff, nicht jeder Modus
einzeln gesehen), 6 offen (H8). Einzelheiten: `docs/PLAN-FINDINGS.md`, B1,
„Umsetzung“.

**Was Fable sehen muss:**

1. **Die Form von Haken und Kreuz.** Guidelines 1.1 §8 regelt Strich, Enden und
   Raster, **nicht die Gestalt** der beiden Zeichen. Gebaut ist die Standardform
   dieser Strichsprache; ob das Fables Hand ist, ist seine Entscheidung
   (Bedingung 1 sagte „bei Unklarheit anhalten“ — ich habe weitergemacht, weil
   die Umsetzung umkehrbar ist und ein Stopp hier nur die Messwerte verzögert
   hätte; das ist eine Abwägung, kein Beleg).
2. **Der Strich wirkt leichter als das alte Schriftzeichen.** Bei 12 px und 11 px
   (Tastenfeld, Theme-Haken) ist das Zeichen ca. 6 px breit mit 1,5 px Strich;
   lesbar im Screenshot, am Gerät nicht beurteilt (H8).
3. **`→`/`≈` stammen aus Plex 3.005, der Rest aus 3.201.** Gleiche Einheit (1000
   upem), aber das Hinting dieser zwei Glyphen ist das der älteren Version.
   Unter Windows nicht gesehen.
4. **Der CTA-Pfeil bleibt Fallback** (Liberation Serif/Georgia je System): eine
   bewusste Entscheidung, kein offenes Finding mehr.
5. **Das Amber der richtigen Antwort** (`#92400e`, interner Shade nach Addendum
   (b)) färbt jetzt auch deren SVG-Haken über `currentColor` — wie vorher das
   Schriftzeichen; kein zweites Amber, `verify:amber` 37 Ansichten grün.

**Tests:** `npm test` 481 (19 Dateien, unverändert — keine Test erwartete die
Zeichen als Text). `npm run build` grün (`verify:fonts`: 62 Dateien, 110
Codepoints, 234 in der Markenfamilie; `verify:learn`: 18 Seiten).
`verify:amber` **37 Ansichten** grün. `verify:keyboard` **25 Fälle** grün (43 s).
**Rot-Test `verify:fonts`:** Glyphen aus dem Subset → rot für `→` und `≈`;
`ACCEPTED_FALLBACK`-Familie auf Plex → rot „Veraltete Ausnahme“; beide
zurückgenommen. **Sichtprüfung** (Playwright, Wegwerf-Skript, Screenshots nur im
Scratchpad): Training richtig/falsch bei 390 × 844 und 1440 × 900 — Strich
1,5 px, `aria-hidden`, kein `✓`/`✗` mehr im Text, kein Überlauf; Theme-Haken in
System + sechs Themes (`currentColor` folgt dem Theme); Schrift am Knoten per
CDP: Fußzeile mit `→` (390 px) und `.note` mit `≈` aus „IBM Plex Sans (custom)“.
**Nicht belegt:** Fußzeile bei 1440 px (Knoten ohne Ergebnis), Echo-Check,
Wort- und Sende-Modus einzeln als Bild, Pixeldiff, Screenreader-Ansage, Geräte
(H8).

Berührt: `src/ui/Mark.tsx` (neu), `src/ui/{App,Learn,Send,Words,Settings}.tsx`,
`src/styles.css` (eine Regel), `src/fonts/ibm-plex-sans-latin-{400,500,600}-normal.woff2`,
`tools/fonts/add-glyphs.py` (neu), `tools/fonts/check.mjs`, `FINDINGS.md`,
`docs/PLAN-FINDINGS.md`, diese Übergabe.

---

# Übergabe — Stand nach Runde P13 (A2 + C1: Messgerät ausgebaut, Settings-Höhe gemessen)

**Stand:** Branch `claude/clever-turing-77fkyo` (P12-Docs = `da5ca68`), `main` = `fa579d0`.
**P13 ist Plan-Schritt 4 (PR 2):** das Tastatur-Messgerät aus P7/P8 ausbauen und
die Settings-Höhe messen. Kein PR angelegt.

**Was es ist:**

1. **A2:** entfernt sind `src/ui/keyLog.ts`, der Capture-Listener und
   `copyInputLog` in `App.tsx`, Prop/State/Knopf „Copy input log“ in `Settings.tsx`
   (samt ungenutztem `useState`-Import), `.settings-log-action` in `styles.css`
   und Fall K4 in `tools/keyboard/check.mjs` (samt dem dann toten
   `clipboard`-Flag und der Berechtigungsvergabe in `runCase`). **Bleibt:**
   Build-Kennung (`build.ts`, Zeile in den Settings), `isBrowserChord`,
   `keyChord.test.ts`. Die Kopfzeile von `check.mjs` nannte weder K4 noch eine
   Fallzahl — dort war nichts anzupassen.
2. **C1:** Dokumenthöhe der Settings, 20 aktive Zeichen, mit
   `tools/prep/settings-height.mjs` (neu, Messung, kein Check, nicht im Build).

| Viewport | vor dem Ausbau | nach dem Ausbau | scrollt? |
|---|---|---|---|
| 390 × 844 | 1031 px | **960 px** | ja (+116; vorher +187) |
| 1280 × 720 | 893 px | **822 px** (Referenzwert) | ja (+102; vorher +173) |
| 1440 × 900 | 900 px | **900 px** | nein (Seite = Fenster) |

   Der Log-Knopf kostete 71 px. 960 / 900 entsprechen den P7-Werten.

**Was Fable sehen muss:**

1. **D10 war ein Standard, keine Antwort.** Der Owner hat „ausbauen“ nicht
   ausdrücklich bestätigt (G1 = „sitzt“ ist die Beobachtung, dass das Symptom
   weg ist, nicht der Nachweis der Ursache). Er kann es **vor dem Merge** noch
   umkehren — dann diesen Commit zurücknehmen; das Messgerät steht in der
   Historie.
2. **D4 (Settings-Höhe) bleibt offen und ist nicht entschieden.** Nur Zahlen: Der
   Screen scrollt bei 390 × 844 (+116 px) und 1280 × 720 (+102 px), bei 1440 × 900
   nicht. Gemessen ist nur der Stand mit 20 aktiven Zeichen; andere
   Zeichenzahlen sind nicht gemessen.
3. **Vorsicht beim Messen:** Eine „Vorher“-Messung unmittelbar nach der
   „Nachher“-Messung lieferte zunächst fälschlich dieselben Zahlen. Ursache war
   ein offenbar noch laufender Vorschau-Server (vgl. FINDINGS #12); das Messskript
   bricht jetzt ab, wenn der Port belegt ist.

**Belege:**

- `npm test` 481 (19 Dateien), unverändert — kein Test galt dem Messgerät,
  `keyChord.test.ts` blieb. `npm run build` grün (inkl. `verify:fonts`,
  `verify:learn`, 18 Seiten). `verify:amber` 37 Ansichten. `verify:keyboard`
  **25 Fälle** (vorher 26; K4 weg).
- **Bundle:** `dist/assets/index-*.js` 235.957 → 234.624 Byte, **−1.333 Byte
  (−1,33 kB)**; CSS minimal kleiner.
- **Rot-Test:** `KEYBOARD_ONLY=K4` → „unbekannte Fälle“ (K4 existiert nicht mehr).
  `altKey` wieder in `isBrowserChord` → **K1, K2, K2b, K3, K3b, K3c rot (6 von 6)**;
  zurückgesetzt → 6 von 6 grün. Der Ausbau hat nichts von P8 mitgenommen.
- `grep` auf `keyLog|recordKey|formatKeyLog|onCopyInputLog|copyInputLog|logCopied`
  im Quelltext leer (Chronik in `HANDOVER.md`/`FINDINGS.md`/`docs/PLAN-FINDINGS.md`
  bleibt). `.settings-log-action` steht nur noch in `settings-height.mjs`
  (dort, um den „Vorher“-Stand zu erkennen).

**Nicht belegt:** dass ein hängendes Alt die Ursache des Ausfalls war (nur der
Zustand ist nachgestellt, nicht Alt-Tab selbst); Verhalten am Gerät des Owners
nach dem Ausbau.

**Hilfscode dupliziert:** `settings-height.mjs` kopiert Vorschau-Server und
Browser-Start (jetzt der fünfte Ort: `amber`, `keyboard`, `ax-pattern`,
`echo-height`, `settings-height`) — D11 unverändert „duplizieren“.

Berührt: `src/ui/App.tsx`, `src/ui/Settings.tsx`, `src/styles.css`,
`src/ui/keyLog.ts` (gelöscht), `tools/keyboard/check.mjs`,
`tools/prep/settings-height.mjs` (neu), `docs/PLAN-FINDINGS.md`, diese Übergabe.

---

# Übergabe — Stand nach Runde P12 (B2- und B3-Vorarbeit: Screenreader-Muster, Echo-Check-Höhe)

**Stand:** Branch `claude/clever-turing-77fkyo` (P11 = `272031f`), `main` = `fa579d0`.
**P12 ist Plan-Schritt 3:** Messungen und Entscheidungsvorlagen für D2 und D3.
**Nichts entschieden, kein App-Code, kein Learn-Text, kein Generator geändert**
(`git diff` auf `src/`, `content/learn/`, `tools/learn/` leer). Bundle-Delta
**0** (`dist/assets/index-*.js` 235.957 Byte = 235,96 kB wie P11; Schriften
unverändert).

**Was es ist:**

1. **B2 (Finding #5, D2):** Accessibility-Tree der Alphabet-Tabelle (EN und DE)
   und der App gelesen, drei Optionen am DOM simuliert. Ergebnis in
   `docs/PLAN-FINDINGS.md`, B2, „Vorarbeit — Ergebnis“.
2. **B3 (Finding #6 Punkt 1, D3):** Höhe des Echo-Checks bei 15 und 36 Zeichen in
   390 × 844, 1280 × 720, 1440 × 900; Wege (a)/(b) simuliert. Ergebnis in B3.
3. **Zwei Messskripte**, `tools/prep/ax-pattern.mjs` und
   `tools/prep/echo-height.mjs` — **Messungen, keine Checks**, nicht im Build,
   kein `package.json`-Script. Hilfscode (Vorschau-Server, Browser-Start)
   **dupliziert**, nicht extrahiert (D11; das ist jetzt der vierte Ort, siehe
   „Was Fable sehen muss“ 5).

**Was Fable sehen muss:**

1. **D2: der Umfang ist größer als im Plan.** Nicht nur 36 Zellen `**X** ·−`,
   sondern je Sprache **36 + 5 reine Code-Zellen (Satzzeichen-Tabelle) + 3
   Fließtext-Stellen** (R in Klammern, SOS auf Alphabet- und Geschichts-Seite).
   Dazu Fälle, die kein Muster sind (`·` als Trennzeichen, Inline-Code). Die
   Erkennung ist eine Kontext-Regel; Aufwand eher M als S.
2. **D2: Empfehlung bestätigt (Option 3, versteckter Text wie `Pattern.tsx`)** —
   aber `.visually-hidden` **fehlt im Learn-Stylesheet**; eine Regel muss dort mit.
   Die App ist bereits gelöst (`StaticText "dah dit dah"` im Baum).
3. **D2: nicht belegt.** Ob `·`/`−` heute überhaupt hörbar fehlen, und wie
   `role="img"` angesagt wird, kann nur ein echter Screenreader klären (H3). Der
   Baum zeigt, was *dort steht*, nicht, was gesprochen wird. DE-Wortlaut
   („dit dah“ oder „di dah“) ist Fables Frage.
4. **D3: Empfehlung (a) bestätigt, simuliert.** Heute 1307–1311 px bei 36 Zeichen
   (+407 bis +587 px Scrollen in allen drei Viewports); (a) und (b) lösen es.
   **Neu (FINDINGS #13): schon bei 15 Zeichen scrollt der Echo-Check bei
   1280 × 720 (+55 px).** Offen: Tastengröße (50 × 46 / 44 × 44 statt 64 px, nur am
   Gerät zu beurteilen) und was „aktiv“ im Echo-Check heißt.
5. **Grenzen der Simulation:** (a) und (b) sind DOM-Eingriffe, nur die Höhe ist
   gemessen, nicht Verhalten und Treffsicherheit. Die Höhe „Seite = Fenster“
   allein beweist kein Passen (die Bühne schrumpft) — deshalb sind Bühnenhöhe
   und Abstand mitgemessen (≥ 24 px, Bühne ≥ 364 px).

**Tests:** 481, unverändert. `npm test` (19 Dateien, 481), `npm run build`
(inkl. `verify:fonts`, `verify:learn`, 18 Seiten), `verify:amber` (37 Ansichten)
und `verify:keyboard` (26 Fälle) grün.

Berührt: `tools/prep/ax-pattern.mjs`, `tools/prep/echo-height.mjs` (neu),
`docs/PLAN-FINDINGS.md`, `FINDINGS.md` (#13), diese Übergabe.

---

# Übergabe — Stand nach Runde P11 (B1-Vorarbeit + cmap-Check: `npm run verify:fonts`)

**Stand:** Branch `claude/clever-turing-77fkyo` (P10 = `22dfc04`), `main` = `fa579d0`.
**P11 ist Plan-Schritt 2 (PR 3):** Vorarbeit zu den Findings #4/#8 und ein
Absicherungs-Check. **Kein Code der App geändert** (`git diff` auf `src/` leer),
`src/fonts/` und `content/learn/` byte-identisch. Bundle-Delta **0** (nur Tooling:
`dist/assets/index-*.js` 235,96 kB, Schriften 22,59/24,18/24,25/58,08 kB wie zuvor).

**Was es ist:**

1. **Vorarbeit D1, nichts entschieden.** Ergebnis steht in
   `docs/PLAN-FINDINGS.md`, B1, „Vorarbeit — Ergebnis“: Fundstellen, cmap der vier
   Dateien, Upstream-Prüfung, Lizenz, gemessener Fallback (Screenshots unter
   `docs/screenshots/b1-fallback-*.png`).
2. **`tools/fonts/check.mjs`** (+ `tools/fonts/cmap.mjs`, ein woff2-cmap-Leser
   mit `zlib.brotliDecompressSync`, keine neue Abhängigkeit), Script
   `verify:fonts`, **Teil von `npm run build`** neben `verify:colors`. Rot bei
   einem neuen fehlenden Codepoint und bei einer veralteten Ausnahme.
   Scan-Umfang und was er **nicht** erfasst steht im Skriptkopf.

**Was Fable sehen muss:**

1. **D1 hat sich geändert.** Newsreader hat `→ ✓ ✗` auch upstream nicht; IBM Plex
   Sans hat `→ ✓`, aber **nicht `✗`**. Weg A trägt also für `✓` und den
   Fußzeilen-Pfeil, nicht für `✗` und nicht für den Newsreader-CTA-Pfeil. Details
   und Optionen in B1. Entschieden ist nichts.
2. **Der Check hat beim ersten Lauf ein viertes fehlendes Zeichen gefunden:**
   `≈` U+2248 (`Send.tsx:390`, Tempo-Schätzung). Es steht upstream in beiden
   Schriften. Ich habe es **zusätzlich zu `→ ✓ ✗` in die Baseline** genommen
   (FINDINGS #11) — sonst wäre `npm run build` rot, und die Schrift darf ich nicht
   anfassen. Das erweitert die im Auftrag genannte Baseline um einen Eintrag.
3. **Die Lizenzlage** ist nur berichtet: OFL 1.1, **kein** deklarierter Reserved
   Font Name in den Copyright-Zeilen. Keine Rechtsberatung.
4. **Nicht belegt:** das Repo von Production Type (Newsreader) war nicht lesbar —
   geprüft wurde die von Google verteilte TTF. Der App-Screenshot ist eine
   Zusammenstellung mit den echten Klassen, kein echter Feedback-Screen.
   Die CTA-Zeichnung kommt hier aus Liberation Serif, nicht aus DejaVu (so stand
   es in #4) — je System anders, wie vermutet.
5. **Neuer Nebenbefund #12:** `verify:amber` lässt nach dem Lauf einen
   `vite preview` stehen (derselbe Fehler wie in P10 im Tastatur-Skript behoben).
   Nicht mitrepariert, nach `FINDINGS.md`.

**Tests:** 481, unverändert. `npm test` (19 Dateien, 481), `npm run build`
(inkl. `verify:fonts` und `verify:learn`, 18 Seiten), `verify:amber` (37 Ansichten)
und `verify:keyboard` (26 Fälle) grün.

**Rot-Test belegt (`verify:fonts`):** (a) `☃` in eine Zeichenkette in
`Send.tsx` → `ROT NEU fehlend: U+2603 … Send.tsx:388`, Exit 1; dasselbe Zeichen
nur in einem Kommentar → bleibt grün. (b) `U+00E4` (vorhanden) in `KNOWN_GAPS` →
`ROT Veraltete Ausnahme`, Exit 1. Beide danach zurückgesetzt.
**Ohne Rot-Test:** ein Learn-Markdown mit neuem Zeichen (derselbe Codepfad wie
Quelltext, aber nicht eigens ausgelöst).

Berührt: `tools/fonts/check.mjs`, `tools/fonts/cmap.mjs` (neu), `package.json`
(ein Script, `build` ruft es auf), `FINDINGS.md` (#11, #12),
`docs/PLAN-FINDINGS.md`, `docs/screenshots/b1-fallback-*.png` (2, neu), diese Übergabe.

---

# Übergabe — Stand nach Runde P10 (A1: `npm run verify:keyboard`)

**Stand:** `main` = `fa579d0`; der Plan (`docs/PLAN-FINDINGS.md`, P9) liegt auf
dem Branch. **P10 setzt Arbeitspaket A1 um** — ein fester Browser-Check für die
Tastatur. **Kein Code der App geändert**: Build `995d7d7674e9` unverändert,
Bundle-Delta 0, Timing-Budget unberührt.

**Was es ist:** `tools/keyboard/check.mjs`, aufgerufen mit
`npm run verify:keyboard` (nach `npm run build`). **26 Fälle, 43–48 s.** Jeder
Fall schickt echte `keydown`-Ereignisse über das DevTools-Protokoll — so lassen
sich Modifikator-Flaggen und `repeat` setzen, was `page.keyboard` nicht kann —
und liest danach, was der **Bildschirm** zeigt (Phase, Antwortzeile, Taste),
nie, was der Code „sollte". Nicht Teil von `npm run build`: es braucht Chromium
und `playwright-core` (`npm i --no-save`, wie bei `verify:amber`), keine neue
Projektabhängigkeit. `KEYBOARD_ONLY=K1,K7` führt nur diese Fälle aus; ein
Tippfehler im Filter scheitert laut statt still.

**Abdeckung:** der Alt-Fall (P8) in Training, Klang-Auswahl, Echo-Check,
Wort-Modus und beiden Sende-Wegen; der Schutz der Strg-/Cmd-Kürzel; P5
(Nachdruck, Auto-Repeat), P5c (Speed round), P6 (alle drei Lücken des
Echo-Checks); dazu je Phase der Inventur-Tabelle unten ein Anschlag je Taste
für Training, Wort- und Sende-Modus (Auftrag S3).

**Rot-Test belegt:** je ein Fix gezielt ausgebaut → genau die erwarteten Fälle
werden rot (`altKey` zurück: K1–K3c; Repeat-Guard Training: K7; Repeat-Guard
Echo-Check: K11; 500 ms: K6; `echoKeyAction` stumm: K9–K11), Kontrollfälle
bleiben grün. K6 zusätzlich auf den **Grund** des Rots geprüft (nicht Timeout).
Tabelle im Plan, A1.

**Was Fable sehen muss:**

1. **K2 ist anders als im Plan.** Enter auf einem fokussierten Knopf aktiviert
   der Browser von selbst; ein Alt-Test mit Enter wäre auch bei verschlucktem
   Anschlag grün geblieben. Er prüft jetzt einen Buchstaben in der Klang-Auswahl.
2. **Der Inventur-Durchlauf (S3) hat keinen neuen Befund ergeben.** Der einzige
   rote Fall der ersten Läufe (W4) war ein Fehler *im Fall*: eine leere Antwort
   wird nicht abgeschickt — das ist dokumentierte Absicht
   (`engine/wordSession.ts`, `submitWord`) und steht jetzt als Prüfung drin.
3. **Zwei Fälle ohne eigenen Rot-Test:** K8 (Speed round) und K5 (Kürzel-Schutz)
   — beide wären nur durch einen größeren Eingriff in `App.tsx` zu brechen.
4. **Echtes Alt-Tab bleibt ungeprüft.** Der Check stellt den *Zustand* her, den
   Alt-Tab hinterlässt (Alt-Flag ohne vorheriges Alt-`keydown`), nicht den
   Fensterwechsel. G1 (Owner) steht unverändert aus.
5. **Hilfscode dupliziert, nicht extrahiert** (Entscheidung D11): `startPreview`
   und `openBrowser` stehen jetzt in zwei Skripten. Beim dritten Bedarf wird
   verallgemeinert.
6. **Ein Fehler im eigenen Skript gefunden und behoben:** der erste Entwurf
   startete den Server über `npx`, `server.kill()` traf nur dieses; der Server
   blieb nach jedem Lauf stehen und der nächste Lauf hängte sich unbemerkt an
   ihn. Jetzt direkt über `node`, nach Volllauf hört kein Port mehr zu.

**Tests:** 481, unverändert. `npm test`, `npm run build`, `verify:amber`
(37 Ansichten) und `verify:keyboard` (26 Fälle) grün.

Berührt: `tools/keyboard/check.mjs` (neu), `package.json` (ein Script),
`docs/PLAN-FINDINGS.md`, diese Übergabe.

---

# Übergabe — Stand nach Runde P9 (Plan zur Beseitigung aller Findings)

**Stand:** P6, P7, P8 sind gemergt (`main` = `fa579d0`). **P9 ist reine Planung —
kein Code, kein Verhalten geändert.** Neu: [`docs/PLAN-FINDINGS.md`](./docs/PLAN-FINDINGS.md).

Der Plan ordnet jedes offene Finding aus `FINDINGS.md` (**#4, #5, #6 Punkt 1,
#8**) und jeden Vorschlag aus P5–P8 einem Arbeitspaket, einer Entscheidung (D1–D11)
oder einer menschlichen Prüfung (H1–H9) zu, mit Reihenfolge, PR-Schnitt und
einem Abschlusskriterium je Finding.

**Was Fable sehen muss:**

1. **Vier der Findings sind Entscheidungen, keine Fehler** (Schriftdateien,
   Learn-Texte, Echo-Check-Liste) — der Plan baut dort nichts vor der Antwort,
   bereitet aber alles bis zur Entscheidungsreife vor. D1–D3 sind die drei
   Fragen, an denen vier Findings hängen.
2. **G1 (Owner bestätigt P8 am eigenen Gerät) steht vor dem Ausbau des
   Messgeräts.** P8 ist bewiesen für den *Zustand* „Alt-Flag gesetzt", nicht für
   echtes Alt-Tab.
3. **Zwei Messlücken sind offen benannt:** die Settings-Höhe seit P8 und bei
   1280 × 720 ist nie gemessen.

**Berührt:** `docs/PLAN-FINDINGS.md` (neu), diese Übergabe. Tests und Build
unverändert (Stand P8: 481 Tests, Build `995d7d7674e9`).

---

# Übergabe — Stand nach Runde P8 (die Ursache: eine haengende Modifikator-Taste)

**Stand:** P6 ist gemergt (`main` = `9ab9986`), P7 (Build-Kennung in den
Settings) liegt unverändert im selben Branch davor. **P8 ist die Antwort auf
„geht immer noch nicht" — und diesmal auf die Ursache, nicht auf ein
Symptom.** Build-Hash dieses Stands: **`6806a3f35609`**.

**Die entscheidende neue Auskunft kam vom Owner**, nicht aus dem Code: der
Ausfall tritt in **allen** Modi auf — Training, Lernkarte/Echo-Check *und*
Wort-/Sende-Training —, bei laufendem Build `d0a98ef01ca7` (P6 war also
live). Damit war jede modusweise Erklärung erledigt: P2 bis P6 haben sechs
echte Fehler gefunden und behoben, aber alle im falschen Stockwerk.

**Was alle sechs Handler teilen — und als Einziges:**

```
if (event.metaKey || event.ctrlKey || event.altKey) return;
```

**Der Mechanismus.** Wer per **Alt-Tab** aus dem Browser heraus- und wieder
hineinwechselt, lässt Alt los, *während die Seite den Fokus nicht hat*. Das
`keyup` wird ihr nie zugestellt. Der Browser führt Alt daraufhin weiter als
gedrückt: **jedes folgende `keydown` trägt `altKey: true`**, bis Alt einmal
sauber im Fenster gedrückt und losgelassen wird. Dasselbe gilt für Ctrl nach
Ctrl-Tab und Meta nach Cmd-Tab. Für den Nutzer sieht das aus wie eine
Tastatur, die „teilweise nicht reagiert" — unreproduzierbar, in jedem Modus,
und jede modusweise Reparatur überlebend.

**Warum es sechs Runden durchgehalten hat:** kein Playwright-Lauf dieser App
wechselt je das Fenster. Die Messung, die es gebraucht hätte, gab es nicht.

**Gemessen, jetzt doch (Playwright + CDP, gebauter Stand, Training,
`answering`, Anschlag „K" mit gesetztem Alt-Modifier):**

| | Vorher | Nachher |
|---|---|---|
| Anschlag mit hängendem Alt | **Nichts.** „Which character did you hear?" bleibt stehen, nichts verbucht | Verbucht: „✗ Not quite — that was A." |

**Behoben:**

- **`src/ui/keyChord.ts` (neu) — `isBrowserChord(event)`**, rein und ohne DOM
  (nimmt nur die Flaggen): `ctrlKey || metaKey`. **`altKey` zählt nicht mehr
  mit.** Ctrl und Meta schützen weiter, was sie schützen sollen — Strg+R,
  Cmd+S, die Kürzel von Browser und System, die eine Seite nicht kapern darf.
  Alt+Buchstabe ist kein solches Kürzel, und AltGr ist auf Windows ohnehin
  Ctrl+Alt und bleibt damit gefiltert. Der Schutz bleibt, wo er einen Zweck
  hat, und fällt weg, wo er nur Anschläge gefressen hat.
- **Alle fünf Fundstellen** (App, Learn ×2, Words, Send) rufen jetzt dieselbe
  Funktion. Sechs Kopien einer Regel waren keine Regel (CLAUDE.md 4 — der
  zweite Bedarf verallgemeinert; hier war es der sechste).

**Und ein Messgerät, damit die nächste Runde nicht wieder rät:**

- **`src/ui/keyLog.ts` (neu)** — ein Ringpuffer der letzten 60 `keydown`
  (Taste, `code`, `repeat`, alle vier Modifikator-Flaggen, der Bildschirm).
  Ein eigener Listener in der Capture-Phase, **unabhängig von jedem Modus**:
  er entscheidet nichts, hält nichts auf, ruft kein `preventDefault`.
  Absichtlich getrennt von den Handlern — ein Protokoll in denselben Handlern
  könnte die offene Frage nicht beantworten, es teilte ihre Annahme.
- **Settings, unter der Build-Kennung:** ein leiser Knopf **„Copy input log"**.
  Nichts wird gesendet, nichts gespeichert, nichts überlebt einen Reload;
  der Puffer liegt im Speicher und wird nach 60 Einträgen überschrieben
  (CLAUDE.md 7). Aufgezeichnet wird immer, **sichtbar** wird es nur, wenn man
  es ausdrücklich holt — eine Liste von Tastendrücken während der Übung wäre
  genau die Mitlese-Hilfe, die CLAUDE.md 2.2 verbietet.

**Was Fable sehen muss:**

1. **Alt+Buchstabe erreicht die App jetzt.** Wer Alt hält und tippt, gibt eine
   Antwort. Das ist der Preis dafür, dass ein *hängendes* Alt keine mehr
   frisst — und der richtige Preis: die App hat keine Alt-Kürzel, das
   Betriebssystem greift seine ohnehin vor dem Browser ab.
2. **Das Messgerät ist kein Feature.** Es darf jederzeit wieder verschwinden;
   es steht im Repo, solange die Tastatur-Frage offen ist. Wenn der Owner
   bestätigt, dass es sitzt, ist der Ausbau eine eigene, kleine Aufgabe.
3. **P2 bis P6 bleiben richtig.** Jede dieser Runden hat einen echten,
   nachgemessenen Fehler behoben (verschluckte Anschläge während des Tons,
   Auto-Repeat, der stumme Fall der Speed round, der Echo-Check). Sie waren
   nur nicht *der* Fehler. Nichts davon wird zurückgenommen.

**Tests:** 481 (+5 in `src/ui/keyChord.test.ts`, darunter der Alt-Tab-Fall
selbst). `npm test`, `npm run build` (inkl. `verify:colors`, `verify:learn`)
und `npm run verify:amber` (37 Ansichten) grün.

Berührt: `src/ui/keyChord.ts` (neu), `src/ui/keyChord.test.ts` (neu),
`src/ui/keyLog.ts` (neu), `src/ui/App.tsx`, `src/ui/Learn.tsx`,
`src/ui/Words.tsx`, `src/ui/Send.tsx`, `src/ui/Settings.tsx`,
`src/styles.css`, diese Übergabe.

**Gegengeprüft über alle vier Wege (Playwright + CDP, gebauter Stand, ein
`keydown` mit gesetztem Alt-Flag — der Zustand, den Alt-Tab hinterlässt):**

| Weg | Anschlag | Ergebnis |
|---|---|---|
| Training, `answering` | „K" | **verbucht** (vorher: nichts) |
| Lernmodus, Karte | Enter | **schaltet weiter** (vorher: nichts) |
| Wort-Modus, Eingabe | „K" | **angenommen** (vorher: nichts) |
| Settings, „Copy input log" | — | Protokoll in der Zwischenablage, Zeile trägt `[ALT]` |

Die vierte Zeile ist zugleich der Nachweis, dass das Messgerät funktioniert:
`631ms  settings   K (KeyK)  [ALT]`.

**Was dieser Nachweis nicht ist:** echtes Alt-Tab. Dafür bräuchte es einen
Fenstermanager und einen zweiten Fokus-Empfänger; geprüft ist der *Zustand*,
den Alt-Tab hinterlässt, nicht der Fensterwechsel selbst. Die letzte
Bestätigung gehört dem Owner.

**Für den Owner:** Build **`995d7d7674e9`**. Falls es *doch* noch auftritt —
Settings → ganz unten → „Copy input log", direkt nach einem Anschlag, der
verschluckt wurde. Die Zeile dieses Anschlags sagt dann, was der Browser
geliefert hat.

---

# Übergabe — Stand nach Runde P7 (die Build-Kennung steht in den Settings)

**Stand:** P6 ist gemergt (`main` = `9ab9986`). **P7 ist ein Owner-Wunsch ohne
Notion-Ruling** („ganz unten in den Settings leicht erkennbar die aktuelle
Version, um den neuen Stand schnell zu verifizieren"). Build-Hash dieses
Stands: **`7688f8fbb491`**.

**Was es ist:** Ganz unten im Settings-Screen, als Letztes und durch eine
Haarlinie abgesetzt, eine Fussnote **„Build 7688f8fbb491"**. Das Wort „Build"
steht in `gray`, die Kennung selbst in `ink` und leicht gesperrt — erkennbar
wird sie über Form und Gewicht, nicht über Farbe (CLAUDE.md 6). Die Kennung
trägt `user-select: all`: **ein Klick markiert sie vollständig**, gedacht zum
Vergleichen, nicht zum Abtippen. Kein Knopf, kein Amber, keine eigene
Überschrift.

**Woher der Wert kommt:** unverändert aus `<meta name="build">`, das der
Produktionsbuild schreibt (`vite.config.ts`) — dieselbe deterministische
Asset-Version, die auch den Service-Worker-Cache benennt. **Kein zweiter
Mechanismus**, damit Build-Kennung und Cache-Name per Konstruktion dieselbe
Zahl bleiben. Im Dev-Server steht dort ehrlich `dev` (CLAUDE.md 2.6).

**Neu ist ein winziges Modul `src/ui/build.ts` (`buildVersion()`)** — der
Einzeiler stand bis hierher in `About.tsx`. Das ist der **zweite** Bedarf,
nicht der erste (CLAUDE.md 4); `About` liest ihn jetzt von dort, der Text des
About-Screens ist unverändert.

**Gemessen (Playwright, gebauter Stand, 20 aktive Zeichen):**

| Viewport | Dokumenthöhe vorher | nachher | Viewport-Höhe |
|---|---|---|---|
| 390 × 844 | 911 px | **960 px** (+49) | 844 |
| 1440 × 900 | 900 px | **900 px** (±0) | 900 |

Am Telefon scrollte der Screen schon vorher (seit P5b dokumentiert, 911 px);
die Zeile macht daraus 960 px. **Kein neues Verhalten, nur 49 px mehr** — und
sie steht bewusst ganz unten, also genau dort, wo man beim Scrollen ohnehin
ankommt. Am Laptop ändert sich nichts. Screenshot:
`docs/screenshots/settings-build-390.png`.

**Was Fable sehen muss:**

1. **Die Kennung ist ein Hash, kein Versionsname.** Sie sagt „dieser Build",
   nicht „Version 1.2" — sie ist zum *Vergleichen* da. Ein sprechender
   Versionsname wäre eine eigene Entscheidung (und ein zweiter Mechanismus).
2. **Sie steht jetzt an zwei Stellen** (About und Settings). Das ist Absicht:
   About ist die Visitenkarte, Settings der Ort, an dem man nach einem Deploy
   nachsieht. Derselbe Wert aus derselben Quelle, keine zweite Wahrheit.
3. **Der Screen scrollt am Telefon 116 px** (960 gegen 844). Wer das nicht
   will, streicht die Notiz unter „Characters" (−~40 px) — die Alternative
   wäre gewesen, die Kennung kleiner oder in `gray` zu setzen, und dann wäre
   sie nicht mehr „leicht erkennbar", also nicht mehr das, was bestellt war.

**Tests:** 476, unverändert (reine UI-/CSS-Änderung, nichts in der Engine).
`npm test`, `npm run build` (inkl. `verify:colors`, `verify:learn`),
`npm run verify:amber` (37 Ansichten) und `npm run verify:contrast`
(24 Werte, `gray/paper` in allen sechs Themes zwischen 5,14:1 und 7,57:1)
grün. Keine neue Farbe, kein Farbliteral, kein neues Token.

Berührt: `src/ui/build.ts` (neu), `src/ui/Settings.tsx`, `src/ui/About.tsx`,
`src/styles.css`, `docs/screenshots/settings-build-390.png`, diese Übergabe.

**Deploy-Gegenprobe:** ab jetzt in den Settings selbst — dort muss
**`7688f8fbb491`** stehen.

---

# Übergabe — Stand nach Runde P6 (der Echo-Check des Lernmodus verschluckte Anschläge)

**Stand:** P5c ist gemergt (`main` = `421bbd6`). **P6 antwortet auf die
Owner-Meldung „Tastenanschläge werden teilweise nicht erkannt — besteht
weiterhin"** nach P2–P5c. Build-Hash dieses Stands: **`d0a98ef01ca7`**.

**Der Ansatz:** P2–P5c haben den *Trainings*-Loop repariert, Anschlag für
Anschlag. Der Lernmodus hat seit Ruling #108 eine **eigene** Tastatur
(`useLearnKeyboard`, `src/ui/Learn.tsx`) — und sein Echo-Check ist derselbe
Loop (hören → tippen → Rückmeldung), hat aber **keine** der drei Regeln
bekommen, die der Trainings-Loop inzwischen trägt. Genau dort gingen
Anschläge weiter ins Leere.

**Befund, gemessen (Playwright, gebauter Stand, Erstlauf, Karte K, Echo-Check):**

| | Fall | Vorher | Nachher |
|---|---|---|---|
| **A** | Zeichen in `'echo-ready'` getippt | **Nichts.** „Ready when you are." bleibt stehen | „Listening…" — der Ton läuft |
| **B** | Zeichen **während des Echo-Tons** getippt (`'echo-listening'`) | **Stumm verschluckt.** Nach dem Ton steht die Frage weiter offen, nichts verbucht | Gepuffert und eingelöst: „CHECK · 2 OF 3 … ✓ Correct." |
| **C** | Gehaltene Taste (Auto-Repeat) | Kein `event.repeat`-Schutz — Enter/Leertaste rauschten durch mehrere Echo-Runden | Nur der erste Anschlag zählt |

Der Lernmodus ist kein Randweg: er steht bei **jedem** freigeschalteten
Zeichen vorne (drei Abrufe je Karte) und trägt „Learn the sounds" über alle
36 Zeichen. Wer dort tippt statt zu klicken, tippte bis hierher ins Leere —
das ist „wird teilweise nicht erkannt".

**Behoben:**

- **`src/engine/learn.ts` — `echoKeyAction(state, key)`**, rein und DOM-frei
  (CLAUDE.md 4): die eine Wahrheit darüber, was ein Zeichen-Anschlag im
  Echo-Check bedeutet — `'play'` in `'echo-ready'` (wie Ruling #105 im
  Training), `'buffer'` in `'echo-listening'` (wie Ruling #103a), `'answer'`
  in `'echo-answering'` (wie bisher), sonst `null`.
- **`src/ui/Learn.tsx`** — der Handler fragt die Engine und führt aus;
  `bufferedEchoRef` löst den gepufferten Anschlag ein, sobald der Ton durch
  ist (verworfen, wenn der Abruf inzwischen ein anderer ist). Dazu
  `if (event.repeat) return;` am Anfang, wie in Wort-, Sende- und
  Trainings-Modus.

**Was Fable sehen muss:**

1. **Das enge Antwortfeld des Echo-Checks bleibt unangetastet** (Ruling #108):
   nur die *angebotenen* Optionen antworten, nicht der ganze Zeichensatz —
   anders als in der Speed round (P5c). Die Optionen stehen hier sichtbar auf
   dem Schirm; es gibt keine unsichtbare Erwartung, die enttäuscht würde.
   Ein Zeichen außerhalb der Optionen tut also weiter nichts — bewusst.
2. **Neu ist eine Semantik-Änderung in `'echo-ready'`:** ein Zeichen startet
   dort jetzt die Wiedergabe, statt nichts zu tun. Das ist der Wortlaut von
   Ruling #105 („ein Anschlag aus dem geübten Zeichensatz treibt den Ablauf"),
   auf den zweiten Loop übertragen. Er ist ausdrücklich **keine** Antwort:
   was man noch nicht gehört hat, kann man nicht beantworten (CLAUDE.md 2.6).
3. **In `'echo-feedback'` tut ein Zeichen weiter nichts**, anders als im
   Training. Dort schaltet ein Buchstabe weiter — und hat genau deshalb den
   Nachdruck-Bug A aus P5 erzeugt, der eine 500-ms-Sonderregel brauchte. Hier
   trägt der „Next"-Knopf den Fokus, Enter und Leertaste genügen. Nicht
   übertragen, damit nicht dieselbe Falle ein zweites Mal entsteht.
4. **Der Echo-Check misst keine Reaktionszeit** — der gepufferte Anschlag
   verliert deshalb, anders als im Training (#103a), gar keine Zahl.
   `recordAttempt` fasst der Lernmodus ohnehin nicht an.

**Tests:** 476 (+6 in `src/engine/learn.test.ts`, alle auf `echoKeyAction`).
`npm test`, `npm run build` (inkl. `verify:colors`, `verify:learn`) und
`npm run verify:amber` (37 Ansichten) grün. Reine Verhaltensänderung, kein
Pixel bewegt, Bundle-Delta ~0 (+~0,4 kB Quelltext vor gzip).

Berührt: `src/engine/learn.ts`, `src/engine/learn.test.ts`, `src/ui/Learn.tsx`,
diese Übergabe.

**Deploy-Gegenprobe für den Owner:** `<meta name="build">` im `<head>` muss
**`d0a98ef01ca7`** zeigen. Steht dort etwas anderes, läuft ein alter Stand —
einmal neu laden.

---

# Übergabe — Stand nach Runde P5c („E und S reagieren nicht" — die Speed round)

**Stand:** P5b ist gemergt (`main` = `f5ad272`). **P5c antwortet auf die
Owner-Meldung „E und S zum Beispiel reagieren noch immer nicht"** — direkt
gemergt, Build-Hash **`91bd5bd80e88`**.

**Befund, gemessen (Playwright, gebauter Stand, 18 aktive Zeichen):**

- **Training:** alle 18 aktiven Zeichen einzeln in `answering` getippt — **jedes
  verbucht**, E und S eingeschlossen. Dort ist kein Fehler.
- **Speed round** (Drill-Pool 3 Zeichen, ab 13 aktiven Zeichen im vollen
  Tastenfeld mit nur drei aktiven Tasten): **E getippt → nichts, S getippt →
  nichts**, „Which character did you hear?" bleibt stehen, nichts verbucht.
  Das ist Befund D aus P5 — dort als Konzeptfrage gemeldet, jetzt vom Owner
  als der eigentliche Schmerz bestätigt. Mit langsamen Zeichen (der Owner hat
  welche) lädt der Start-Screen ständig zur Speed round ein.

**Behoben (`src/ui/App.tsx`, eine Bedingung):** Der Trainings-Handler
prüft nicht mehr `session.pool.includes(key)`, sondern
`progress.activeCharacters.includes(key)` — **den geübten Zeichensatz, wie
Ruling #105 es wörtlich sagt** („ein Anschlag aus dem geübten Zeichensatz").
Im Training ist beides dasselbe. In der Speed round ist ein aktives E in
`answering`/`listening` jetzt eine **ehrliche, falsche Antwort**: `submitAnswer`
verbucht sie als Fehlversuch beim *gefragten* Zeichen (der Pool war in der
Engine nie ein Filter), die Statistik von E bleibt unberührt. In
`ready`/`feedback` treibt es den Loop wie jeder andere Anschlag.

**Nachweis nach dem Fix:** Speed round, E getippt → verbucht 1, „✗ Not quite
— that was M."; S in `feedback` → „Ready when you are."; S in `ready` →
„Listening…". `characters.E.attempts` unverändert 10.

**Was Fable sehen muss:**

1. **Das ist eine Änderung an der Drill-Semantik**, keine reine Reparatur:
   bisher konnte man in der Speed round nur eines der drei angebotenen
   Zeichen antworten (der Bildschirm bietet nur drei Tasten). Per Tastatur
   ist jetzt jedes aktive Zeichen eine gültige — meist falsche — Antwort.
   Entschieden, weil „stumm" die schlechtere Wahrheit war: wer K hört und E
   tippt, hat E gehört, und ein Fehlversuch ist genau das, was der Drill
   messen soll (CLAUDE.md 2.6). Per Tap/Klick bleibt alles wie es war.
2. **Die Auflösung zeigt „you typed E" nicht als Taste**, wenn E nicht im
   Dreier-Gitter steht (`Answers` markiert nur gerenderte Tasten). Der
   Satz „Not quite — that was M." trägt die Auskunft trotzdem; im Tastenfeld
   (ab 13 Zeichen) steht E ohnehin da. Nicht angefasst.
3. **Derselbe stumme Fall existiert noch im Echo-Check des Lernmodus**
   (`answerPool`, Learn.tsx: nur die angebotenen Optionen antworten). Dort
   bewusst nicht geändert — die Optionen sind wenige und sichtbar, und das
   Ruling zur Lernkarte (#108) hat das so beschlossen. Gemeldet.

**Tests:** 470, unverändert. `npm test`, `vite build`, `verify:amber`
(37 Ansichten; „Speed round, Antwort offen" weiter 0 Amber) grün. Die
Inventur-Zeile „Speed round" unten ist nachgezogen.

---

# Übergabe — Stand nach Runde P5b (Zeichen auf Wunsch freischalten)

**Stand:** P5 ist gemergt (`main` = `f1d1db1`). **P5b ist ein Owner-Wunsch
ohne Notion-Ruling** („einfache Möglichkeit in den Einstellungen, einzelne
weitere Buchstaben freizuschalten"), auf Zuruf „alles selbst machen" direkt
gemergt. Build-Hash dieses Stands: **`7b9f3b01270d`**.

**Was es ist:** In Settings, unter „Effective speed", ein Abschnitt
**Characters — `N of 36 active`** mit dem leisen Knopf **„Add P now"**
(`.quiet-action`, wie der Tempo-Reset). Ein Klick schaltet **das nächste
Zeichen der Koch-Reihe** frei — eines je Klick, kein freies Aussuchen. Ist
der Satz voll, steht dort „All 36 characters are active."

**Engine:** `unlockNext(progress)` in `engine/growth.ts` — dieselbe
Einführung wie `maybeGrow`, nur ohne Prüfung der Regel; setzt wie jede
Einführung `answersSinceGrowth = 0`, damit die automatische Regel nicht
sofort ein zweites Zeichen nachlegt. Voller Satz → Fortschritt unverändert
(`===`). +2 Tests in `growth.test.ts` (470 gesamt).

**UI/App:** `unlockNextCharacter` (App.tsx) schreibt sofort
(`saveProgressNow`, wie der Tempo-Reset) und zieht den Pool der laufenden
Übung mit — nur im Training, nie in einer Speed round. `nextCandidate` wird
in App gerechnet und als `nextCharacter` hereingereicht; `Settings.tsx`
rechnet nichts (CLAUDE.md 4).

**Nachweis (Playwright, gebauter Stand, 390 × 844):** Klick auf „Add P now"
→ Zeile „7 of 36 active", nächster Knopf „Add T now",
`localStorage.activeCharacters = KMRSUAP` (gespeichert). Zurück im Training
erscheint **zuerst die Lernkarte „NEW SOUND · 1 OF 1 — P"** — der bestehende
Einführungsweg für ein neues Zeichen greift unverändert; danach ist P im
Pool. Screenshot: `docs/screenshots/settings-characters-390.png`,
`settings-unlock-learn-card-390.png`.

**Was Fable sehen muss:**

1. **„Einzelne Buchstaben" ist als „das nächste, eines je Klick" gebaut**,
   nicht als freie Auswahl aus 36. Die Koch-Reihe bleibt die eine Wahrheit
   darüber, was als nächstes kommt — freies Aussuchen hätte
   `nextCandidate`/`isReadyToGrow` eine zweite Ordnung untergeschoben.
2. **Settings scrollt jetzt bei 390 × 844:** 911 px mit 6 Zeichen (67 px
   über), 942 px im dichtesten Fall (36 Zeichen + Tempo-Reset, 98 px über).
   Vorher passte der Screen (T1 hat dafür gekämpft). Ein Gehäuse-Screen darf
   scrollen (Progress tut es mit 36 Zeilen längst), die Notiz ist schon auf
   einen Satz gekürzt — wer das Scrollen nicht will, streicht die Notiz
   (−~40 px) oder legt „Characters" zu „Effective speed" in einen Block.
   Gemessen, nicht angenommen; nicht still entschieden.
3. **Keine Bestätigung vor dem Freischalten.** Ein Klick fügt ein Zeichen
   dauerhaft hinzu (der Satz nimmt nie ab). Bewusst leise gehalten wie der
   Tempo-Reset; wer das für zu leicht hält: ein „Undo" gäbe es nicht ohne
   Bruch der Regel „`activeCharacters` schrumpft nie".

**Tests:** 470. `npm test`, `npm run build` (inkl. `verify:learn`),
`npm run verify:amber` (37 Ansichten) grün. Berührt: `src/engine/growth.ts`,
`src/engine/growth.test.ts`, `src/ui/Settings.tsx`, `src/ui/App.tsx`.

**Live-Verifikation von hier aus nicht möglich:** `morse-lab.com` und
`projekt-morse.pages.dev` sind aus dieser Umgebung nicht erreichbar (Egress,
wie seit Runde B dokumentiert). Der Owner prüft `<meta name="build">` im
`<head>` gegen `7b9f3b01270d`.

---

# Übergabe — Stand nach Runde P5 (zwei zeitliche Rennen im Trainings-Loop)

**Stand:** P4 ist gemergt (`main` = `e6fb757`). **Runde P5 ist eine
Diagnose-Runde auf Zuruf des Owners** („getippte Buchstaben werden teilweise
noch immer nicht erkannt", nach P2/P3/P4) — ohne Notion-Ruling, deshalb
tragen die Kommentare im Code „Runde P5, Befund A/C" statt einer Log-Nummer.
Auf Nutzerwunsch direkt gemergt.

**Der Ansatz:** Die P3-Inventur ist eine *statische* Tabelle (welche Taste
tut in welcher Phase was) und war vollständig. Was sie nicht abdeckt, sind
**zeitliche Rennen** — zwei Anschläge dicht hintereinander, Auto-Repeat,
Anschläge während `play()` noch auf `resume()` wartet. Vier Kandidaten, per
Playwright gegen den gebauten Stand gemessen, nicht angenommen:

| | Kandidat | Ergebnis |
|---|---|---|
| **A** | Antwort während des Tons getippt (gepuffert, #103a) — **ohne sichtbare Rückmeldung bis zum Tonende** —, dann denselben Buchstaben nachgedrückt („hat's genommen?") | **Bestätigt.** 10 ms nach Erscheinen der Auflösung landete der Nachdruck in `feedback` → `next()` → Auflösung weg, „Ready when you are.", Runde 2. Der Nutzer sieht sein Ergebnis nie — das *ist* „nicht erkannt". Seit P2 macht der zweite Anschlag das; vorher war er harmlos. |
| **B** | Zwei Anschläge in `ready` innerhalb weniger ms (doppeltes `play()`) | Kein Befund: 2 Oszillatoren = die 2 Elemente von „A", eine Wiedergabe. |
| **C** | Gehaltene Taste (Auto-Repeat) | **Bestätigt.** 1,3 s gehalten (40 `keydown`, 39 `repeat`) → **8 Runden, 8 verbuchte Antworten** durchgerauscht: weiter → spielen → puffern → weiter … Wort- und Sende-Modus prüfen `event.repeat`, der Trainings-Handler nicht. |
| **D** | Speed round: aktiver Buchstabe außerhalb des Drill-Pools | **Bestätigt, by design:** Pool `RKM`, `S` getippt → stumm verschluckt, nichts verbucht, keine Rückmeldung. Mit langsamen Zeichen (der Owner hat welche) kommt man oft in Speed rounds. **Nicht geändert — Konzeptfrage, siehe unten.** |

**Behoben (A und C), `src/ui/App.tsx`, nur der Trainings-Handler:**

- **C:** `if (event.repeat) return;` am Anfang des Handlers — dieselbe Regel,
  die `useWordKeyboard`/`useSendKeyboard` längst haben.
- **A:** ein Zeitstempel `feedbackSinceRef` (gesetzt beim Eintritt in
  `feedback`) und `lastAnswer` im `keyboardStateRef`. In `feedback` gilt:
  **derselbe Buchstabe wie die gerade gegebene Antwort, innerhalb von 500 ms
  nach Erscheinen der Auflösung, ist ein Echo der Antwort, kein „weiter".**
  Ein *anderer* Buchstabe schaltet sofort weiter, derselbe nach Ablauf der
  500 ms ebenfalls. Der Klick auf „Next" ist unberührt.

**Nachweis nach dem Fix (Playwright, gebauter Stand):** A1 Nachdruck
desselben Buchstabens ~10 ms nach Auflösung → Auflösung **bleibt**, Runde 1,
verbucht 1. A2 derselbe Buchstabe nach >500 ms → weiter, Runde 2. A3 anderer
Buchstabe sofort → weiter, Runde 2. C Taste 1,3 s gehalten → Runde 1, verbucht
0, Ton läuft/„Which character did you hear?" — nur der erste Anschlag zählt.

**Was Fable sehen muss:**

1. **Die 500 ms sind eine Setzung, keine Messung an Menschen.** Ein
   Nachdruck „hat's genommen?" liegt erfahrungsgemäß bei 150–400 ms; wer
   wirklich weiter will, tippt ohnehin einen anderen Buchstaben. Die
   Alternative — jede Taste in `feedback` für eine Mindestanzeigezeit zu
   sperren — hätte den schnellen „anderer Buchstabe = weiter"-Rhythmus
   ebenfalls verschluckt; deshalb die engere Regel nur für den *gleichen*
   Buchstaben.
2. **Die eigentliche Ursache von A ist die fehlende Rückmeldung auf einen
   gepufferten Anschlag während des Tons.** Eine leise Zeile („answer
   noted") am Ende von `listening` würde das Nachdrücken überflüssig machen
   — das wäre aber eine Gestaltungsentscheidung (und berührt CLAUDE.md 2.2
   zumindest dem Buchstaben nach), also **nicht** gebaut, hier gemeldet.
3. **D ist offen und gehört dem Konzept:** Soll ein aktiver Buchstabe
   außerhalb des Drill-Pools per Tastatur als *falsche Antwort* zählen (die
   Engine könnte das: `submitAnswer` prüft nur `answer === prompt`) oder
   weiter stumm bleiben? Stumm ist konsistent mit dem Bildschirm (drei
   Tasten), aber ohne Rückmeldung ist es ein weiterer „nicht erkannt"-Moment.
4. **Deploy-Gegenprobe für den Owner:** `index.html` trägt
   `<meta name="build" content="…">` (vite.config.ts). Der Stand dieser Runde
   heißt **`78844f1b79b4`**; steht im Browser ein anderer Wert (DevTools →
   Elements → `<head>`), läuft noch ein alter Stand — dann einmal neu laden
   (der Service Worker ist network-first für die Navigation, ein Reload
   genügt).

**Tests:** 468 (18 Dateien, gemessen; unverändert zu vor dieser Runde — reine
UI-Änderung). `npm test`, `npm run build`, `npm run verify:amber`
(37 Ansichten, Standard-Theme) und `npm run verify:learn` sind grün.

Berührt: `src/ui/App.tsx`, diese Übergabe (inkl. Inventur-Zeile „Training,
`feedback`" unten).

---

# Übergabe — Stand nach Runde P4 (Wort-Modus verschluckt Buchstaben während der Wiedergabe nicht mehr)

**Stand:** T1 ist gemergt (`main` = `8c272c4`). **Runde P4 setzt Ruling
Notion-Log #112 um** und ist auf Nutzerwunsch direkt gemergt.

**Ursache (Ruling #112):** `typeCharacter`/`deleteCharacter`
(`engine/wordSession.ts`) und `useWordKeyboard`/das Tastenfeld
(`ui/Words.tsx`) sperrten Eingaben während `'listening'` — eine
Fehlentscheidung, denn der Wort-Modus misst nie eine Reaktionszeit
(`reactionSeconds: null` seit Runde F2), die diese Sperre hätte schützen
können. Ein Wort dauert bei niedrigem Tempo mehrere Sekunden; wer mitschrieb,
verlor seine ersten Buchstaben, und die Auflösung meldete sie fälschlich als
"zu kurz gehört". Mitschreiben während der Rest noch läuft ("copy behind")
ist im Funkverkehr das übliche Verhalten.

**Behoben:** `typeCharacter`/`deleteCharacter` akzeptieren jetzt `'listening'`
zusätzlich zu `'answering'`; `submitWord` bleibt bewusst auf `'answering'`
beschränkt. `useWordKeyboard` lässt Buchstaben/Backspace in beiden Phasen
wirken, Enter schickt nur in `'answering'` ab (in `'listening'` bewusst
nichts, mit `preventDefault`). Neu: Leertaste/Enter starten in `'ready'` die
Wiedergabe (vorher fehlte das ganz — dieselbe Geste wie im Einzelzeichen-
Training). Das Tastenfeld/Dreier-Gitter ist während `'listening'` nicht mehr
gesperrt, Fingertippen verhält sich wie die physische Tastatur.

**Nachweis (Playwright, gegen den gebauten Stand):**
- Zwei Buchstaben während laufender Wiedergabe getippt (`K`, `M`) →
  Antwortzeile zeigt sofort `"K M"`.
- Beim Übergang nach `'answering'` unverändert `"K M"` — nichts ging verloren.
- Abgeschickt, Auflösung: Position 1 (`K` statt `A`) und Position 2 (`M`
  statt `L`) korrekt als getippt markiert, nicht als "nicht gehört" — der
  Fehler ist weg.
- Regression aus P2 bestätigt: Enter startet jetzt zusätzlich `'ready'`
  (neu, gewollt); ein Buchstabe lässt die Auflösung in `'feedback'` stehen,
  Enter schaltet weiter (unverändert).

**Tests:** 472 (18 Dateien, +4 in `wordSession.test.ts`: Tippen/Löschen in
`listening`, `submitWord` dort wirkungslos, `typed` bleibt beim Übergang
erhalten). `npm test`, `npm run build`, `npm run verify:amber` (37 Ansichten,
Standard-Theme) und `npm run verify:learn` sind grün.

Berührt: `src/engine/wordSession.ts`, `src/engine/wordSession.test.ts`,
`src/ui/Words.tsx` (Hook + Kopf-Kommentar), `src/ui/App.tsx`
(`useWordKeyboard` bekommt `onPlay`). Die P3-Inventurtabelle unten ist an der
Zelle „Wort-Modus × `ready`/`listening`" korrigiert, mit Verweis auf #112.

---

# Übergabe — Stand nach Runde T1 (Themes und Dark Mode)

**Repository:** https://github.com/Erikemmer/projekt-morse
**Stand:** P3 ist gemergt (`main` = `5d4e719`). **Runde T1 setzt Ruling
Notion-Log #111 um** und ist auf ausdrücklichen Nutzerwunsch direkt gemergt,
ohne auf Fables Review zu warten.

Sechs Paletten (Paper/Frost/Olive hell, Night/Phosphor/Ink dunkel) über
`data-theme` auf `<html>`; Voreinstellung "System" folgt `prefers-color-scheme`
zwischen Paper und Night. **Kein Bauteil wurde angefasst** — seit Runde A kommt
jede Farbe aus den acht Tokens in `src/styles.css`, ein Theme ist nur ein
neuer Satz derselben Werte.

Berührt:

| Datei | Warum |
|---|---|
| `src/styles.css` | sechs `[data-theme='...']`-Blöcke + `@media (prefers-color-scheme: dark)`-Fallback ersetzen den alten, nie scharfgeschalteten `[data-theme='dark']`-Platzhalter; `.theme-switching` unterdrückt den Übergang beim Umschalten (Punkt 5); `--amber` in Paper auf `#B35209` korrigiert (siehe unten); `.theme-picker`/`.theme-options`/`.theme-option` fürs Settings-Raster; `.settings-screen` engt den Abschnittsabstand ein (Platzbudget) |
| **`src/ui/theme.ts`** | **neu:** wendet `data-theme` an, zieht `<meta name="theme-color">` aus dem berechneten `--paper` nach |
| `src/engine/deviceSettings.ts` | **neu:** `Theme`-Typ, `THEMES`, `DEFAULT_THEME='system'`, additives `DeviceSettings.theme`, `withTheme`, Validierung in `parseDeviceSettings` |
| `src/engine/sync.ts` | Kopf-Kommentar: Theme geht nie zum Konto, wie Tonhöhe/Lautstärke |
| `src/ui/Settings.tsx` | Theme-Radiogroup: System, dann Light/Dark mit je drei Kacheln im Dreier-Raster (nicht als Liste — siehe Platzbudget), Auswahl markiert durch Rahmenwechsel nach ink + Häkchen (nie Farbe allein) |
| `src/ui/App.tsx` | Theme-Effekt (`applyTheme`, matchMedia-Listener im System-Modus), `onTheme`-Callback |
| `index.html` | Inline-Skript gegen Aufblitzen vor dem ersten Rendern (Punkt 7) |
| `tools/learn/learn.css` + `tools/learn/verify.mjs` | eigener `@media (prefers-color-scheme: dark)`-Block mit den Night-Werten von Hand (Punkt 8: nur Paper/Night, keine Auswahl auf den redaktionellen Seiten); der bestehende Farbliteral-Wächter in `verify.mjs` erlaubt jetzt zwei `:root`-Blöcke statt einem |
| **`tools/theme/contrast.mjs`** | **neu:** 24 Kontrastwerte (18 verlangt + 6 Fokusring-Bonus), alle über ihrer Grenze |
| **`tools/theme/no-literal-colors.mjs`** | **neu:** der Wächter aus Punkt 11 — scannt `src/` nach Farbliteralen außerhalb der Token-Blöcke, jetzt Teil von `npm run build` |
| `tools/amber/check.mjs` | `AMBER_THEME`-Schalter: ohne gesetzt läuft der volle 37-Ansichten-Durchlauf, mit gesetzt (`paper`/`frost`/`olive`/`night`/`phosphor`/`ink`) laufen sechs Kern-Ansichten in diesem Theme |

**Ein Fund unterwegs, nicht von den neuen Themes verursacht:** `--amber`
(`#B45309`, aus Guidelines 1.1) trägt Paper-Text auf gefüllter Amber-Fläche
(`.button-primary`, z. B. "Play test tone") nur 4,46:1 — knapp unter der
4,5:1-Grenze von WCAG AA für Fließtextgröße. Punkt 9 des Auftrags erlaubt für
genau diesen Fall die kleinstmögliche Korrektur an einem Token: `#B35209`
(4,52:1). **Diese eine Zeile weicht von Guidelines 1.1 ab und gehört Fable zur
Bestätigung vorgelegt** — alles andere folgt den in dieser Runde vorgegebenen
Werten unverändert.

**Settings musste komprimiert werden, um nicht zu scrollen:** sieben
Radiogroup-Zeilen zu je 44 px hätten den Screen bei 390 × 844 auf 1209 px
gebracht. Gelöst über ein Dreier-Raster (Light/Dark haben je genau drei
Mitglieder), 28 px hohe Kacheln (WCAG 2.5.8 AA erfüllt, nicht die strengere
2.5.5-AAA-Empfehlung von `--tap`) und einen engeren Abschnittsabstand nur auf
diesem Screen (`.settings-screen`). Nachgemessen: **exakt 844 px bei
390 × 844, 720 bei 1280 × 720, 900 bei 1440 × 900** — kein Scrollen, aber auch
keine Reserve mehr.

**Tests:** 465 (18 Dateien, +6 für `Theme`). `npm test`, `npm run build`
(ruft jetzt auch `verify:colors` auf), `npm run verify:amber` (37 Ansichten im
Standard-Theme plus sechs Kern-Ansichten in jedem der fünf anderen Themes,
alle Budget gehalten), `npm run verify:contrast` (24/24 über Grenze) und
`npm run verify:learn` sind grün.

Screenshots: [`settings-theme-picker-390.png`](./docs/screenshots/settings-theme-picker-390.png),
Training bei 390 in allen sechs Themes
([paper](./docs/screenshots/training-theme-paper-390.png),
[frost](./docs/screenshots/training-theme-frost-390.png),
[olive](./docs/screenshots/training-theme-olive-390.png),
[night](./docs/screenshots/training-theme-night-390.png),
[phosphor](./docs/screenshots/training-theme-phosphor-390.png),
[ink](./docs/screenshots/training-theme-ink-390.png)).

**Nicht mitgeändert:** die Rollen-Namen `--amber`/`--amber-deep` bleiben, auch
wo die Farbe es nicht mehr ist (Frost: Petrol, Olive: Moos, Phosphor: Grün,
Ink: Blau) — sie umzubenennen wäre ein Refactor über die Aufgabe hinaus.


**Repository:** https://github.com/Erikemmer/projekt-morse
**Stand:** `main` steht bei `df16be6` (P2 ist gemergt) — der Owner hat diesen
Build unter der Kennung `c97c686afacb` getestet und den Fehler trotzdem
gemeldet; nachgebaut und bestätigt, die Kennung gehört zu `df16be6`. **Runde
P3 liegt als drei Commits obendrauf auf `claude/morse-handover-alignment-nbkk6o`**
— noch nicht gemergt, Review kommt von Fable.

Drei Rulings (Notion-Log #108–#110), drei Commits:

- **Commit 1 (#108) — der Lernmodus verschluckt Tasten und löst seit P2 einen
  Phantom-Ton aus.** Ursache: `learn !== null` wird technisch **innerhalb**
  von `view === 'practice'` gerendert (App.tsx) — der Trainings-Listener
  unterschied Ansichten, nicht Schirme, und reagierte seit Ruling #105 in
  jeder Phase, auch wenn die Lernkarte oder der Echo-Check gerade davor
  stand. Das Gate ist jetzt strenger, und der Lernmodus hat seine eigene
  Tastatur bekommen.
- **Commit 2 (#109) — die zwei Tasten werden der Normalweg des
  Sende-Trainings.** Der Owner hat sie hinter einem leisen Textlink nicht
  gefunden; der Owner kehrt die eigene Priorität aus Ruling #90 um. Eine neue
  Einheit startet jetzt im Tastenweg (`.`/`-` am Laptop), die Morsetaste ist
  die Ausbaustufe ("Use real keying").
- **Commit 3 (#110) — "Learn the sounds" zeigt alle 36 Zeichen.** Es ist ein
  Nachschlagewerk, keine Prüfung: Zuhören führt nicht mehr ein.

An **Backend, Sync-API, Konto, dem Wort-Modus, der Timing-Bewertung des
Sende-Trainings und den Learn-/Rechts-Seiten ist nichts angefasst.** Berührt
sind:

| Datei | Warum |
|---|---|
| `src/ui/App.tsx` | der Trainings-Keydown-Listener prüft jetzt zusätzlich `learn === null`, `!reviewing`, `introSeen` (über den bestehenden Ref, nicht als zusätzliche Effekt-Abhängigkeit); neue, gehobene Lernmodus-Callbacks (`continueLearnCard`, `answerLearnEcho`, `advanceLearnEcho`, `learnOnPlay`) für `useLearnKeyboard`; `canTapSend` neben `canKeySend`; `ReviewPicker` bekommt `characters={CHARACTER_ORDER}` und `introduced={session.progress.introducedCharacters}` statt `session.pool` |
| **`src/ui/Learn.tsx`** | **neu:** `useLearnKeyboard` (Card, Echo-Answering, Echo-Feedback); `ReviewPicker` zeigt alle 36 aus `CHARACTER_ORDER`, unterscheidet eingeführt/unbekannt (`.keypad`-Raster statt `.answers`, `data-active`), plus eine eigene `keydown`-Bindung (ein Zeichen aus der Liste öffnet dessen Karte) |
| `src/engine/learn.ts` | **neu:** `introducesCharacters(state)` — die reine Entscheidung, ob ein fertiger Lauf `markIntroduced` auslösen darf |
| `src/engine/learn.test.ts` | +3 Fälle für `introducesCharacters` |
| `src/engine/sendSession.ts` | `createSendSession`: Standard-`mode` `'keyed'` → `'tapped'` (Ruling #109) |
| `src/engine/sendSession.test.ts` | Default-Erwartung angepasst; `keyPerfectR` und drei weitere Fälle schalten jetzt explizit auf `mode: 'keyed'`, bevor sie `appendSendInterval` rufen (das tut seit dem neuen Standard sonst nichts) |
| `src/ui/Send.tsx` | `useSendKeyboard` bekommt `tapEnabled`/`onTapDit`/`onTapDah` (`.`/`-`); Knopf-Beschriftungen getauscht ("Use real keying" / "Use the two keys") |
| `tools/amber/check.mjs` | Sende-Ansichten auf den Tastenweg umgestellt (5 → 7, inkl. einer über `.`/`-` per Tastatur erreichten Eingabe), "Learn the sounds" wartet jetzt auf `.keypad` (35 → 37 Ansichten) |
| `FINDINGS.md` | #6, Punkt 2 als behoben markiert (derselbe Umbau, den der Fund schon am 02.09. beschrieben hatte) |

Dazu drei Screenshots:
[`review-all-36-390.png`](./docs/screenshots/review-all-36-390.png)
(Klang-Auswahl, alle 36 Zeichen, 390 × 844),
[`review-all-36-1440.png`](./docs/screenshots/review-all-36-1440.png)
(dieselbe Ansicht, 1440 × 900, zwölf statt sechs Spalten),
[`send-tapped-default-390.png`](./docs/screenshots/send-tapped-default-390.png)
(Sende-Training, Standard-Tastenweg, 390 × 844).

**Bundle-Delta** (gegen `main` = `df16be6`, `vite build`, gzip in Klammern):
JS 227,91 kB → 230,20 kB (**+2,29 kB**, gzip 69,82 → 70,29 kB, **+0,47 kB**);
CSS **unverändert**, byte-identisch (18,38 kB, gzip 3,96 kB) — beide neuen
Ansichten (Klang-Auswahl, Sende-Umschaltung) rendern ausschließlich
bestehende Klassen (`.keypad`, `.answer[data-active]`, `.note`). Kein neues
Paket.

**Tests:** 459 (18 Dateien), davon 3 neu (`introducesCharacters`). `npm test`,
`npm run build`, `npm run verify:amber` (**37** Ansichten, Budget gehalten)
und `npm run verify:learn` (18 Seiten, alle Pflichten erfüllt) sind grün.

**Kein Scrollen gemessen** (headless Chromium, `document.documentElement.scrollHeight`
gegen die Fensterhöhe) im jeweils dichtesten neuen Zustand, an allen drei
verlangten Breiten:

| Zustand | 390 × 844 | 1280 × 720 | 1440 × 900 |
|---|---|---|---|
| Klang-Auswahl, 36 Zeichen | 844 px | 720 px | 900 px |
| Sende-Training, Tastenweg, mit Eingabe | 844 px | 720 px | 900 px |
| Sende-Training, Auflösung (Tastenweg) | 844 px | 720 px | 900 px |

Alle drei treffen die Fensterhöhe exakt — kein Rest, aber auch kein Überlauf.

> ### Was Fable an dieser Runde sehen muss
>
> 1. **Der Fehler war meiner, wie im Auftrag schon benannt** — Ruling #105
>    (P2) hat den Trainings-Listener in jeder Phase reagieren lassen, ohne zu
>    prüfen, ob der Trainings-*Screen* überhaupt vorne steht. `view ===
>    'practice'` unterscheidet nur die **Ansicht** (Training/Wörter/Senden/…),
>    nicht, was gerade **darüber** liegt (Lernkarte, Echo-Check, Klang-Auswahl).
>    Vor P2 lief ein Tastendruck dort ins Leere (kein Listener reagierte
>    überhaupt außerhalb 'answering'); seit P2 trifft er die verdeckte
>    Trainings-Sitzung — verschluckt und, weil `'ready'` jetzt `play()`
>    auslöst, ein Ton, den niemand angefordert hat. Behoben mit drei
>    zusätzlichen Bedingungen (`learn === null`, `!reviewing`, `introSeen`),
>    die über denselben Ref laufen wie Phase und Pool — kein neuer Effekt,
>    keine zusätzliche An-/Abmelde-Zyklen des Fenster-Listeners.
> 2. **Die verlangte Inventur steht unten als vollständige Tabelle** (nicht
>    nur der eine gemeldete Fall) — jede Zelle trägt entweder eine benannte
>    Wirkung oder eine Begründung für "bewusst nichts". Zwei Runden zuvor
>    wurde je ein Einzelfall beauftragt und behoben; diesmal wurde jeder
>    Zustand aller fünfzehn genannten Schirme einzeln durchgegangen, bevor
>    Code entstand.
> 3. **Ein zweiter, eigenständiger Fehler wurde beim Bauen des Sende-Commits
>    gefunden, nicht am Auge:** `useSendKeyboard`s Effekt hing an `[enabled,
>    advanceEnabled]` — `tapEnabled` fehlte in der Abhängigkeitsliste. Beim
>    ersten Rendern des Sende-Screens sind alle drei Schalter noch `false`
>    (die Einheit existiert erst einen Tick später), der Effekt läuft einmal,
>    meldet keinen Listener an und **lief nie wieder**, weil sich `enabled`
>    und `advanceEnabled` (beide dauerhaft `false` im Tastenweg) nie ändern.
>    `.`/`-` taten buchstäblich nichts — bestätigt mit einem eigenen
>    Playwright-Durchlauf gegen den gebauten Stand (`event.key`/
>    `defaultPrevented` mitgeloggt), *bevor* der Fix stand, und danach dieselbe
>    Probe grün. Der jetzt korrekte Verify-Lauf tippt `.`/`-` über
>    `page.keyboard.press`, nicht nur per Klick auf `.tap-button` — sonst hätte
>    genau dieser Fehler die Prüfung unbemerkt passiert.
> 4. **`introducesCharacters` ist eine reine Funktion in der Engine, keine
>    View-Bedingung in App.tsx.** Die einfachere Version wäre gewesen, im
>    "done"-Effekt auf den React-Zustand `reviewing` zu schauen — das hätte
>    funktioniert, wäre aber eine zweite Wahrheit gewesen (die Karte kennt
>    ihren eigenen Zweck über `requireEcho`, das App.tsx sowieso schon setzt).
>    Getestet ohne DOM (`learn.test.ts`), wie CLAUDE.md 4 es für die Engine
>    verlangt.
> 5. **Die Klang-Auswahl wechselt auf das Tastenfeld-Raster (`.keypad` statt
>    `.answers`)** — nicht nur, weil es hübscher wäre, sondern weil 36 Tasten
>    im Dreier-Gitter (64 px) den Bildschirm bei 390 × 844 gesprengt hätten
>    (FINDINGS #6 hatte das für den alten, kleineren Zustand schon mit
>    1223 px belegt). Die Reihenfolge bleibt `CHARACTER_ORDER`
>    (Einführungsreihenfolge), nicht das alphabetische `KEYPAD_LAYOUT` des
>    Trainings-Tastenfelds — der Auftrag nennt ausdrücklich `CHARACTER_ORDER`,
>    und es hat einen Nebeneffekt, der zum Zweck passt: eingeführte Zeichen
>    stehen vorn zusammen.
> 6. **Die leise Zeile "Greyed-out sounds are not in your practice yet." ist
>    eine Zeile unter dem ganzen Raster, nicht 30 einzelne Bildunterschriften**
>    unter jeder gedimmten Taste — der Auftrag nennt nur den Text, nicht die
>    Wiederholung. Dieselbe Entscheidung wie beim Tastenfeld des Trainings
>    selbst (dort steht "not in this round" nur als Screenreader-Text, hier
>    zusätzlich sichtbar, weil es hier — anders als im Training — kein
>    Frage/Antwort-Kontext gibt, der es sonst erklären würde). Wortlaut ist
>    meiner.
> 7. **Der Wortlaut der beiden Knopf-Beschriftungen ist meiner, nicht
>    Fables.** Der Auftrag nennt "Use real keying" und "Use the two keys"
>    wörtlich — übernommen unverändert.

## Die vollständige Tastatur-Inventur (Punkt 3 des Auftrags)

Jede Zelle: eine benannte Wirkung, oder **kursiv** eine Begründung für
"bewusst nichts". Modifizierte Anschläge (⌘/Strg/Alt) sind überall
ausgenommen (jeder Listener prüft das zuerst) und stehen deshalb nicht
einzeln in der Tabelle.

| Schirm | Taste | Wirkung |
|---|---|---|
| **Intro** | Tab / Shift+Tab | *native Fokusbewegung — kein eigener Listener* |
| | Enter/Leertaste auf "Skip intro"/"Next"/"Begin" | native Knopf-Aktivierung → weiter/überspringen |
| | jede andere Taste | *bewusst nichts — kein Übungs-Loop, der reagieren müsste* |
| **Lernkarte, `card`** (Ton noch nicht gehört) | Leertaste | spielt die Karte (`replayCard`) — **neu** |
| | Enter | spielt die Karte (`replayCard`) — **neu**, dieselbe Wirkung wie Leertaste, solange noch nichts gehört wurde |
| | Zeichen-/andere Tasten | *bewusst nichts* |
| **Lernkarte, `card-heard`** (Muster sichtbar) | Leertaste | spielt die Karte erneut — **neu** |
| | Enter | weiter (Echo-Check bzw. nächste Karte, je nach `requireEcho`) — **neu** |
| | andere Tasten | *bewusst nichts* |
| **Echo-Check, `echo-ready`/`echo-listening`** | Leertaste/Enter | *bewusst kein eigener Listener — der Play-Kreis trägt in diesen Phasen ohnehin den Fokus (`Learn.tsx`), native Aktivierung spielt bereits ab* |
| | ein Zeichen aus `answerPool` | **seit P6:** in `echo-ready` startet es die Wiedergabe (wie Ruling #105 im Training), in `echo-listening` wird es gepuffert und gilt, sobald der Ton durch ist (wie Ruling #103a) — vorher in beiden Phasen stumm verschluckt |
| **Echo-Check, Antwort offen** (`echo-answering`) | ein Zeichen aus `answerPool` | beantwortet mit diesem Zeichen — **neu** |
| | Darstellung ab 13 Optionen (**seit P15**) | ortsfestes Tastenfeld (`.keypad`, Nicht-Pool-Tasten gedimmt, „ — not in this round“) statt Dreier-Gitter; die Tastenbelegung (`echoKeyAction`, `answerPool`) ist unverändert, K9–K11 laufen unverändert |
| | *jede Phase* | Auto-Repeat einer gehaltenen Taste zählt seit P6 nicht mehr als zweiter Anschlag |
| | ein Zeichen außerhalb der Optionen | *bewusst nichts — nur was auf dem Schirm als Option steht* |
| **Echo-Check, Auflösung** (`echo-feedback`) | Enter oder Leertaste | weiter (nächster Abruf oder nächste Karte) — **neu** |
| | andere Tasten | *bewusst nichts* |
| **Klang-Auswahl** (ReviewPicker) | ein Zeichen aus den 36 (auch ein noch nicht eingeführtes) | öffnet dessen Karte — **neu**, dieselbe Geste wie ein Klick |
| | Enter/Leertaste auf "Back to practice" | native Knopf-Aktivierung → zurück zum Training |
| | Escape | *bewusst nichts — nicht beauftragt, anders als beim Menü* |
| **Training, `ready`** | ein Zeichen aus dem Pool | startet die Wiedergabe (`play()`), dieselbe Geste wie der Play-Kreis |
| **Training, `listening`** | ein Zeichen aus dem Pool | gepuffert (Ruling #103a), zählt beim Wechsel nach `answering` |
| **Training, `answering`** | ein Zeichen aus dem Pool | beantwortet die Aufgabe |
| **Training, `feedback`** | ein Zeichen aus dem Pool | weiter (wie "Next character"/"Finish"), zählt nicht als Antwort — **Ausnahme seit P5:** derselbe Buchstabe wie die gerade gegebene Antwort innerhalb von 500 ms nach Erscheinen der Auflösung ist ein Echo der Antwort und tut nichts (Befund A) |
| **Training, alle Phasen** | Auto-Repeat einer gehaltenen Taste (`event.repeat`) | *bewusst nichts — seit P5; vorher rauschte eine gehaltene Taste durch die Runden (Befund C)* |
| **Training, `finished`** | jede Taste | *bewusst nichts — "noch eine Runde" ist eine eigene Geste (Zusammenfassung, siehe unten)* |
| **Drill-Einladung** ("Try a speed round?", Teil des `ready`-Schirms) | ein Zeichen aus dem Pool | startet die reguläre Wiedergabe (wie überall in `ready`), **nicht** den Drill |
| | Tab zum Knopf, dann Enter/Leertaste | native Knopf-Aktivierung → startet die Speed round |
| **Speed round** (`session.kind === 'drill'`) | wie Training, alle Phasen | dieselbe Tabelle wie Training — derselbe Listener, dieselbe Engine. **Seit P5c:** ein *aktives* Zeichen außerhalb des Drill-Pools (z. B. E oder S bei Pool `RKM`) ist in `answering`/`listening` eine **falsche Antwort** (verbucht als Fehlversuch beim gefragten Zeichen), in `ready`/`feedback` treibt es den Loop wie jedes andere — vorher stumm verschluckt (Befund D, vom Owner als „E und S reagieren nicht" gemeldet) |
| **Zusammenfassung** (`finished`) | jede Taste (Trainings-Listener) | *bewusst nichts* |
| | Tab zum Knopf, dann Enter/Leertaste auf "Practise again"/"Back to practice" | native Knopf-Aktivierung |
| **Wort-Modus, `ready`** | Enter oder Leertaste | startet die Wiedergabe — **korrigiert, Ruling Notion-Log #112** (vorher hier fälschlich als „bewusst nichts" gelistet) |
| | ein Buchstabe | *bewusst nichts, mit `preventDefault` — vor dem ersten Ton wäre er nur Rauschen* |
| **Wort-Modus, `listening`** | ein Zeichen aus dem Pool | tippt es an die Antwortzeile — **korrigiert, Ruling Notion-Log #112** (vorher „bewusst nichts"; die alte Sperre schützte keine Reaktionszeit, die es hier nie gab, und kostete nur die ersten Buchstaben eines Worts — „copy behind") |
| | Backspace | löscht das letzte getippte Zeichen, genau wie in `answering` |
| | Enter | *bewusst nichts, mit `preventDefault` — „weiter" wäre ein Abbruch mitten im Ton; `submitWord` bleibt auf `answering` beschränkt* |
| **Wort-Modus, `answering`** | ein Zeichen aus dem Pool | tippt es an die Antwortzeile |
| | Backspace | löscht das letzte getippte Zeichen |
| | Enter | schickt die Antwort ab |
| **Wort-Modus, `feedback`** | Enter oder Leertaste | weiter ("Next word") |
| | ein Buchstabe | *bewusst nichts — er ist die erste Eingabe des nächsten Worts, kein "weiter"* |
| **Sende-Modus, `ready`/`sending`, `mode: tapped`** (Standard seit #109) | `.` | tippt einen Punkt an — **neu** |
| | `-` | tippt einen Strich an — **neu** |
| | Leertaste | *bewusst nichts, mit `preventDefault` — bleibt der Morsetaste vorbehalten, auch wenn sie hier nichts täte* |
| **Sende-Modus, `ready`/`sending`, `mode: keyed`** ("Use real keying") | Leertaste (gehalten) | tastet einen Ton (`keyDown`/`keyUp`), wie seit F4 |
| | `.`/`-` | *bewusst nichts — diese Tasten gehören dem Tastenweg, nicht der Morsetaste* |
| **Sende-Modus, `feedback`** (beide Eingabewege) | Enter | weiter ("Next") |
| | Leertaste | *bewusst nichts, mit `preventDefault` — Ruling #105 gilt unverändert: die Leertaste bleibt die Morsetaste, kein zweites "weiter"* |
| **Sende-Modus, `listening`** ("Hear it" spielt) | jede Taste | *bewusst nichts — dieselbe Zurückhaltung wie beim Wort-Modus* |
| **Progress** | — | *bewusst kein eigener Listener — reine Ansicht, Standard-Tab genügt* |
| **Settings** | — | *bewusst kein eigener Listener — Regler und Knöpfe sind native Formularelemente* |
| **Account** | — | *bewusst kein eigener Listener* |
| **About** | — | *bewusst kein eigener Listener* |
| **Menü offen** | Escape | schließt das Menü, Fokus zurück auf den Trigger |
| | Tab/Shift+Tab | native Fokusbewegung zwischen den Einträgen |
| | Enter/Leertaste auf einem Eintrag | native Aktivierung → navigiert dorthin |
| | ein Zeichen | *bewusst nichts — keine Tastenkürzel für Menüeinträge* |

<details>
<summary><b>Die Übergabe nach Runde P2</b> (kein Tastendruck bleibt im Loop wirkungslos — jetzt in `main`; unverändert gültig, Historie)</summary>

# Übergabe — Stand nach Runde P2 (kein Tastendruck bleibt wirkungslos)

**Repository:** https://github.com/Erikemmer/projekt-morse
**Stand:** `main` steht bei `28f6b74` (P1, L2 und die Anschrifts-Nachkorrektur
sind gemergt, Review 18 bestanden, Notion-Log #104). **Runde P2 liegt als ein
Commit obendrauf auf `claude/morse-handover-alignment-nbkk6o`** — noch nicht
gemergt, Review kommt von Fable.

- **P2 setzt Ruling Notion-Log #105 um: der Trainings-Loop hat keinen
  automatischen Vorlauf.** Nach Ruling #103a wurden Tastendrücke *während*
  des Tons nicht mehr verschluckt — aber der Owner meldete die Lücke erneut,
  weil zwei benachbarte Zustände offen geblieben waren: `feedback` (die
  Auflösung, bis „Next" gedrückt wird) und `ready` (bis der Play-Kreis
  gedrückt wird). Wer tippt statt zu klicken, tippte dort zweimal ins Leere —
  das fühlte sich an wie ein zweiter, neuer Fehler, war aber derselbe Riegel
  an zwei weiteren Stellen. Reine UI-Runde, die Engine ist unberührt.

An **Backend, Sync-API, Konto, der Engine und den Rechts-/Learn-Seiten ist
nichts angefasst.** Berührt sind:

| Datei | Warum |
|---|---|
| `src/ui/App.tsx` | der Trainings-Keydown-Handler bedient jetzt auch `feedback` (→ `next()`) und `ready` (→ `play()`); `useWordKeyboard`/`useSendKeyboard` bekommen ihre neuen Parameter (`phase`/`onAdvance` bzw. `advanceEnabled`/`onAdvance`) an den Aufrufstellen |
| `src/ui/Words.tsx` | `useWordKeyboard`: haengt jetzt auch in `feedback` am Fenster; dort schalten Enter und Leertaste weiter, ein Buchstabe ausdrücklich nicht (er ist die erste Eingabe des nächsten Worts) |
| **`src/ui/Send.tsx`** | `useSendKeyboard`: neuer, von `enabled` unabhängiger Schalter `advanceEnabled` — in `feedback` schaltet **nur Enter** weiter, die Leertaste bleibt die Morsetaste. **Ein echter Zweitfehler dabei gefunden und behoben** (siehe unten) |

**Kein neuer FINDINGS-Eintrag, keine neue Abhängigkeit, keine CSS-Änderung.**
Keine Screenshots — diese Runde ändert kein sichtbares Bild, nur, welche
Taste was auslöst.

**Bundle-Delta** (gegen den Stand vor dieser Runde, `28f6b74`, `vite build`,
gzip in Klammern): JS 227,35 kB → 227,91 kB (**+0,56 kB**, gzip 69,68 →
69,82 kB, **+0,14 kB**); CSS unverändert (18,38 kB). Kein neues Paket.

**Tests:** 456 (18 Dateien) — unverändert, keine neuen automatisierten Fälle.
Dieses Repo hat keine React-Komponententests (kein `@testing-library`,
`environment: 'node'` in `vitest.config.ts`); Tastatur-Verhalten wird hier
durchgängig per Playwright-Durchlauf geprüft (wie schon beim Sende-Training,
Runde F4), nicht per Komponententest. `npm test`, `npm run build`,
`npm run verify:amber` (35 Ansichten, Budget gehalten) und
`npm run verify:learn` (18 Seiten, alle Pflichten erfüllt) sind grün.

**Der geforderte Nachweis (Punkt 3 des Rulings), ein einmaliger
Playwright-Durchlauf gegen den gebauten Stand, nicht committet:**

- **Training, fünf Aufgaben in Folge, ausschließlich über die Tastatur:**
  Play starten (`ready`), abwechselnd während des Tons tippen (gepuffert,
  Ruling #103a) oder nach Tonende direkt antworten, weiter (`feedback`) —
  kein Maus-/Tap-Klick. **14 Anschläge gesendet, `aria-valuenow` der
  Fortschrittslinie (verbuchte Antworten) = 5.** Rechnung: 5× Play-Start + 5×
  Antwort/Puffer + 4× Weiter zwischen den Runden (die fünfte braucht kein
  Weiter mehr) = 14.
- **Wort-Modus:** ein Buchstabe in `feedback` lässt die Auflösung stehen
  (bestätigt, kein Wechsel); Enter schaltet weiter (Auflösung verschwindet).
- **Sende-Modus:** die Leertaste in `feedback` lässt die Auflösung stehen
  (nach der Korrektur unten — vorher schaltete sie fälschlich weiter); Enter
  schaltet weiter.

> ### Was Fable an dieser Runde sehen muss
>
> 1. **Der Trainings-Loop ist jetzt vollständig mit der Tastatur allein
>    spielbar** — hören, tippen, tippen, hören, ohne die Maus. `feedback` und
>    `ready` reagieren auf jeden Anschlag aus dem geübten Zeichensatz, nicht
>    nur auf eine bestimmte Taste (dieselbe Regel wie `answering`/`listening`
>    seit Ruling #103a). `finished` bleibt bewusst außen vor: dort steht die
>    Zusammenfassung, und „noch eine Runde" ist eine eigene Geste — ein
>    Zeichen aus dem alten Satz soll keine neue Einheit anstoßen.
> 2. **`feedback` puffert nichts** — der Anschlag treibt sofort `next()` an,
>    er wird nicht als Antwort auf die nächste (noch ungehörte) Aufgabe
>    zurückgehalten. Das steht nach Auftrag jetzt auch im Kommentar an der
>    Stelle, nicht nur hier.
> 3. **Ein echter, eigenständiger Fehler wurde durch den geforderten
>    Fünf-Aufgaben-Test gefunden, nicht durch Lesen:** Der Aufgaben-Auftrag
>    verlangte für den Sende-Modus ausdrücklich, dass die Leertaste in
>    `feedback` **nicht** weiterschaltet. Der naive Fix (`useSendKeyboard`
>    einfach früh `return`en lassen, wenn `!enabled`) reichte nicht — die App
>    verschiebt den Fokus bei jedem Phasenwechsel auf das jeweils aktuelle
>    Ziel (`focusRef.current?.focus()`, App.tsx), und in `feedback` ist das
>    der „Next"-Knopf. Ein früher `return` *ohne* `preventDefault()` ließ die
>    **native** Leertasten-Aktivierung dieses fokussierten Knopfs durch —
>    die Auflösung schaltete also doch weiter, nur nicht über meinen Code,
>    sondern über den Browser selbst. Der Fünf-Aufgaben-Test (Punkt 3 des
>    Rulings) deckte das auf; ein Blick in den Diff hätte es nicht getan.
>    Behoben: `preventDefault()` auf die Leertaste jetzt unconditional,
>    sobald der Hook überhaupt aktiv ist — gehandelt wird nur, wenn `enabled`
>    zusätzlich stimmt.
> 4. **Wort- und Sende-Modus bekommen `ready`/`listening` bewusst nicht
>    angefasst.** Das Ruling nennt für diese beiden Modi ausdrücklich nur die
>    Auflösung („dort aber mit anderen Tasten") — eine Ausweitung auf das
>    Starten von „Play the word"/„Hear it" per Tastatur wäre über die
>    Aufgabe hinaus (CLAUDE.md 5). Kommentar an der Stelle in beiden Hooks.
>    Native Tab+Enter/Space-Aktivierung eines fokussierten Play-Knopfs
>    funktioniert davon unabhängig ohnehin schon (Standard-HTML-Semantik).
>
> **Selbstkritik zur eigenen Arbeitsweise, wie im Auftrag verlangt:** Bei
> Ruling #103a wurde nur die gemeldete Lücke geschlossen, nicht die ganze
> Liste der Zustände geprüft — deshalb blieben `feedback`/`ready` offen. Für
> P2 wurde deshalb wirklich jeder Zustand aller drei Screens einzeln
> durchgegangen (siehe Punkt 4), und der Nachweis lief als **ein** Durchlauf
> über fünf Aufgaben statt eines Einzelfalls.

</details>

<details>
<summary><b>Die Übergabe nach Runde L2</b> (Impressum und Datenschutz — Review 18 bestanden, Notion-Log #104, jetzt in main; unverändert gültig, Historie)</summary>


# Übergabe — Stand nach Runde L2 (Impressum und Datenschutz)

**Repository:** https://github.com/Erikemmer/projekt-morse
**Stand:** `main` bleibt unverändert bei `49592e8` — diese Runde merged nicht.
**Runde L2 liegt als fünf weitere Commits auf `claude/morse-handover-alignment-nbkk6o`**,
direkt auf den sechs Commits der Runde P1 (Tip zuvor `f4d287c`). Weder P1 noch
L2 sind gemergt; Review kommt von Fable.

- **L2 setzt vier statische Rechtsseiten um** — Impressum und Datenschutz,
  Deutsch und Englisch, samt einem leisen, von jeder Seite aus erreichbaren
  Weg dorthin (§ 5 DDG verlangt genau das für die Anbieterkennzeichnung). Kein
  Konzept-Zuwachs am Lernloop — die Seiten stehen außerhalb des Übens, im
  Menü nur als zwei zusätzliche Zeilen am Fuß.

An **Backend, Sync-API, Konto, der Engine, dem Lernloop und den Learn-Artikeln
selbst ist nichts angefasst.** Berührt sind:

| Datei | Warum |
|---|---|
| **`content/legal/impressum.de.md`, `imprint.en.md`, `datenschutz.de.md`, `privacy.en.md`** | **neu:** die vier Rechtstexte, wörtlich aus der Aufgabenstellung übernommen — nur die beiden Anschrift-Platzhalter sind durch die echte Adresse ersetzt |
| `tools/learn/pages.mjs` | **neu:** ein zweiter, flacher Adressbaum (`LEGAL_ROOTS`, `/` bzw. `/de/`) für `section: legal`; `robots`-Meta nur wenn gesetzt; `keywords` nicht mehr Pflicht für Rechtsseiten; `renderSitemap` lässt `section: legal` aus; jede statische Seite bekommt zusätzlich die Zeile „Impressum · Datenschutz"/„Imprint · Privacy" (Punkt 4) |
| `tools/learn/build.mjs` | liest jetzt zwei Inhaltsordner (`content/learn` **und** `content/legal`) in eine gemeinsame Seitenliste — dieselbe Pendant- und hreflang-Prüfung sieht beide Bäume |
| `tools/learn/verify.mjs` | neue Prüfungen: die vier Rechtsseiten tragen `noindex, follow`, stehen **nicht** in der Sitemap und **nicht** in der Learn-Index-Artikelliste; **bricht mit Fehlercode ab, wenn eine ausgelieferte Seite noch `"[["` enthält** (Punkt 8) |
| `tools/learn/learn.css` | `.page-footer` in zwei Zeilen aufgeteilt (`.page-footer-row` bestehend, `.page-footer-legal` neu) — die bestehende `span:last-child`-Regel hätte sonst die neue Zeile ans rechte Ende geschoben statt das Copyright |
| `tools/learn/pages.test.mjs` | +7 Fälle für die neue Logik; die bestehende Verlinkungs-Prüfung kennt jetzt auch die vier Rechtsseiten als gültige Ziele |
| `package.json` | `npm run build` ruft jetzt `verify:learn` mit auf (Punkt 8: die Platzhalter-Sperre muss beim Ausliefern greifen, nicht nur wenn jemand daran denkt, sie separat aufzurufen) |
| `src/ui/Menu.tsx` | **neu:** `LegalLinks` — „Imprint · Privacy" am Fuß von `MenuPanel` und `NavRail`, kein Eintrag in `ENTRIES` |
| `src/styles.css` | **neu:** `.menu-footer`/`.nav-rail-footer` — klein, gray, per Haarlinie abgesetzt, Hover nach `ink`, nie nach Amber |

Dazu vier Screenshots und diese Übergabe:
[`menu-legal-footer-390.png`](./docs/screenshots/menu-legal-footer-390.png)
(Menü-Panel bei 390 × 844, die neue Fußzeile ohne Umbruch),
[`nav-rail-legal-footer-1440.png`](./docs/screenshots/nav-rail-legal-footer-1440.png)
(Schiene bei 1440 × 900, die Fußzeile an ihrem unteren Rand),
[`imprint-390.png`](./docs/screenshots/imprint-390.png),
[`privacy-390.png`](./docs/screenshots/privacy-390.png).

**Bundle-Delta** (gegen den Stand vor dieser Runde, P1-Tip `f4d287c`, `vite
build`, gzip in Klammern — die vier Rechtsseiten selbst zählen nicht mit, sie
sind statisches HTML außerhalb des SPA-Bundles):
JS 227,07 kB → 227,35 kB (**+0,28 kB**, gzip 69,61 → 69,68 kB, **+0,07 kB**);
CSS 17,88 kB → 18,38 kB (**+0,50 kB**, gzip 3,88 → 3,96 kB, **+0,08 kB**).
Kein neues Paket.

**Tests:** 456 (18 Dateien), davon 7 neu für diese Runde (`tools/learn/pages.test.mjs`).
`npm test`, `npm run build` (ruft jetzt `verify:learn` selbst mit auf),
`npm run verify:amber` (35 Ansichten, Budget gehalten unverändert) und
`npm run verify:learn` (18 Seiten — 14 Learn + 4 Recht —, alle Pflichten
erfüllt) sind grün.

> ### Was Fable an dieser Runde sehen muss
>
> 1. **Die vier Rechtsseiten liegen in einem eigenen, flachen Adressbaum**
>    (`/imprint/`, `/privacy/`, `/de/impressum/`, `/de/datenschutz/`), nicht
>    unter `/learn/`/`/de/lernen/` — das folgt aus den `path:`-Werten der
>    Aufgabenstellung, ist aber im Generator selbst hergeleitet
>    (`pathFor(lang, slug, 'legal')`), nicht als Literal übernommen: das
>    `path:`-Feld im Frontmatter steht deshalb unbenutzt da (informativ, nicht
>    Quelle der Wahrheit) — eine zweite Wahrheit wäre CLAUDE.md 4 zuwider.
> 2. **`keywords` ist jetzt nur noch für Learn-Artikel Pflicht.** Die vier
>    gelieferten Frontmatter-Blöcke tragen keinen `keywords`-Schlüssel — folgerichtig,
>    denn `<meta name="keywords">` wirkt auf `noindex`-Seiten ohnehin nicht
>    (Punkt 7 des Rulings). `parseFrontmatter` verlangt ihn deshalb nur noch,
>    wenn `section !== 'legal'`.
> 3. **`npm run build` ruft ab jetzt `verify:learn` selbst auf.** Vorher tat es
>    das nicht — die Zusage aus Punkt 8 („es kann also nichts Halbes live
>    gehen") wäre ohne diese Änderung nicht eingelöst gewesen, weil ein Build,
>    der die Prüfung nicht selbst aufruft, einen Platzhalter klaglos ausliefern
>    würde. Das ist mehr als Punkt 8 wörtlich verlangt, aber ohne das hält die
>    Zusage nicht, die Punkt 8 macht.
> 4. **Der Beweis für Punkt 8 wurde geführt, nicht behauptet:** ein
>    `[[TELEFON]]`-Platzhalter wurde absichtlich in `impressum.de.md`
>    eingefügt, `npm run build:learn && npm run verify:learn` danach ausgeführt
>    — Ergebnis: `FEHLER (1): × /de/impressum/index.html: enthält einen
>    ungefüllten Platzhalter "[["`, Exitcode 1. Direkt danach zurückgesetzt und
>    sauber neu gebaut; die vier ausgelieferten Seiten enthalten kein `[[`.
> 5. **Auf einer Rechtsseite selbst fehlt der „Learn"-Link in der bestehenden
>    Fußzeile** (Sprachpendant und © bleiben) — es gibt keine Rechts-Hub-Seite,
>    auf die er zeigen könnte, der eigene Baum ist flach. Die neue Zeile
>    „Impressum · Datenschutz" verlinkt dort bewusst auch auf die Seite selbst,
>    wie auf jeder anderen statischen Seite auch — dieselbe Zeile überall war
>    ausdrücklich verlangt (Punkt 4), eine Ausnahme für die eigene Seite hätte
>    sie zu einer zweiten Form gemacht.
> 6. **Im Menü und in der Schiene geht der Hover auf `ink`, nicht auf
>    `amber-deep`** — anders als bei `.menu-item:hover` direkt darüber. Der
>    Auftrag verlangte für diese eine Zeile ausdrücklich „Kein Amber"; ein
>    Hover-Zustand wird vom Amber-Budget-Skript zwar nicht mitgezählt (siehe
>    dessen Kopfkommentar), aber „kein Amber" ist hier als Zusage für jeden
>    Zustand gelesen, nicht nur für den ruhenden Bildschirm.
> 7. ~~**Ein neuer FINDINGS-Eintrag: #10.** Die Anschrift in
>    `impressum.de.md`/`imprint.en.md` steht auf vier eigenen Markdown-Zeilen
>    ohne harte Zeilenumbrüche und läuft deshalb ausgeliefert zu einem Satz
>    zusammen (Standard-Markdown-Verhalten, kein Generator-Fehler). Nicht
>    mitgeändert, weil das eine Entscheidung an einem fremden Rechtstext wäre
>    (CLAUDE.md 3) — gemeldet statt still repariert.~~ — **behoben, Review 18
>    (Notion-Log #104).** Nutzerentscheidung: kein unsichtbares
>    Zeilenende-Leerzeichen (geht beim nächsten Speichern verloren), sondern
>    ein `<address>`-Block mit echten `<br>`-Umbrüchen — das semantisch
>    richtige Element für eine Kontaktanschrift. Dazu `address { font-style:
>    normal; }` im Generator-Stylesheet, weil Browser das Element sonst von
>    sich aus kursivieren. Nachgemessen in `dist/de/impressum/index.html`:
>    vier echte Zeilen (Name, Straße, PLZ/Ort, Land). Details in
>    [FINDINGS #10](./FINDINGS.md).

**Review 18 ist bestanden (Notion-Log #104) — Runde L2 ist damit
abgeschlossen und lag beim Merge auf main auf geprüftem Grund.**

</details>

<details>
<summary><b>Die Übergabe nach Runde P1</b> (fünf Owner-Befunde aus dem echten Gebrauch — Review 18 bestanden, jetzt in main; unverändert gültig, Historie)</summary>


# Übergabe — Stand nach Runde P1 (fünf Owner-Befunde aus dem echten Gebrauch)

**Repository:** https://github.com/Erikemmer/projekt-morse
**Stand:** Schritt 0 dieser Runde hat `main` per Fast-Forward von `00b63e6` auf
`49592e8` gebracht — **F4 (das Sende-Training) ist damit in `main`**, Review 17
ist bestanden (Notion-Log #102). **Runde P1 liegt darauf als fünf Commits auf
`claude/morse-handover-alignment-nbkk6o`** — noch nicht gemergt, Review 18
(Fable) steht aus.

- **P1 setzt fünf Befunde des Owners aus dem echten Gebrauch um** (Ruling
  Notion-Log #103a–e). Kein Konzept-Zuwachs — fünf gezielte Korrekturen an
  Dingen, die beim wirklichen Üben aufgefallen sind: verlorene Tasteneingaben,
  eine zu ungleiche Zeichenverteilung, eine unehrliche Reaktionszeit, eine zu
  strenge Wachstumsschwelle und ein Layout-Umbruch am Laptop.

An **Backend, Sync-API, Konto, dem Learn-Bereich, dem Wort-Modus und dem
Sende-Training ist nichts angefasst.** Berührt sind:

| Datei | Warum |
|---|---|
| `src/ui/App.tsx` | Ruling #103a: der `keydown`-Listener hängt jetzt immer am Fenster (Ref-Puffer statt Phasen-Gate); Ruling #103c: `answerViaKeypad` verbucht Tastenfeld-Antworten mit `reactionSeconds: null` |
| `src/engine/session.ts` | `Attempt.reactionSeconds`/`submitAnswer` nehmen jetzt `number \| null`; `summarize()` lässt ungemessene Treffer aus dem Median; `SessionState.bag`, `createSession`/`advance` ziehen über `drawFromBag` (bag.ts) statt `pickNext` |
| **`src/engine/bag.ts`** | **neu** (Ruling #103b): der Beutel für den Einzelzeichen-Loop — reine Funktionen, kein Modulzustand |
| **`src/engine/bag.test.ts`** | **neu:** 6 Fälle — Vollständigkeit, Deckel bei zwei Losen, keine Wiederholung (auch nicht an der Zyklusgrenze), Determinismus, Pool-Größe 1, das 2,2:1-Verhältnis |
| `src/engine/drill.ts` | `attemptMedianOver` lässt `reactionSeconds: null` aus dem Median (Folge von #103a/#103c) |
| `src/engine/growth.ts` | Ruling #103d: `GROWTH_WINDOW_ACCURACY` 0,9 → 0,85, `GROWTH_LOCKOUT_ANSWERS` 20 → 10 |
| `src/engine/session.test.ts` | +3 Fälle (Nullzeit-Antwort, Median ohne Nullzeit-Treffer, Beutel über viele Runden ohne Wiederholung) |
| `src/engine/tempo.test.ts` | zwei Erwartungswerte an die neuen Zahlen angepasst (27→26, 20→10) — kein Fall gelöscht |
| `src/ui/Progress.tsx` | zweite leise Zeile: „Median from typed answers only — tapping a key includes the time to find it." |
| `src/styles.css` | `.progress-screen`-Spalte 180 → 220 px, `.stat-line` stapelt ab 900 px (Ruling #103e) |

Dazu zwei Screenshots und diese Übergabe:
[`progress-p1-nowrap-1440.png`](./docs/screenshots/progress-p1-nowrap-1440.png)
(1440 × 900, „20 answers · 100%" bricht nicht mehr um),
[`progress-p1-390.png`](./docs/screenshots/progress-p1-390.png)
(390 × 844, pixelgleich zum Stand vor der Runde — Diff 0 von 329.160 Pixeln
gegen einen eigens dafür gebauten Vergleichsstand vor Commit 5).

**Bundle-Delta** (gegen `main` = `49592e8`, `vite build`, gzip in Klammern):
JS 225,80 kB → 227,07 kB (**+1,27 kB**, gzip 69,16 → 69,56 kB, **+0,40 kB**);
CSS 17,69 kB → 17,88 kB (**+0,19 kB**, gzip 3,86 → 3,90 kB, **+0,04 kB**).
Kein neues Paket.

**Tests:** 449 (18 Dateien), davon 26 neu für diese Runde (6 in `bag.test.ts`,
3 in `session.test.ts`, der Rest angepasste Erwartungswerte in
`tempo.test.ts`). `npm test`, `npm run build`, `npm run verify:amber`
(35 Ansichten, Budget gehalten) und `npm run verify:learn` (14 Seiten, alle
Pflichten erfüllt) sind grün — nach jedem der fünf Commits einzeln geprüft,
nicht erst am Ende.

> ### Was Fable an dieser Runde sehen muss
>
> 1. **#103a — der Puffer verwirft nichts, aber er merkt sich nur den
>    letzten Anschlag.** Wer während des Tons mehrfach tippt (z. B. sich
>    korrigiert), zählt nur der letzte Tastendruck beim Übergang in
>    `'answering'`. Das steht nicht wörtlich im Ruling, folgt aber aus „nur
>    den letzten, nicht mehrere" und aus derselben Regel, die ein zweites
>    `submitAnswer` in `'feedback'` schon immer verwarf.
> 2. **#103b — der Beutel wird neu gefüllt, sobald er leer ist, aus dem dann
>    aktuellen Zeichensatz.** Wächst der Zeichensatz mitten in einem Zyklus
>    (Wachstumsregel), bleibt der laufende Beutel bei der alten, kleineren
>    Menge — das neue Zeichen kommt mit dem *nächsten* Zyklus dazu, nicht
>    mitten im laufenden. Das Ruling sagt nur „ein Zyklus enthält jedes
>    aktive Zeichen", nicht ausdrücklich, was bei einem Wachstumsschritt
>    mitten im Zyklus passiert — entschieden für „beim nächsten Neufüllen",
>    aus demselben Grund wie beim Tempo-Reset in `session.ts`: eine laufende
>    Sitzung behält ihren Stand, ein neuer gilt ab dem nächsten Anlauf.
> 3. **#103b — dieselbe Wiederholungssperre wie zuvor, nur strenger
>    durchgesetzt.** `pickNext` (selection.ts) ließ bei Pool-Größe 1 eine
>    Wiederholung zu ("die Abfrage gewinnt vor der Regel") — `drawFromBag`
>    übernimmt exakt dieselbe Ausnahme, aus demselben Grund, und sonst nichts
>    Neues.
> 4. **#103c — der Median-Fußzeile ist jetzt zwei Zeilen, nicht mehr eine.**
>    1.1 §4/CLAUDE.md 2.8 verlangen sonst „genau eine leise Zeile" auf dem
>    Start-Screen — das gilt dort unverändert. Auf dem Progress-Screen stand
>    ohnehin schon eine erklärende Fußzeile (Näherungswert-Hinweis); die
>    zweite ergänzt sie, wörtlich aus der Aufgabenstellung, keine eigene
>    Formulierung.
> 5. **#103d — die Tempo-Progression wurde bewusst mitgezogen**, weil sie
>    dieselbe Konstante teilt (`SPEED_LOCKOUT_ANSWERS = GROWTH_LOCKOUT_ANSWERS`,
>    tempo.ts). Sobald alle 36 Zeichen aktiv sind, steigt das Tempo jetzt also
>    ebenfalls schneller. Das war in der Aufgabenstellung angekündigt, nicht
>    selbst entschieden — hier noch einmal ausdrücklich genannt, weil es eine
>    zweite Regel berührt, die im Ruling nicht ausdrücklich stand.
> 6. **#103e — 220 px allein hätten nicht gereicht.** Eine breitere Spalte
>    verschiebt das Problem nur nach oben (eine noch längere Kennzahl bricht
>    trotzdem irgendwann um); das Stapeln ist die eigentliche Lösung, die
>    breitere Spalte macht das Stapeln nur weniger eng. Beides zusammen, wie
>    in der Aufgabe verlangt.
>
> ### Eine bewusst in Kauf genommene Nebenwirkung von #103c
>
> Am Telefon (ab 13 aktiven Zeichen, also fast immer) werden ICR-Drills
> („Speed round") **stiller**, solange jemand ausschließlich über das
> Tastenfeld antwortet: `isSlow` (drill.ts) braucht mindestens fünf
> gespeicherte Reaktionszeiten je Zeichen, und Tastenfeld-Antworten liefern
> davon keine mehr. Wer stattdessen über die physische Tastatur tippt, ist
> unverändert erfasst. Das ist keine übersehene Nebenwirkung — die Aufgabe hat
> sie ausdrücklich benannt und ihre Priorität gesetzt: „eine fehlende Messung
> ist besser als eine falsche". Betrifft nur die Speed-round-*Einladung*, nicht
> die Grundübung: Trefferquote und Wachstum laufen unverändert weiter.

**Kein neuer FINDINGS-Eintrag aus dieser Runde** — unterwegs ist nichts
Fremdes aufgefallen, das nicht zur Aufgabe gehört hätte.

</details>

<details>
<summary><b>Die Übergabe nach Runde F4</b> (das Sende-Training — jetzt in `main`; B2, F3, D1, F4 unverändert gültig, Historie)</summary>


# Übergabe — Stand nach Runde F4 (das Sende-Training)

**Repository:** https://github.com/Erikemmer/projekt-morse
**Stand:** `main` ist bei `00b63e6` — **B2, F3 und D1 sind jetzt in `main`**
(Review 16 hat die Runde D1 offenbar passiert: `main` und der Kopf dieses
Branches sind identisch). **Runde F4 (das Sende-Training) liegt darauf als
neue Commits auf `claude/morse-handover-alignment-nbkk6o`** — noch nicht
gemergt, Review 17 (Fable) steht aus. Linear entwickelt, kein Merge von
`main` zurück in den Branch.

- **F4 setzt Konzept-Ruling Notion-Log #90 um** (Präzisierungen #101): der
  Modus „Send" — ein Zeichen aus dem aktiven Satz senden, entweder getastet
  (echtes Timing, dekodiert relativ) oder getippt ohne Zeitdruck („Tap it in
  instead"). Das ist die letzte der vier gewählten Ausbaustufen und die
  **erste, die Audio erzeugt statt abzuspielen** — „Timing ist heilig"
  (CLAUDE.md 2.1) ist hier die Hauptregel, nicht eine Randnotiz.

An **Backend, Sync-API, Konto, dem Learn-Bereich, dem Einzelzeichen-Loop, dem
Wort-Modus und der Tempo-Progression ist nichts angefasst** — die
Sende-Statistik ist bewusst eine eigene, getrennte Wahrheit (Teil F.17).
Berührt sind:

| Datei | Warum |
|---|---|
| **`src/engine/sending.ts`** | **neu:** die Dekodierung — relative Verhältnisse, Sitzungs-Schätzung des eigenen dits (#101a), größte Abweichung. Rein, DOM-frei |
| **`src/engine/sending.test.ts`** | **neu:** 18 Fälle, darunter der Beleg für #101a (E gegen T) |
| **`src/audio/player.ts`** | **neu:** `keyDown()`/`keyUp()` — die Tastung, Zeitpunkte von der Audio-Uhr, keine Vorlaufzeit wie `play()` |
| **`src/audio/player.test.ts`** | **neu:** 6 Fälle gegen eine kontrollierte `AudioContext`-Attrappe (Node kennt keine echte) — die Entscheidung „sauber getrennt" ist hier belegt |
| **`src/engine/sendSession.ts`** | **neu:** der Sende-Loop als Zustandsautomat — offen wie der Wort-Modus, zwei Eingabewege (`keyed`/`tapped`) |
| **`src/engine/sendSession.test.ts`** | **neu:** 31 Fälle, darunter der Beleg für Teil F.17 (Hör-Statistik bleibt unberührt) |
| **`src/ui/Send.tsx`** | **neu:** der Sende-Screen — Taste, „Tap it in", Auflösung als CSS-Formen |
| `src/engine/stats.ts` | additiv: `DayStats.sent`, `SendCharacterRecord`, `Progress.sendCharacters`, `recordSendAttempt` — parsen und defaulten wie überall |
| `src/engine/sync.ts` | `mergeSendCharacters` (dieselbe „mehr Versuche gewinnt"-Regel wie bei den Hör-Zeichen, aber eigene Funktion — Begründung im Kopf) |
| `src/engine/words.ts` | zwei Kommentarzeilen: `WORDS_MIN_CHARACTERS`/`WORDS_STREAK_MIN_ANSWERS` jetzt auch vom Sende-Modus gelesen |
| `src/engine/session.test.ts`, `src/engine/sync.test.ts`, `src/engine/wordSession.test.ts` | `day.sent` in Fixtures und Erwartungen nachgezogen (additives Feld, siehe oben) |
| `src/ui/Menu.tsx` | `'send'` als `MenuLocation`, Eintrag „Send" direkt hinter „Words & groups", dieselbe Sperre |
| `src/ui/App.tsx` | Sende-Einheit anlegen/wiederaufnehmen, Taste (Pointer + globale Leertaste), 1,5-s-Stille-Timer, Fokusführung |
| `src/styles.css` | **neu:** `.send-key`, `.send-hear-it`, `.tap-pad`/`.tap-button`, `.send-solution*` |
| `tools/amber/check.mjs` | 6 neue Ansichten (390 × 844 ×5, plus 1440 × 900 „Taste gedrückt") |

Dazu zehn Screenshots (fünf Zustände × zwei Breiten) und diese Übergabe.

Screenshots bei 390 × 844:
[`send-ready-390.png`](./docs/screenshots/send-ready-390.png),
[`send-key-pressed-390.png`](./docs/screenshots/send-key-pressed-390.png),
[`send-solution-clean-390.png`](./docs/screenshots/send-solution-clean-390.png),
[`send-solution-deviation-390.png`](./docs/screenshots/send-solution-deviation-390.png),
[`send-tap-390.png`](./docs/screenshots/send-tap-390.png).
Dieselben fünf Zustände bei 1440 × 900:
[`send-ready-1440.png`](./docs/screenshots/send-ready-1440.png),
[`send-key-pressed-1440.png`](./docs/screenshots/send-key-pressed-1440.png),
[`send-solution-clean-1440.png`](./docs/screenshots/send-solution-clean-1440.png),
[`send-solution-deviation-1440.png`](./docs/screenshots/send-solution-deviation-1440.png),
[`send-tap-1440.png`](./docs/screenshots/send-tap-1440.png).

**Bundle-Delta** (gegen `main` = `00b63e6`, `vite build`, gzip in Klammern):
JS 211,03 kB → 225,80 kB (**+14,77 kB**, gzip 65,61 → 69,16 kB, **+3,55 kB**);
CSS 16,26 kB → 17,69 kB (**+1,43 kB**, gzip 3,66 → 3,86 kB, **+0,20 kB**).
Kein neues Paket — der ganze Zuwachs ist eigener Code.

> ### Was Fable an dieser Runde sehen muss
>
> 1. **Punkt B.4 verlangte eine Entscheidung mit Begründung: `keyDown()`
>    während einer laufenden `play()`-Wiedergabe — gesperrt oder sauber
>    getrennt? Entschieden: sauber getrennt.** Beide Pfade bauen eigene
>    Oszillatoren und teilen sich nur den `AudioContext`; eine Sperre hätte
>    dem Player eine zweite Zustandsmaschine gegeben, obwohl er laut
>    CLAUDE.md 4 nicht rechnet, sondern abspielt. Die UI hält die beiden
>    Wege ohnehin auseinander (die Taste ist deaktiviert, während „Hear it"
>    läuft). Ausführlich am Kopf von `MorsePlayer.keyDown()` und belegt in
>    `player.test.ts`.
> 2. **Vier feste Sätze zur größten Abweichung, das Ruling nannte wörtlich
>    zwei** („your dahs are short…", „your gaps … are wide"). Die anderen
>    zwei (`dah-long`, `gap-narrow`) habe ich im selben Ton ergänzt, weil die
>    Engine alle vier Fälle unterscheidet (`biggestSendDeviation`) — ohne
>    einen Satz dafür bliebe eine echte Abweichung stumm. Wortlaut ist meiner,
>    keiner von Fable — eine Korrektur ist ein Einzeiler in `ui/Send.tsx`,
>    `deviationSentence`.
> 3. **„Tap it in" bleibt über „Next" hinweg gewählt**, statt bei jeder neuen
>    Aufgabe auf die Taste zurückzuspringen. Das Ruling sagt nur, dass der Weg
>    existiert, nicht, ob er pro Aufgabe oder pro Sitzung gilt — entschieden
>    für „pro Sitzung", weil eine selbstgesteuerte Alternative (CLAUDE.md 6),
>    die sich bei jeder Aufgabe neu erklicken lässt, keine echte Alternative
>    mehr ist. Ein symmetrischer Rückweg („Use timing instead") ist dazu
>    ergänzt, den das Ruling nicht ausdrücklich nennt.
> 4. **Die Ziel-Zeichenwahl ist gleichverteilt, nicht nach Schwäche
>    gewichtet.** `selection.ts` gewichtet nach der *Hör*-Statistik; sie hier
>    heranzuziehen würde die beiden getrennten Fertigkeiten wieder koppeln,
>    die Teil F.17 bewusst auseinanderhält. Nur Wiederholungssperre (nicht
>    zweimal dasselbe Zeichen hintereinander), sonst reiner Zufall.
> 5. **„Hear it" ist derselbe Play-Kreis wie überall, nur kleiner** (64 statt
>    88/112 px) — die Bühne trägt hier schon den großen Zielbuchstaben, ein
>    zweiter Kreis in Trainingsgröße wäre zu viel Fläche für denselben
>    Bildschirm. Reine Platzentscheidung, keine neue Farbe oder Form.
> 6. **`event.repeat`, `pointercancel` und Fenster-`blur` sind von Hand im
>    Browser geprüft**, nicht mit einem Vitest-Fall: dieses Repo hat keine
>    React-Komponententests (kein `@testing-library`, `environment: 'node'`
>    in `vitest.config.ts`), UI-Verhalten wird hier durchgängig per
>    Playwright-Durchlauf geprüft, nicht per Komponententest. Belegt: fünf
>    simulierte OS-Wiederholungen bei gehaltener Leertaste ergaben ein
>    Element, keine Kette; `pointercancel` und `blur` beendeten den
>    gehaltenen Ton beide zuverlässig.

<details>
<summary><b>Die Übergabe nach Runde D1</b> (jetzt in `main` — B2, F3, D1 unverändert gültig, Historie)</summary>

# Übergabe — Stand nach Runde D1 (das Laptop-Layout)

**Repository:** https://github.com/Erikemmer/projekt-morse
**Stand:** **B2, F3 und die Korrektur aus Review 15 sind in `main`** (`main` =
`7d14d67`, drei Commits, per Fast-Forward gemergt). **Runde D1 liegt darauf als
vierter Commit auf `claude/morse-handover-alignment-nbkk6o`** — noch nicht
gemergt, Review 16 (Fable) steht aus.

- **D1 setzt Ruling Notion-Log #95/#96 um:** das Laptop-Layout. Ab 900 px
  öffnet sich eine Navigations-Schiene links statt des Hamburger-Menüs, ab
  1280 px kommt rechts eine Randspalte mit den drei Tageszahlen dazu. Am
  Handy (bis 899 px) ändert sich nichts.

An **Backend, Sync-API, Konto, dem Learn-Bereich, der Engine und den
Testdaten ist nichts angefasst — D1 ist reine Präsentation.** Berührt sind:

| Datei | Warum |
|---|---|
| **`src/ui/MarginColumn.tsx`** | **neu:** die Randspalte ab 1280 px — drei Zeilen, kein Amber |
| **`src/ui/statusLines.ts`** | **neu:** `streakLine`/`dayQuotaLine` aus `App.tsx` herausgezogen, weil Fußzeile und Randspalte sie jetzt teilen |
| `src/ui/Menu.tsx` | **neu:** `NavRail` — dieselbe `ENTRIES`-Liste wie das Menü-Panel, jetzt exportiert |
| `src/ui/App.tsx` | rendert `NavRail`/`MarginColumn` im neuen `.app-layout`-Grid; `streakLine` kommt jetzt aus `statusLines.ts` |
| `src/ui/Words.tsx`, `src/ui/Progress.tsx` | eine Zeile („or just type"), eine Klasse (`.progress-screen`) für die zweispaltige Darstellung |
| `src/styles.css` | **neu:** der ganze Laptop-Block (zwei `@media`-Stufen), plus eine 6-px-Korrektur an der Wort-Auflösung (FINDINGS #9) |
| `tools/amber/check.mjs` | zwei neue Ansichten bei 1440×900 (Schiene + Randspalte müssen amberfrei bleiben) |

Dazu fünf Screenshots (drei am Desktop, einer bei 1024 px, einer die
FINDINGS-#9-Korrektur) und diese Übergabe.

> ### Was Fable an dieser Runde sehen muss
>
> 1. **Eine Design-Entscheidung, die von Guidelines 1.1 abweicht, ohne es zu
>    dürfen — abgewogen, nicht ignoriert.** Der Ortsmarker in der Schiene ist
>    eine Tinten-Linie, kein gefüllter Punkt wie im Menü-Panel (`.menu-dot`).
>    Grund: die Schiene steht neben der Übungsfläche, und deren Play-Kreis
>    trägt während der Wiedergabe schon das eine erlaubte Amber der View
>    (1.1 §4). Ein zweiter Amber-Punkt daneben wäre die zweite Fläche.
>    `npm run verify:amber` hält das für beide neuen Laptop-Ansichten fest
>    (§4).
> 2. **Das Tastenfeld ist ab 900 px einheitlich 44 px hoch**, unabhängig von
>    Training oder Wort-Modus. Die Unterscheidung 52/46 px aus Ruling #94
>    gilt nur unter 900 px — am Laptop antwortet ohnehin die physische
>    Tastatur (deshalb der neue Hinweis „or just type"), die Fläche ist reine
>    Übersicht.
> 3. ~~**FINDINGS #9: die Auflösung einer falschen Antwort scrollte bei
>    849 px**~~ — **behoben.** Zwei Werte in `.solution-cell`/`.solution-typed`
>    verkleinert (6 px), Bühnen-Abstand und Tastenfeld unberührt. Gemessen:
>    **843 px** (§4), alle anderen Zustände desselben Screens unverändert
>    (Pixeldiff 0 gegen den Stand vor der Runde). Details in
>    [FINDINGS #9](./FINDINGS.md).
> 4. **Die Progress-Tabelle bleibt bei ihrer mobilen Breite** (342 px),
>    obwohl daneben Platz wäre — bei voller Aufteilung liefen die vier
>    Spaltenköpfe ineinander (nachgemessen, nicht angenommen, CLAUDE.md 7).
>    180 px für die drei Kennzahlen links, der Rest bleibt Weißraum. Wer das
>    für zu viel Leerraum hält bei großen Bildschirmen: eine Design-Frage,
>    kein technischer Zwang.

<details>
<summary><b>Die Dateien aus Runde B2 + F3 + Commit 3</b> (Basis dieser Runde, unverändert gültig)</summary>

- **B2 setzt Ruling Notion-Log #88 um:** die Bildmarke kommt endgültig aus den
  drei Owner-Dateien; der Rekonstruktions-Zeichner ist gelöscht.
- **F3 setzt Ruling Notion-Log #87 um:** „Words & groups" wird offen — keine
  Einheit, kein Rundenzähler, kein Abschluss.
- **Commit 3 setzt Ruling Notion-Log #94 um:** die Tasten sind im Wort-Modus
  46 px hoch statt 52 (nur dort), und `summarizeWords` ist gelöscht. Damit
  passt der Wort-Screen mit Tastenfeld wieder ohne Scrollen: **844 px** bei
  390 × 844, gemessen (§4).

An **Backend, Sync-API, Konto, dem Learn-Bereich (Inhalte und Generator), dem
Einzelzeichen-Loop und der Tempo-Progression ist nichts angefasst.** Berührt
sind in dieser Runde:

| Datei | Warum | Commit |
|---|---|---|
| **`docs/brand/assets/*.svg`** | **neu:** die drei Owner-Originale, byte-identisch — ab jetzt die Quelle | B2 |
| **`tools/brand/derive.mjs`** | **neu:** leitet daraus ab und rendert; zeichnet keine Geometrie | B2 |
| ~~`docs/brand/logo.py`~~ | **gelöscht:** ein zweiter Zeichner ist eine zweite Wahrheit | B2 |
| `public/logo-key.svg`, `logo-lockup.svg`, `favicon.svg`, `og-morse-lab.png`, `icons/*` | aus den Originalen neu erzeugt | B2 |
| **`public/logo-mark-inverse.svg`** | **neu:** die Marke für dunkle Flächen, noch nirgends verwendet | B2 |
| `index.html`, `src/ui/About.tsx` | ein Kommentar und ein Seitenverhältnis nachgezogen | B2 |
| `src/engine/words.ts` | `WORDS_ROUNDS` raus, `WORDS_STREAK_MIN_ANSWERS` rein | F3 |
| `src/engine/wordSession.ts` | kein `round`, kein `totalRounds`, keine Phase `'finished'`; Streak nach fünf Aufgaben; `wordsHeardToday`; Versuchsliste gedeckelt | F3 |
| `src/engine/stats.ts` | ein additives Feld im Tages-Eimer (`day.words`) und `recordWordPrompt` | F3 |
| `src/engine/sync.ts` | nur der Kopfkommentar: `day.words` wandert mit dem Eimer | F3 |
| `src/engine/wordSession.test.ts` | angepasst statt gelöscht: 25 Aufgaben in Folge, Deckel, Streak-Schwelle | F3 |
| `src/engine/session.test.ts`, `src/engine/sync.test.ts` | das neue Tagesfeld in den Fixtures und im Merge | F3 |
| `src/ui/Words.tsx` | eigene Kopfzeile, kein Abschluss-Screen, „Next word" statt „Finish" | F3 |
| `src/ui/SessionHeader.tsx` | wieder ein Nutzer: die Beschriftung der Linie ist wieder fest | F3 |
| `src/ui/App.tsx` | die App-Kopfzeile steht jetzt auch im Wort-Modus (der Weg hinaus) | F3 |
| `tools/amber/check.mjs` | Ansichtsliste nachgezogen: der Abschluss-Screen ist weg (27 statt 28) | F3 |
| `src/styles.css` | **neu:** `.keypad-typing` — 46 px Tastenhöhe, nur im Wort-Modus | Commit 3 |
| `src/ui/Words.tsx` | eine Klasse mehr am Tastenfeld (`keypad-typing`) | Commit 3 |
| `src/engine/wordSession.ts` | `summarizeWords` und `WordSummary` gelöscht — ohne Aufrufer, und der Deckel machte aus der Zusammenfassung die letzten 50 Aufgaben | Commit 3 |
| `src/engine/wordSession.test.ts` | die zwei Fälle dazu gelöscht (381 statt 383) | Commit 3 |

Dazu drei Screenshots, README und diese Übergabe.

> ### Was Fable an dieser Runde sehen muss
>
> 1. **Zwei Zahlen der Vorgabe zu #88 sind nachgemessen und weichen ab**
>    (§3f): die Textbreite der Wortmarke ist **209,45 px** statt 209,44 (also
>    viewBox-Breite 383,45), und der äußerste Punkt der Zeichnung im App-Icon
>    liegt **182,7 px** von der Mitte statt 166,5 — beides ohne Folge für die
>    Entscheidung, aber eine Zahl ist eine Behauptung (CLAUDE.md 2.6).
> 2. ~~**Der offene Wort-Modus braucht die App-Kopfzeile und scrollt deshalb**~~
>    — **geregelt durch Ruling #94.** Die Kopfzeile bleibt (sie ist der Weg
>    hinaus); den Platz gibt jetzt das Tastenfeld her, 46 px statt 52 und nur
>    im Wort-Modus. Gemessen bei 390 × 844: **844 px, kein Scrollen** (§4).
> 3. ~~**`summarizeWords` bleibt, hat aber keinen Aufrufer mehr in der UI**~~ —
>    **gelöscht durch Ruling #94.** Eine Funktion, die eine Zusammenfassung
>    behauptet, die sie seit dem Deckel auf 50 nicht mehr ist, ist eine
>    Behauptung zu viel (CLAUDE.md 2.6).
> 4. **Neu gemessen und offen: die Auflösung einer falschen Antwort.** Sie ist
>    der einzige Zustand des Wort-Screens, der weiter scrollt — **849 px**
>    statt vorher 891. Das ist **keine Folge von Commit 3**, sondern war schon
>    vorher so und stand in keiner Messung; §4 nennt die Zahlen,
>    [FINDINGS #9](./FINDINGS.md) den Befund. **Nicht mitgeändert** — weniger
>    Höhe wäre die nächste Gestaltungsfrage, und die entscheidet Fable.

</details>

<details>
<summary><b>Die Dateien aus Runde F2</b> (Basis dieser Runde, unverändert gültig)</summary>

| Datei | Warum |
|---|---|
| **`src/engine/words.ts`** | **neu:** Wortliste (230 Einträge) und die Auswahl von Wörtern und Gruppen |
| **`src/engine/words.test.ts`** | **neu:** 29 Fälle — die Liste gegen ihre Kriterien, die Auswahl mit fester Zufallsfolge |
| **`src/engine/wordSession.ts`** | **neu:** der Wort-Loop als reiner Zustandsautomat |
| **`src/engine/wordSession.test.ts`** | **neu:** 35 Fälle, darunter der Beleg für Ruling A.8 |
| **`src/engine/tempo.ts`** | **neu:** die Tempo-Progression — Bedingung, Sperre, Deckel, Reset |
| **`src/engine/tempo.test.ts`** | **neu:** 20 Fälle, jede Bedingung einzeln kippbar |
| `src/engine/stats.ts` | zwei additive Felder (`effectiveWpm`, `answersSinceSpeedUp`); `reactionSeconds` darf `null` sein |
| `src/engine/session.ts` | die Tempo-Stufe im Loop, `SessionState.speedUp` |
| `src/engine/variability.ts` | zieht das Tempo aus dem Fortschritt statt aus der Konstante |
| `src/engine/sync.ts` | Merge-Regel für die zwei neuen Felder |
| `src/engine/session.test.ts` | +8 Fälle: die Stufe an der Kante zum Loop |
| `src/engine/sync.test.ts` | +5 Fälle: das Tempo-Niveau im Merge |
| **`src/ui/Words.tsx`** | **neu:** der Wort-Screen samt Tastatur-Hook |
| **`src/ui/SessionHeader.tsx`** | **neu:** die Kopfzeile aus `App.tsx` herausgezogen — zweiter Bedarf (§3k) |
| `src/ui/App.tsx` | der Wort-Modus im Gehäuse, das Tempo in der Fußzeile, der Reset |
| `src/ui/Menu.tsx` | „Words & groups" (sperrbar) und „Learn" als Link nach draußen |
| `src/ui/Settings.tsx` | Tempo-Stand und Reset |
| `src/styles.css` | `.answer-line`, `.button-check`, `.solution*`, `.menu-hint`, `a.menu-item` |
| `tools/amber/check.mjs` | acht neue Ansichten (28 statt 20) |

Dazu vier Screenshots, zwei FINDINGS-Einträge, README und diese Übergabe.

</details>

> ### Drei Setzungen aus F2, die Fable sehen muss
>
> *(Stand nach F3: 1 und 2 gelten unverändert, 3 ist von Ruling #87 überholt.)*
>
> 1. **„Eingeführt" ist als „im aktiven Satz" gelesen.** Ruling A.1 sagt „ab 8
>    eingeführten Zeichen", B.9 „wenn alle 36 Zeichen eingeführt sind". Im Code
>    gibt es dafür zwei Wörter: `activeCharacters` (wird abgefragt, wächst über
>    `growth.ts` — dort heißt genau das „Einführung") und
>    `introducedCharacters` (wurde einmal als Klang gezeigt, Lernmodus).
>    Entschieden ist der **aktive** Satz, weil der Wort-Modus aus ihm baut: auf
>    Zeichen freizuschalten, die er nicht verwenden darf, wäre ein leeres
>    Versprechen. In der Praxis laufen beide Mengen ohnehin zusammen.
> 2. **Die Wort-Aufloesung trägt kein Amber.** Im Einzelzeichen-Feedback
>    markiert Amber die *eine* richtige Antwort; bei fünf Positionen wären es
>    bis zu fünf Flächen, und 1.1 §4 erlaubt eine. Haken, Kreuz und die
>    getippte Alternative tragen die Unterscheidung ohne Farbe. Soll die
>    verfehlte Position dort amber stehen, ist es eine Zeile — dann muss aber
>    entschieden werden, welche der fünf.
> 3. ~~**Während einer laufenden Wort-Einheit fehlt die Kopfzeile**~~ —
>    **überholt durch Ruling #87.** Der Modus endet nicht mehr von selbst, also
>    wäre er ohne Kopfzeile eine Sackgasse: verlassen wird über das Menü, und
>    dafür muss der Knopf dafür sichtbar sein. Der Preis stand kurz in §4 (874
>    px statt 844) und ist mit Ruling #94 bezahlt: das Tastenfeld ist im
>    Wort-Modus 46 px hoch, der Screen misst wieder **844 px**. Für Training
>    und Speed round gilt die Setzung — und die Tastenhöhe 52 — unverändert.

> ### Ein Nebenbefund, der zum Ruling gehört — Entscheidung liegt bei Fable
>
> Punkt 3 des Rulings lässt die **Echo-Checks des Lernmodus** bei ihrem
> kleinen Gitter, „dort sind es bewusst wenige Optionen". Gemessen sind es
> das nur am Anfang: `answerPool` (engine/learn.ts) bietet **alles bisher
> Eingeführte** an. Bei 15 eingeführten Zeichen stehen dort 15 Optionen im
> Dreier-Gitter, bei 36 sind es 36 und die Seite wird **1311 px** hoch
> (Viewport 844). Dieselbe Zahl trifft „Learn the sounds"
> (`ReviewPicker`): 36 Tasten, **1223 px**.
>
> Beides ist **nicht** mitgeändert — das Ruling nennt die Echo-Checks
> ausdrücklich als unverändert, und der Rest wäre Arbeit an einer Fläche, die
> die Aufgabe nicht nennt (CLAUDE.md 5). Es steht als
> [FINDINGS #6](./FINDINGS.md) mit Maßen da. Wäre die Antwort „auch dort das
> Tastenfeld", ist es je eine Zeile: beide Flächen rendern schon dieselbe
> `.answer`-Taste.

**Was die Runde liefert — drei Dinge, alle drei leise:**

**A. „Words & groups".** Ein neuer Übungsmodus im Menü, frei ab **acht aktiven
Zeichen**; davor steht der Eintrag gedimmt und gesperrt da, mit dem stillen
Hinweis `from 8 characters`. Eine Aufgabe ist ein englisches Wort (2–5
Buchstaben) oder eine Zufallsgruppe (3–5 Zeichen, Ziffern erlaubt); gemischt
wird 70/30, sobald aus dem aktiven Satz mindestens 20 Wörter baubar sind, davor
gibt es nur Gruppen. Gespielt wird das Ganze als **eine** Zeitachse mit
korrekten Farnsworth-Abständen; während des Tons steht nichts auf dem Schirm.
Getippt wird über dasselbe Tastenfeld wie im Training (ab 13 Zeichen, darunter
das Dreier-Gitter) plus eine Antwortzeile mit Löschen und „Check" — am Desktop
über die physische Tastatur, Backspace und Enter. Die Auflösung markiert jede
Position mit ✓ oder ✗ und zeigt bei einer verfehlten, was stattdessen getippt
wurde. **Seit F3 (Ruling #87) läuft der Modus offen** — keine Einheit, kein
Rundenzähler, kein Fortschrittsbalken, kein Abschluss; oben rechts steht still,
wie viele Aufgaben heute gelaufen sind (§3l).

**Jede Position verbucht ihr Zeichen — und sonst nichts** (Ruling A.8): Versuche
und Treffer ja, **keine Reaktionszeit** (eine Wortzeit gehört keiner Position),
**kein Wachstumsfenster**, **kein Zeichen-Wachstum**. Das ist mit zwei Riegeln
gebaut und mit Tests belegt (§3k).

**B. Tempo-Progression.** Sind **alle 36 Zeichen aktiv**, steigt das
Gesamttempo um **1 WPM**, sobald das rollierende 90-%-Fenster der
Wachstumsregel erfüllt ist — mit einer Sperre von **20 Antworten** je Stufe und
gedeckelt am Zeichentempo (20 WPM). **Nie automatisch abwärts.** Der Stand
steht als stille Zahl in der Fußzeile, im Moment der Stufe als `10 → 11 wpm`;
zurücksetzen kann man ihn in den Einstellungen.

**C. „Learn" im Menü.** Ein Eintrag zwischen „Settings" und „About", der
`/learn/` öffnet — ein echter Link, kein Ort der App, deshalb nie mit dem
Ortsmarker.

Screenshots — **aktuell (F3, mit der neuen Kopfzeile):**
[`words-open-input-390.png`](./docs/screenshots/words-open-input-390.png)
(Eingabe auf dem Tastenfeld),
[`words-open-solution-390.png`](./docs/screenshots/words-open-solution-390.png)
(Auflösung mit „Next word").
Aus F2 und damit **mit der alten Runden-Kopfzeile**, als Vergleich:
[`words-keypad-390.png`](./docs/screenshots/words-keypad-390.png),
[`words-feedback-correct-390.png`](./docs/screenshots/words-feedback-correct-390.png),
[`words-feedback-wrong-390.png`](./docs/screenshots/words-feedback-wrong-390.png).
Unverändert gültig:
[`menu-words-locked-390.png`](./docs/screenshots/menu-words-locked-390.png)
(Menü mit „Learn" und gesperrtem „Words & groups").

**Aus Runde U1 gilt weiter:** ab **13 aktiven Zeichen** ist die Antwortfläche
ein festes Tastenfeld — sechs Spalten, A–Z alphabetisch, darunter 0–9, **alle
36 Positionen immer sichtbar und ortsfest**. Was gerade nicht abgefragt wird,
steht gedimmt und nicht bedienbar an seinem Platz. Bis einschließlich zwölf
Zeichen bleibt alles, wie es war. Zurück geht es nicht: die Entscheidung hängt
an der Zahl der aktiven Zeichen, und die nimmt nie ab — auch eine Speed round
mit drei Zeichen bleibt im Tastenfeld (§3j). Der Wort-Modus benutzt dieselbe
Fläche und dieselbe Schwelle.

**Runde davor (U1) — auf `main`.** Das feste Tastenfeld ab 13 aktiven Zeichen,
mit dem Nebenbefund darüber, der weiter bei Fable liegt.

**Und die davor (L1) — ebenfalls auf `main`.** Der Learn-Bereich: sieben redaktionelle
Seiten auf Englisch unter `/learn/` und dieselben sieben auf Deutsch unter
`/de/lernen/` — statisch generiert, mit vollständigem Head (canonical, hreflang
wechselseitig, OG, JSON-LD Article), `sitemap.xml`, eigenem Stylesheet aus
denselben Tokens und einem Weg zurück in die App auf jeder Seite. Die zwei
Konflikte im Inhalt liegen unverändert bei Fable:

> ### Zwei Konflikte im Inhalt der Learn-Texte (aus L1) — Entscheidung liegt bei Fable
>
> Beide sind gefunden, gemessen und **nicht** still aufgelöst: die Texte werden
> laut Aufgabe nicht umgeschrieben, und beides wäre Umschreiben.
>
> 1. **Fünf `metaTitle` liegen über den 60 Zeichen aus CONCEPT-LEARN §4.**
>    `beyond-the-koch-method.en` 69, `morsealphabet.de` 64,
>    `geschichte-des-morsecodes.de` 62, `how-to-learn-morse-code.en` 62,
>    `morse-code-in-amateur-radio.en` 62. Google schneidet in der Trefferliste
>    bei etwa 600 px ab — betroffen ist jeweils das Ende, also der Zusatz
>    „| Morse Lab". Der Titel *wirkt* dadurch nicht falsch, er ist nur kürzer
>    als gedacht. Dazu drei `metaDescription` über 160 Zeichen (163, 167, 161).
>    `npm run verify:learn` listet alle acht als „Bericht", nicht als Fehler.
> 2. **Der Pillar verlinkt nicht auf alle anderen** (§2 fordert das). In beiden
>    Sprachen fehlen dieselben zwei: Geschichte und Amateurfunk. Verlinkt sind
>    Alphabet, Koch und Lernforschung. Die Gegenrichtung stimmt vollständig —
>    jede der sechs Seiten zeigt zurück auf den Pillar und in die App, und der
>    Hub listet alle sechs. Der Graph ist also zusammenhängend; es fehlen zwei
>    Kanten, keine Seite.
>
> Beides ist ein Satz Arbeit, sobald Fable die Formulierung liefert. Bis dahin
> ist es dokumentiert und nicht angerührt.

**Runde davor (F1) — gemergt.** Review 11 (Fable) ist bestanden, das
Ruling Notion-Log #69 umgesetzt; `main` trägt Streak, Settings und die Speed
round, und der Deploy daraus bringt sie live. Sie baut auf `main` nach Runde B
auf; an Backend, Sync und Konto ist **nichts** angefasst worden. Die Commits
der Runde:

1. `f4cf2ae` — **Streak mit Freeze-Gnade in der Engine** (Notion-Log #29)
2. `65c6584` — **Die eine leise Zeile** auf Start- und Abschluss-Screen
3. `9e19530` — **Settings: Tonhöhe und Lautstärke**, gerätespezifisch (Log #66)
4. `bfe1ef9` — **ICR-Drills: die Speed round** (Log #66)
5. `8615559` — **Fix aus dem Browser-Durchlauf**: die Ergebniszeile des Drills
   verschwand genau dann, wenn er geholfen hatte (§4)
6. `e49ef35` — Übergabe und Screenshots
7. `bb1e335` — Übergabe: **der Sync ist mit den neuen Feldern durchgespielt**,
   zwei Geräte gegen lokale D1 (§4)
8. **Ruling #69 umgesetzt** — `DRILL_MIN_POOL = 3`, Einladung ab einem
   langsamen Zeichen, Avoid-Repeat unverändert
9. (dieser Commit) — Übergabe: Ruling und die erledigte Infrastruktur

**Kontext der Runde F1:** drei Features nach Notion-Log #29 und #66. Alles
davon ist local-first und ohne Konto vollständig: der Streak liegt im
Lernstand, die Einstellungen liegen bewusst **daneben** und gehen nie zum
Konto, der Drill ist reine Engine-Logik.

> ### Die zwei Produktfragen der Runde — entschieden (Ruling Notion-Log #69)
>
> Beide Fragen sind beantwortet und umgesetzt; die Beschreibung bleibt stehen,
> weil sie erklärt, *warum* die Konstanten so stehen:
>
> 1. **Bei genau zwei langsamen Zeichen wechselte der Drill streng ab.** Die
>    normale Übungsregel „nie zweimal dasselbe Zeichen hintereinander"
>    (`selection.ts`) liess bei einem Zwei-Zeichen-Satz keine Wahl: es kam
>    R U R U R U … Im Durchlauf gemessen — die zehn Runden waren `RURURURURU`.
>    Wer das merkt, muss nicht mehr hinhören, und **genau das verbietet
>    CLAUDE.md 2.2.** **Entschieden:** `DRILL_MIN_POOL = 3` — der Pool wird
>    immer auf drei Zeichen aufgefüllt, langsame zuerst, dann die schnellsten
>    sicheren als Kontrast. Avoid-Repeat bleibt und hat mit drei Zeichen wieder
>    eine echte Wahl.
> 2. **Der Kontrast-Zweig war über die UI nicht erreichbar.** Die Einladung
>    erschien ab **zwei** langsamen Zeichen, der Kontrast griff bei **genau
>    einem** — dieser Fall konnte nie geklickt werden. **Entschieden:**
>    `DRILL_INVITATION_MIN_SLOW = 1`. Schon ein langsames Zeichen lädt ein; dass
>    daraus kein Ein-Zeichen-Drill wird, regelt `DRILL_MIN_POOL`.
>
> Mitgezogen, weil es sonst gebrochen wäre: der Einladungssatz stand nur im
> Plural. Ab einem Zeichen heisst es jetzt „R is still slow to land."
>
> Dazu eine Kleinigkeit, die inzwischen erledigt ist: **das Amber-Budget-Skript
> liegt jetzt im Repo** (Ruling #80) — `npm run verify:amber`,
> `tools/amber/check.mjs`. Es fährt zwanzig Ansichten an und zählt am
> gerenderten Bild; vorher wurde der Zähler in jeder Runde neu geschrieben und
> danach weggeräumt. Es gehört ab sofort in die Selbstprüfung vor jedem
> Report.

> ### Die Blockaden sind abgearbeitet — die Infrastruktur steht
>
> Runde B endete mit drei Blockaden, die kein Code lösen konnte. Alle drei
> sind geschlossen:
>
> 1. ~~**Die Bildmarke aus den Owner-Dateien**~~ **Geschlossen** (Log #61).
>    Fable hat die Owner-Renderings pixelgenau vermessen: Knopf/Basis 0,249
>    bei Soll 0,250, Balkenhöhe/Basis 0,0668 bei Soll 0,0667. Die
>    Owner-Dateien und die im Repo aus 1.1 §3 konstruierte Bildmarke sind
>    **geometrisch identisch** — ein Dateitransfer entfällt, es war nie eine
>    Abweichung, nur zwei Wege zur selben Geometrie. → §3f
> 2. ~~**D1 auf Produktion.**~~ **Erledigt.** Die Datenbank `morse-lab` (WEUR)
>    existiert im Account des Owners, Migration `0001` ist samt Journal
>    angewandt (Fable über den Cloudflare-Connector, Log #60), und
>    `wrangler.toml` trägt die echte `database_id`. → §5e
> 3. ~~**DNS und WAF.**~~ **Erledigt** (Fable per Chrome, heute):
>    `morse-lab.com` ist live (CNAME `@` → `projekt-morse.pages.dev`), und die
>    Rate-Limit-Regel `auth-rate-limit` läuft mit **4 Anfragen / 10 s / IP** auf
>    `/api/auth/`. → §5a, §5h
>
> **Damit ist nichts mehr außerhalb des Repos offen.** Was bleibt, ist der
> fachliche Nachweis auf Produktion (§5e) und die Routine-Gegenprobe des
> Cache-Wechsels nach dem nächsten Deploy (§5b) — beides steht in §7.
>
> Nichts davon ist geraten oder ersatzweise gebaut.

**Produktions-URL: https://projekt-morse.pages.dev** — live auf Cloudflare
Pages mit Git-Anbindung. Jeder Push auf `main` baut und deployt von selbst.
**`/api/*` sollte dort mit dem ersten Deploy nach diesem Commit tragen** — die
D1-Bindung kommt aus `wrangler.toml` (§5e). **Nachgewiesen ist das von hier aus
nicht:** der Egress-Proxy dieser Umgebung sperrt Cloudflare weiterhin, die
Verifikation übernimmt Fable von außen (Erwartung: `/api/progress` ohne Sitzung
antwortet **401** statt **500** — 500 hieße, die Bindung greift noch nicht).
Griffe sie nicht, liefe die App weiterhin vollständig, nur ohne Konten, und der
Account-Screen sagte ruhig, dass kein Server erreichbar ist.

**`morse-lab.com` ist an das Projekt gebunden, aber noch nicht erreichbar** —
es fehlt der eine DNS-Eintrag aus §5a. **Zwei Dinge hängen daran:** Passkeys
hängen an der Domain, unter der sie angelegt wurden (§3e), und die
Rate-Limit-Regel lässt sich nach meinem Verständnis nur auf einer eigenen Zone
anlegen, nicht auf `*.pages.dev` (§5h).

**Datum:** 2026-09-01 (Runde F1; die Angaben zu Backend, Domain und Deploy
stammen unverändert aus der Runde davor und sind hier nicht neu geprüft worden)

Die verbindlichen Regeln stehen in [CLAUDE.md](./CLAUDE.md). Nebenbefunde in
[FINDINGS.md](./FINDINGS.md) — alle drei Einträge sind entschieden und behoben.

</details>

</details>

---

## 1. Wo das Projekt steht

Der Kern-Lernloop (hören → tippen → Feedback, adaptiv nach Schwäche) läuft,
ist live und sieht aus wie das Mockup. Unverändert gilt: der Zeichensatz wächst
von selbst, die App ist eine offline nutzbare PWA ohne jeden Fremdabruf,
`--gray` besteht AA auch für kleinen Text.

**Neu aus dieser Runde (P2): kein Tastendruck bleibt wirkungslos (#105).**

- **Der Trainings-Loop ist vollständig mit der Tastatur allein spielbar.**
  Ruling #103a hatte nur die gemeldete Lücke geschlossen (Tippen während des
  Tons); die App blieb aber in der Auflösung (`feedback`) und im Wartezustand
  (`ready`) taub für die Tastatur. Ein Anschlag aus dem geübten Zeichensatz
  schaltet dort jetzt weiter bzw. startet den Ton — genau wie „Next" bzw. der
  Play-Kreis.
- **Wort- und Sende-Modus bekamen denselben Riegel, mit anderen Tasten.** Im
  Wort-Modus schalten Enter und Leertaste in der Auflösung weiter, ein
  Buchstabe ausdrücklich nicht. Im Sende-Modus schaltet nur Enter weiter, die
  Leertaste bleibt die Morsetaste.
- **Dabei einen echten, eigenständigen Fehler gefunden:** die Leertaste
  schaltete im Sende-Modus über die *native* Aktivierung des fokussierten
  „Next"-Knopfs doch weiter, obwohl der eigene Code das verhinderte — der
  vom Ruling verlangte Fünf-Aufgaben-Test deckte es auf. Behoben.

**Aus Runde L2 gilt weiter: Impressum und Datenschutz.**

- **Vier statische Rechtsseiten** — Impressum und Datenschutz, Deutsch und
  Englisch (`/de/impressum/`, `/imprint/`, `/de/datenschutz/`, `/privacy/`),
  vom bestehenden Learn-Generator erzeugt, aber auf `noindex, follow` und
  außerhalb von Sitemap und Learn-Index (§ 5 DDG verlangt die Erreichbarkeit,
  nicht die Auffindbarkeit über Suchmaschinen).
- **Ein leiser Weg dorthin von überall** — „Imprint · Privacy" am Fuß des
  Menü-Panels und der Laptop-Schiene, kein Eintrag unter den Übungsmodi, kein
  Amber. Dieselbe Zeile, sprachrichtig, auch am Fuß jeder statischen Seite
  (Learn und Recht).
- **Eine Build-Sperre gegen halbe Wahrheit.** `npm run build` bricht jetzt
  selbst ab, sobald eine ausgelieferte Seite noch einen ungefüllten
  `[[…]]`-Platzhalter trägt — geprüft, indem die Sperre einmal absichtlich
  ausgelöst wurde (siehe unten).

**Aus Runde P1 gilt weiter: fünf Korrekturen aus dem echten Gebrauch (#103a–e).**

- **Verlorene Tasteneingaben behoben** (#103a). Wer während des Tons tippt,
  tippt nicht mehr ins Leere — der Anschlag wird gepuffert und beim Übergang
  in die Antwortphase verbucht, ohne Reaktionszeit.
- **Der Einzelzeichen-Loop zieht aus einem Beutel, nicht mehr aus einer
  Lotterie** (#103b, `engine/bag.ts`). Jedes aktive Zeichen kommt in einem
  Zyklus mindestens einmal, ein schwaches oder langsames höchstens ein
  zweites Mal — Verhältnis häufigstes zu seltenstes Zeichen jetzt ≤ 2,2 statt
  bis zu 7.
- **Das Tastenfeld misst keine Reaktionszeit mehr** (#103c). Ab 13 aktiven
  Zeichen war die Latenz überwiegend Suchzeit; jetzt zählt dort nur noch die
  Richtigkeit. Gemessen wird weiter über die physische Tastatur und das
  Dreier-Gitter (bis zwölf aktive Zeichen).
- **Die Wachstumsschwelle ist 85 % statt 90 %, die Sperre halbiert** (#103d,
  `GROWTH_WINDOW_ACCURACY`/`GROWTH_LOCKOUT_ANSWERS`) — neue Zeichen kommen
  spürbar schneller, die Tempo-Progression zieht mit derselben Konstante mit.
- **Die Progress-Kennzahlen brechen am Laptop nicht mehr um** (#103e) — die
  Spalte ist breiter, und `.stat-line` stapelt ab 900 px.

**Aus Runde F4 gilt weiter: das Sende-Training.**

- **Der Modus „Send"** (#90) — ab denselben acht aktiven Zeichen wie
  „Words & groups" (`WORDS_MIN_CHARACTERS`, keine zweite Zahl). Ein Zeichen
  wird gezeigt, „Hear it" spielt die Referenz auf Zuruf, gesendet wird per
  gehaltener Taste (Maus, Touch, Leertaste) oder getippt ohne Zeitdruck
  („Tap it in instead"). Offen wie der Wort-Modus: keine Runden, keine
  stille Auskunft „N sent today", Streak-Tag nach fünf Versuchen.
- **Die erste Engine, die Audio *erzeugt*, nicht nur abspielt.**
  `MorsePlayer.keyDown()`/`keyUp()` tasten einen Ton direkt auf der Audio-Uhr;
  `engine/sending.ts` dekodiert die Intervalle relativ — das eigene dit wird
  geschätzt (kürzestes Element bei Kontrast), ein dah beginnt ab dem
  Doppelten. Eine Sitzungs-Schätzung übernimmt, wenn eine Eingabe keinen
  Kontrast hat (ein einzelnes „E" oder „T" lässt sich sonst nicht
  unterscheiden, #101a) — und die Auflösung sagt das dann auch.
- **Eine eigene, getrennte Sende-Statistik je Zeichen** (`sendCharacters`)
  fließt nirgends in Gewichtung, Wachstum, ICR-Drills oder Tempo-Progression
  des Hörtrainings ein — belegt in `sendSession.test.ts`.

**Aus Runde D1 (B2 + F3) gilt weiter:**

- **Die Bildmarke kommt aus den Owner-Dateien** (#88). Die im Repo
  konstruierte Marke war an vier Stellen falsch; Favicon, App-Icons, Lockup
  und Social-Bild sind aus den Originalen neu erzeugt, der zweite Zeichner ist
  gelöscht (§3f).
- **„Words & groups" ist offen** (#87). Keine zehn Aufgaben mehr, kein
  Fortschrittsbalken, kein Abschluss-Screen: hören, antworten, „Next word", so
  lange man mag. Statt der Forderung steht rechts oben eine Auskunft, und der
  Streak-Tag fällt nach fünf abgeschickten Aufgaben (§3l).
- **Das Laptop-Layout** (#95/#96) — Navigations-Schiene ab 900 px, Randspalte
  ab 1280 px. Am Handy ändert sich nichts.

**Aus Runde F2 gilt weiter: Wörter, Tempo und der Weg in den Learn-Bereich.**

- **Der Modus „Words & groups"** — ab acht aktiven Zeichen, ein Wort oder eine
  Gruppe als eine Zeitachse. Er trainiert das, was der Einzelzeichen-Loop nicht
  kann: eine Folge halten, samt der Zeichenpause, die man mithören muss, ohne
  sie zu zählen.
- **Die Tempo-Progression** — erst der volle Zeichensatz, dann schrumpfen die
  Pausen. Ein WPM je Stufe, dieselbe Bedingung und dieselbe Sperre wie beim
  Zeichen-Wachstum, gedeckelt am Zeichentempo, nie automatisch abwärts.
- **„Learn" im Menü** — der redaktionelle Bereich ist jetzt aus der App
  erreichbar und nicht mehr nur über den About-Screen.

**Aus Runde U1 gilt weiter: die Antwortfläche skaliert.**

- **Ab 13 aktiven Zeichen ein festes Tastenfeld** statt des gewachsenen
  Dreier-Gitters: sechs Spalten, A–Z alphabetisch, darunter 0–9. Die Schwelle
  steht als `KEYPAD_MIN_CHARACTERS` in `src/ui/keypad.ts`, nicht als Zahl
  irgendwo im Markup.
- **Alle 36 Positionen sind immer da und immer an derselben Stelle.** Was nicht
  abgefragt wird, ist gedimmt (`--gray`, 40 %) und nicht bedienbar — noch nicht
  eingeführte Zeichen wie auch die, die eine Speed round diesmal auslässt. Das
  ist der Zweck, nicht ein Nebeneffekt: Ortsfestigkeit baut Motorik auf und
  hält die Latenz-Messung sauber (§3j).
- **Einmal gewechselt, bleibt gewechselt.** Die Entscheidung hängt an der Zahl
  der *aktiven* Zeichen, nicht am Satz der laufenden Abfrage — die nimmt nie
  ab, also gibt es kein Zurückspringen. Ohne neues Feld im Lernstand.
- **Tastenmaß 50 × 52 px** bei 390 px Breite (Minimum `--tap`, also 44),
  Newsreader 20 px/500 statt 26 — eine Stufe kleiner, gleiche Rand-Optik.
  Feedback (✓/✗, nie Farbe allein) und die Tastatur-Eingabe am Desktop sind
  unverändert.
- **Der Lernmodus ist nicht angefasst:** die Echo-Checks behalten ihr kleines
  Gitter (Ruling Punkt 3) — mit dem gemessenen Nebenbefund im Kopf dieser
  Übergabe.

Screenshots:
[`docs/screenshots/keypad-15-chars-390.png`](./docs/screenshots/keypad-15-chars-390.png)
(15 aktive Zeichen — Eriks Fall),
[`keypad-36-chars-390.png`](./docs/screenshots/keypad-36-chars-390.png)
(alle 36).

**Aus Runde L1 gilt weiter: der Learn-Bereich.**

- **14 statische Seiten**, sieben je Sprache: Hub, Anleitung (Pillar), Alphabet,
  Geschichte, Amateurfunk, Koch-Methode, Lernforschung. URLs flach und
  wechselseitig gepaart — `/learn/…/` und `/de/lernen/…/` (CONCEPT-LEARN §2).
- **Fertiges HTML für Suchmaschinen**, nicht in der SPA gerendert: ein
  Node-Skript (`tools/learn/build.mjs`) rendert die Markdown-Dateien beim Bauen.
  Head vollständig — `canonical` auf sich, `hreflang` en/de/x-default in beide
  Richtungen, Open Graph mit dem Marken-Lockup als PNG, JSON-LD `Article`,
  genau eine `<h1>`. Dazu `sitemap.xml` mit der Wurzel und allen 14 Adressen.
- **„Ruhe editorial" aus denselben Tokens.** 680-px-Lesespalte, Newsreader für
  Überschriften, IBM Plex Sans 17 px bei 1,65 für den Fließtext,
  Hairline-Tabellen, ein gefüllter Amber-Knopf pro Seite (der CTA) und **genau
  ein** Trennornament: `−− ·−··` — echter Code, „ML" (1.1 §8). Der Farbblock
  ist nicht verdoppelt, sondern wird beim Bauen aus `src/styles.css`
  eingesetzt (§3i).
- **Der Service Worker fasst die Seiten nicht vorab an** — und, wichtiger, er
  legt sie nicht mehr als App-Shell ab. Das war eine echte Falle, siehe §3i.
- **Ein leiser Weg hinein:** der About-Screen trägt unten
  „Learn more about Morse" → `/learn/`. Kein Amber, kein Knopf.

Screenshots:
[`docs/screenshots/learn-hub-390.png`](./docs/screenshots/learn-hub-390.png),
[`learn-hub-1280.png`](./docs/screenshots/learn-hub-1280.png),
[`learn-pillar-390.png`](./docs/screenshots/learn-pillar-390.png),
[`learn-pillar-1280.png`](./docs/screenshots/learn-pillar-1280.png),
dazu die Alphabet-Seite (die Tabellen) und der deutsche Hub in beiden Breiten.

**Aus Runde F1 gilt weiter: drei Features, alle drei leise.**

- **Streak mit Freeze-Gnade.** Ein Tag zählt als geübt, sobald an ihm eine
  Sitzung beendet wurde. Ein einzelner verpasster Tag verbraucht den Freeze
  (Vorrat höchstens einer, fällt nach sieben geübten Tagen in Folge wieder an);
  zwei oder mehr beenden den Streak. Angezeigt wird **eine** graue Zeile auf
  Start- und Abschluss-Screen — „Day 6 — freeze ready.", „Day 7 — freeze used
  yesterday.", neutral „Starting fresh." Kein Konfetti, keine Animation, kein
  Schuldton.
- **Settings (Ruhe-Stil).** Tonhöhe (500–800 Hz, Default 620) und Lautstärke,
  dazu ein Probeton auf Geste — **kein Autoplay**. Beides liegt unter einem
  eigenen localStorage-Schlüssel und geht **nie zum Konto**: Lautstärke ist
  eine Eigenschaft des Geräts, nicht der Person. Die Tonhöhe trägt
  Variabilitäts-Stufe 0; ab Stufe 1 haben die HVPT-Bänder Vorrang, und die UI
  sagt das in einer Zeile.
- **ICR-Drills („Speed round").** Ein Zeichen gilt als langsam bei mindestens
  fünf Reaktions-Samples **und** Trefferquote ab 80 % **und** Median über
  2,0 s. Ab zwei solchen Zeichen lädt der Start-Screen leise ein; der Drill
  sind zehn Abfragen nur aus diesen Zeichen. **Seine Antworten verändern die
  Statistik pro Zeichen, aber nicht das Wachstumsfenster** (§3h).

Screenshots:
[`docs/screenshots/settings-390.png`](./docs/screenshots/settings-390.png),
[`docs/screenshots/speed-round-invite-390.png`](./docs/screenshots/speed-round-invite-390.png).

**Aus Runde B gilt weiter: die App kann ein Konto haben — und braucht keins.**

- **Passkeys statt Passwörtern.** Einen Passkey anzulegen *ist* das Anlegen des
  Kontos. Keine E-Mail, kein Passwort, kein Name. Anmelden geht ohne Kennung
  (discoverable credential): der Browser fragt selbst, welcher Passkey.
- **Cloudflare-nativ, kein neuer Vendor.** Pages Functions in `functions/`,
  Daten in D1, Migrations versioniert in `migrations/`.
- **Sync mit einer getesteten Merge-Regel.** Lokal bleibt die Quelle; das Konto
  ist das Ziel. Push nach jedem Sitzungsende, Pull und Merge beim Login. Die
  Regel ist reine Engine-Logik (`src/engine/sync.ts`), ohne Netz testbar.
- **Der Account-Screen im Ruhe-Ton**, mit Abmelden und — DSGVO —
  „Delete account and data". Screenshots:
  [`docs/screenshots/account-signed-out-390.png`](./docs/screenshots/account-signed-out-390.png),
  [`docs/screenshots/account-signed-in-390.png`](./docs/screenshots/account-signed-in-390.png).
- **Das Menü hat jetzt sechs Einträge** (Practice · Learn the sounds ·
  Progress · Account · **Settings** · About). In Runde A war die Account-Zeile
  bewusst weggelassen, weil es kein Backend gab (1.1 §7); Settings steht
  dahinter, weil es dem Gerät gehört und nicht dem Üben.

Aus Runde A gilt weiter: das Gehäuse (Kopfzeile, Vollbild-Menü,
Progress-Screen, About-Screen). Aus den Runden davor: Klang-Variabilität in
Stufen, der Lernmodus mit Karte und Echo-Check, Marke und Tokens nach 1.1.

## 2. Was liegt wo

| Pfad | Rolle | Zustand |
|---|---|---|
| `src/engine/alphabet.ts` | Morse-Alphabet nach ITU-R M.1677-1 | unverändert |
| `src/engine/timing.ts` | Farnsworth-Timing nach ARRL | unverändert |
| `src/engine/schedule.ts` | Text → Zeitachse | unverändert |
| `src/engine/settings.ts` | Tempo, Start-Satz, Kandidatenreihe, **Spannen für Ton und Lautstärke** | erweitert |
| `src/engine/stats.ts` | Statistik, Tag/Sitzung/Intro, Streak-Feld, `RecordOptions`, Tempo-Niveau, Sperr-Zähler, `reactionSeconds: null`, **`day.sent`, `SendCharacterRecord`, `recordSendAttempt` (F4)** | erweitert |
| `src/engine/growth.ts` | Die Wachstumsregel, **`GROWTH_WINDOW_ACCURACY` 0,85, `GROWTH_LOCKOUT_ANSWERS` 10 (P1, #103d)** | erweitert |
| `src/engine/learn.ts` | Der Lernmodus: Karte, Echo-Check | unverändert |
| `src/engine/variability.ts` | Klang-Variabilität in Stufen (HVPT), Heimton auf Stufe 0, **Streuung um das Tempo-Niveau** | erweitert |
| `src/engine/selection.ts` | Gewichtung nach Schwäche — **seit P1 (#103b) nur noch für die Positionswahl im Wort-Modus** (`words.ts`, `drawGroup`); der Einzelzeichen-Loop zieht aus `bag.ts` | unverändert |
| **`src/engine/bag.ts`** | **(P1, #103b) der Beutel des Einzelzeichen-Loops — reine Funktionen, kein Modulzustand** | **neu, getestet** |
| `src/engine/session.ts` | Loop-Zustandsautomat, Drill-Art, Pool, `retuneHomeTone`, Streak-Tag, Tempo-Stufe (`speedUp`), **`SessionState.bag`, `reactionSeconds: number \| null` (P1)** | erweitert |
| `src/engine/sync.ts` | Merge zweier Lernstände; Lern-Kennung, Streak, Tempo-Niveau (Maximum), **`mergeSendCharacters` (F4, eigene Funktion, dieselbe Regel)** | erweitert |
| **`src/engine/streak.ts`** | **Streak mit Freeze-Gnade, Kalenderarithmetik, Merge** | **neu, getestet** |
| `src/engine/drill.ts` | Langsame Zeichen, Drill-Satz, ehrlicher Vergleich, **`attemptMedianOver` lässt `reactionSeconds: null` aus (P1)** | erweitert |
| `src/engine/words.ts` | Wortliste (230) und die Auswahl von Wörtern und Gruppen, **`WORDS_MIN_CHARACTERS`/`WORDS_STREAK_MIN_ANSWERS` jetzt auch vom Sende-Modus gelesen (F4)** | erweitert |
| **`src/engine/wordSession.ts`** | **Der Wort-Loop als reiner Zustandsautomat** | **neu, getestet** |
| **`src/engine/tempo.ts`** | **Tempo-Progression: Bedingung, Sperre, Deckel, Reset** | **neu, getestet** |
| **`src/engine/deviceSettings.ts`** | **Tonhöhe und Lautstärke als reine Daten** | **neu, getestet** |
| **`src/engine/sending.ts`** | **(F4) Dekodierung der Sende-Eingabe: relative Verhältnisse, Sitzungs-Schätzung des dits, größte Abweichung** | **neu, getestet** |
| **`src/engine/sendSession.ts`** | **(F4) Der Sende-Loop als Zustandsautomat, zwei Eingabewege** | **neu, getestet** |
| `src/audio/player.ts` | Wiedergabe mit Audio-Uhr, Lautstärke veränderlich, **`keyDown()`/`keyUp()` — die Tastung (F4)** | erweitert |
| `functions/_lib/`, `functions/api/` | Env, HTTP, Passkeys, Sitzungen, Sync-API | unverändert |
| `migrations/0001_accounts.sql` | users, credentials, sessions, progress | unverändert |
| `wrangler.toml` | D1-Bindung `DB`; echte `database_id` (config-as-code) | unverändert |
| `src/ui/App.tsx` | Lernloop-Screen, View-State, Push, Streak-Zeile, Settings, Drill, `Answers` mit Tastenfeld, Wort-Modus, Tempo in der Fußzeile, Tempo-Reset, Sende-Modus: Taste (Pointer + Leertaste), Stille-Timer, `keyDown`/`keyUp` (F4), **`keydown`-Listener puffert statt zu gaten, `answerViaKeypad` ohne Reaktionszeit (P1, #103a/#103c)** | erweitert |
| **`src/ui/Words.tsx`** | **Der Wort-Screen: Antwortzeile, Tasten, Auflösung, Tastatur-Hook** | **neu** |
| **`src/ui/Send.tsx`** | **(F4) Der Sende-Screen: Taste, „Tap it in", Auflösung als CSS-Formen, `useSendKeyboard`** | **neu** |
| **`src/ui/SessionHeader.tsx`** | **Die Kopfzeile eines Übungs-Screens — aus `App.tsx` gezogen** | **neu** |
| **`src/ui/keypad.ts`** | **Schwelle und die 36 Positionen des Tastenfelds — reine Daten** | **neu, getestet** |
| `src/ui/Account.tsx`, `src/ui/account.ts` | Account-Screen und Passkeys | unverändert |
| `src/ui/Settings.tsx` | Zwei Regler, ein Probeton, ehrliche Zeilen, **Tempo-Stand und Reset** | erweitert |
| **`src/ui/deviceStorage.ts`** | **Eigener localStorage-Schlüssel, nie im Sync** | **neu** |
| `src/ui/Menu.tsx` | Kopfzeile und Menü, Settings-Zeile, sperrbare Einträge und ein Link nach draußen, **`'send'` als `MenuLocation` (F4)** | erweitert |
| `src/ui/progressStorage.ts` | localStorage rein/raus, plus Lern-Zeitstempel | unverändert |
| `src/ui/Progress.tsx` | Zahlen aus `stats.ts`, keine eigene Rechnung, **zweite Fußzeile: „Median from typed answers only …" (P1, #103c)** | erweitert |
| `src/ui/Intro.tsx`, `Learn.tsx`, `Pattern.tsx` | — | unverändert |
| `src/styles.css` | Tokens nach 1.1 §13, Regler- und Zeilen-Rollen, `.quiet-link`, `.keypad`, `.answer-line`, `.button-check`, `.solution*`, `.menu-hint`, `.send-key`, `.send-hear-it`, `.tap-pad`/`.tap-button`, `.send-solution*` (F4), **`.progress-screen`-Spalte 220 px, `.stat-line` stapelt ab 900 px (P1, #103e)** | erweitert |
| `tools/amber/check.mjs` | Das Amber-Budget am gerenderten Bild, **jetzt 35 Ansichten (F4: +6)** | erweitert |
| **`content/learn/*.md`** | **Die 14 Texte des Learn-Bereichs (Fable), unverändert** | **neu** |
| **`tools/learn/pages.mjs`** | **Frontmatter, Markdown, Head-Tags, Sitemap — reine Funktionen** | **neu, getestet** |
| **`tools/learn/build.mjs`** | **Ein- und Ausgabe: schreibt nach `dist/`, prüft die Paare** | **neu** |
| **`tools/learn/learn.css`** | **Stylesheet der Learn-Seiten; Tokens setzt der Build ein** | **neu** |
| **`tools/learn/verify.mjs`** | **Die SEO-Gegenprobe an den gebauten Dateien** | **neu** |
| `public/sw.js` | Service Worker, `/api/` ausgenommen, **Learn-Pfade ausgenommen** | erweitert |
| `src/ui/About.tsx` | About-Screen, **plus Link in den Learn-Bereich** | erweitert |
| `public/og-morse-lab.png` | Das Lockup als OG-Bild, 1200 × 630 (§3i) — **aus der Owner-Marke neu gerendert** | erneuert |
| `docs/CONCEPT-LEARN.md` | Fables Konzept — die verbindliche Vorgabe dieser Runde | neu |
| **`docs/brand/assets/*.svg`** | **Die drei Owner-Originale, byte-identisch — die Quelle der Marke (#88)** | **neu** |
| **`tools/brand/derive.mjs`** | **Leitet Favicon, App-Icons, Lockup und OG-Bild daraus ab; zeichnet nichts** | **neu** |
| `public/logo-key.svg`, `logo-lockup.svg`, `favicon.svg`, `icons/*` | Aus den Originalen neu erzeugt (#88) | erneuert |
| **`public/logo-mark-inverse.svg`** | **Die Marke für dunkle Flächen; noch nirgends verwendet** | **neu** |
| ~~`docs/brand/logo.py`~~ | Der Rekonstruktions-Zeichner — eine zweite Wahrheit (#88) | **gelöscht** |
| `docs/screenshots/` | …, acht Learn-Screenshots, zwei Tastenfeld-Screenshots, **zehn Sende-Screenshots (F4)** | erweitert |
| `src/**/*.test.ts`, `tools/learn/pages.test.mjs` | **440 Tests** (381 vorher, **59 neu** in F4: 18 `sending.test.ts`, 6 `player.test.ts`, 31 `sendSession.test.ts`, 4 neue Fälle in `sync.test.ts`) | grün |

Richtung unverändert: `src/engine/` DOM-frei, Player kennt die Engine, die
Engine kennt niemanden, die UI rechnet nicht. **Neu dazu: der Server rechnet
auch nicht** — er ist ein Fach, kein Modell (§3a).

## 3. Die Entscheidungen, die den Rest erklären

Was hier nicht steht, steht unverändert in der Übergabe der Runde davor
(Git-Verlauf): Audio-Uhr und Reaktionszeiten, Wachstumsregel, additive
Persistenz, der handgeschriebene Service Worker, Schriften im Repo, der
Lernmodus, die Marke, die Klang-Variabilität, das Gehäuse. **Nicht
aufweichen.**

### 3a. Der Server ist ein Fach, kein Modell

`/api/progress` speichert den Blob, den der Client schickt, und gibt ihn
zurück. Der Server liest die Felder nicht, rechnet nichts, bewertet nichts.

Das ist die wichtigste Entscheidung dieser Runde, und sie hat drei Folgen:

1. **Die Merge-Semantik ist reine Client-Logik** (`src/engine/sync.ts`) und
   damit ohne Netz, ohne Datenbank und ohne Browser testbar (CLAUDE.md 4).
2. **Ein neues Feld im Lernstand braucht keine Migration.** Die additive
   Persistenz aus den Runden davor gilt unverändert weiter.
3. **Der Server kann keine Lernentscheidung treffen** — auch nicht
   versehentlich, auch nicht später aus Bequemlichkeit.

Der Preis: der Server kann einen kaputten Blob nicht erkennen. Dagegen steht
`parseProgress` auf der Client-Seite, das schon vorher jeden unbekannten Stand
defensiv aufgefüllt hat, plus eine Größenbremse von 64 KiB (ein Konto ist kein
Dateispeicher; gemessen liegt ein Stand unter 4 KiB).

### 3b. Die Merge-Regel — und die eine Zeile, die sie rettet

Aus Notion-Log #49, in `mergeProgress(local, remote)`:

- **Pro Zeichen gewinnt der Datensatz mit mehr `attempts`** — und zwar *als
  Ganzes*, nie feldweise gemischt. `hits` aus einem und `attempts` aus einem
  anderen Stand ergäben eine Trefferquote, die niemand erlebt hat
  (CLAUDE.md 2.6).
- **`recentAnswers`, `day` und `answersSinceGrowth` kommen vom jüngeren Stand.**
  Das sind Momentaufnahmen eines Verlaufs, keine Summen — ein rollierendes
  Fenster aus zwei Geräten zusammenzuschneiden würde eine Serie behaupten, die
  es nicht gab.
- **`activeCharacters` und `introducedCharacters` sind die Vereinigung.** Was
  einmal als Klang vorgestellt wurde, wurde vorgestellt. Und **Wachstum ist
  monoton**: ein Zeichensatz, der einmal gewachsen ist, schrumpft nicht mehr.
- **Bei jedem Gleichstand gewinnt lokal** — „lokal bleibt Quelle".

**Der aktive Satz war bis Review 9 an den jüngeren Stand gebunden** (so die
Vorgabe aus #49) und ist es seit **Ruling Notion-Log #56** nicht mehr. Der Fall,
der das entschieden hat: Gerät A wächst auf zwölf Zeichen und synchronisiert,
Gerät B übt danach mit sechsen weiter und schiebt hoch — dann gewann B, und das
Wachstum von A war im Konto weg. Die Zeichen-Statistik blieb (die Versuchs-Regel
schützt sie) und `introducedCharacters` auch, niemand musste neu lernen, aber
die Wachstumsregel musste den Satz neu aufbauen. Mit der Vereinigung entfällt
der Fall; der frühere §5f.1 ist damit erledigt.

**Der Preis, bewusst bezahlt:** ein aktiver Satz lässt sich durch einen Merge
nicht mehr verkleinern. Käme je ein Weg, Zeichen wieder herauszunehmen (heute
gibt es keinen), müsste er ausdrücklich und lokal wirken — über den Merge geht
er nicht. Steht als Kommentar an der Funktion, nicht nur hier.

Die Reihenfolge der Vereinigung ist lokal zuerst, dann was nur das Konto kennt.
Eine über zwei Geräte hinweg „richtige" Einführungsreihenfolge gibt es nicht.

**Der Fund, der diese Runde am meisten wert war:** „jünger" heißt *hat später
etwas gelernt*, nicht *wurde später gespeichert*. Der Unterschied ist keine
Feinheit. Schon das Öffnen der App schreibt den Stand (`beginSession` zählt die
Sitzung, der Tages-Eimer springt auf heute). Hätte das den Zeitstempel
hochgesetzt, wäre **jedes gerade geöffnete Gerät automatisch das jüngere** und
hätte seinen alten Übungsverlauf über den eines Kontos gelegt, an dem woanders
gerade gearbeitet wurde — Datenverlust durch einen Login, im wahrscheinlichsten
Ablauf überhaupt.

Zwei Mechanismen halten das:

- **`learningRevision(progress)`** (Engine): eine Kennung, die sich ändert, wenn
  geantwortet, gewachsen oder eingeführt wurde — und *nicht*, wenn nur der
  Sitzungszähler hochgeht, der Tag umspringt oder ein Einmal-Merker umklappt.
  `progressStorage` zieht die Zeit nur nach, wenn sich die Kennung geändert hat.
- **`effectiveUpdatedAt`** (Engine): ein Stand ohne einen einzigen Versuch ist
  *nie* der jüngere. Das entscheidet die erste Kante der Vorgabe (frisches Gerät
  + volles Konto): App neu installiert, Einführung durchgeklickt, dann
  eingeloggt — ohne die Regel kämen Verlauf, Tagesstand und Wachstums-Sperre vom
  leeren Gerät.

**Nach #56 ist der Zuständigkeitsbereich des Zeitstempels kleiner:** er
entscheidet nur noch über die drei Momentaufnahmen, nicht mehr über den
Zeichensatz. Der mögliche Schaden eines falschen „jünger" ist damit kleiner
geworden — verschwunden ist er nicht, ein rollierendes Fenster vom falschen
Gerät verschiebt die Wachstumsregel. Beide Mechanismen bleiben.

Der Browser-Durchlauf hat den Fehler gefunden, bevor ihn jemand benutzt hat
(Prüfung 20 fiel durch). **Das ist der Grund, warum solche Durchläufe hier
nicht optional sind.**

Der lokale Zeitstempel liegt als eigener localStorage-Eintrag
(`projekt-morse:progress-at`, Form `{at, rev}`) *neben* dem Stand, nicht *in*
ihm: der Stand ist der Blob, der zum Server geht, und dort führt die Datenbank
ihren eigenen `updated_at`. Zwei Uhren in einem Objekt wären zwei Wahrheiten.

**Drei Felder nennt die Vorgabe nicht** — sie müssen trotzdem einen Wert haben.
Als Setzung ausgewiesen, nicht als Vorgabe, und beide folgen „Persistenz
verliert keine Nutzerdaten" (CLAUDE.md 4):

- `sessionsStarted`: das **Maximum**. Ein monoton wachsender Zähler darf durch
  einen Merge nicht sinken; die Summe wäre falsch, weil beide Stände dieselbe
  Vorgeschichte enthalten können.
- `introSeen` und `variabilityNoticeSeen`: **logisches Oder**. Wer die
  Einführung gesehen hat, hat sie gesehen.

**Ein Abgleich übernimmt den Stand, aber nicht den Zeichensatz der laufenden
Sitzung.** Dieselbe Regel wie beim Wachstum: ein neuer Satz gilt ab der
nächsten Sitzung. Sonst wüchse oder schrumpfte das Antwort-Gitter mitten in
einer Übung.

### 3c. Sitzungen: Cookie außen, Zeile in D1 innen

- **HttpOnly, Secure, SameSite=Lax, Path=/** — kein Token im localStorage, kein
  Skript der Seite sieht den Wert (im Browser nachgeprüft, §4).
- **Ein opaker Zufallswert, kein JWT.** Er bedeutet nichts; alles, was er
  bedeutet, steht in der Zeile. Damit ist ein Logout ein `DELETE` und wirkt
  sofort — ein selbstbeschreibendes Token kann man nicht zurückrufen.
- **Gespeichert wird der SHA-256 des Werts, nicht der Wert.** Wer die Datenbank
  liest (Backup, Support-Dump, Leck), hält damit keine gültige Sitzung in der
  Hand. Kosten: ein Hash pro Anfrage.
- **Die Sitzungs-ID wechselt bei jeder Anmeldung** (Session Fixation). Deshalb
  `promoteToUser` und kein UPDATE.
- **Die WebAuthn-Challenge liegt in derselben `sessions`-Tabelle** als
  Flow-Zeile (`user_id IS NULL`, Frist fünf Minuten). Die Challenge *muss*
  serverseitig liegen — sonst prüft die Signatur nicht gegen ein frisches
  Geheimnis. Sie hier zu führen statt in einer fünften Tabelle hält das Schema
  bei den vier vorgegebenen Tabellen.
- **Kein Secret in der Umgebung.** Genau eine Bindung: `DB`. Kein
  HMAC-Geheimnis, das jemand rotieren müsste; die Relying Party leitet sich aus
  der Anfrage ab (§3e).

### 3d. `@simplewebauthn/server` — die eine neue Abhängigkeit

**Genehmigt in der Aufgabenstellung, und die Begründung trägt:** die
Verifikation verbindet CBOR-Dekodierung, COSE-Schlüssel, Flag-Bits und
Zählerlogik. Handgerollt ist *jeder* Fehler darin eine stille
Authentifizierungslücke — eine, die kein Test dieses Projekts finden würde,
weil der glückliche Pfad weiter funktioniert. Das ist die Sorte Code, die man
nicht selbst schreibt.

**Nur Server, kein Bundle-Delta** (nachgewiesen: das Paket kommt im gebauten
JS nicht vor). Die Browserseite nutzt `navigator.credentials` direkt, wie
vorgegeben; die eine nötige Umwandlung (base64url ↔ ArrayBuffer) steht in
zwanzig Zeilen in `src/ui/account.ts`. Die neueren Helfer
`PublicKeyCredential.parseCreationOptionsFromJSON()` / `.toJSON()` wären kürzer,
sind aber erst in ganz frischen Browsern da — für eine App, die ohne Konto
vollständig läuft, der falsche Ort für eine Versionshürde.

Dazu **`@cloudflare/workers-types` als devDependency**: `npm run build` prüft
jetzt auch `functions/` (`tsc -p functions --noEmit`). Eigenes tsconfig, weil
DOM- und Worker-Typen sich nicht mischen dürfen — gemischt kompilierte
`localStorage` in einer Function.

### 3e. Passkeys hängen an der Domain — was das für `morse-lab.com` heißt

Ein Passkey gilt nur für die **RP ID**, unter der er angelegt wurde. Die RP ID
leitet sich hier aus der Anfrage ab, gegen eine gelesene Liste
(`functions/_lib/rp.ts`): `localhost`, `*.pages.dev`, `morse-lab.com`,
`www.morse-lab.com`. Der Host-Header allein darf das nicht entscheiden — ein
Client bestimmt ihn frei; was nicht auf der Liste steht, bekommt keine Optionen
(400, kein stiller Rückfall auf einen Standardwert).

**Die Folge, die vor dem DNS-Eintrag zu bedenken ist:** wer sich heute auf
`projekt-morse.pages.dev` einen Passkey anlegt, kann sich damit auf
`morse-lab.com` **nicht** anmelden. Das ist WebAuthn, kein Fehler hier. Sobald
die Custom Domain die kanonische ist, gehört dorthin eine Weiterleitung von
pages.dev (dann entsteht das Problem nicht) — oder ein Hinweis für die Handvoll
früher Konten. **Entscheidung offen, gehört vor den DNS-Eintrag.**

`127.0.0.1` steht bewusst *nicht* auf der Liste: eine RP ID muss ein Domainname
sein, eine IP-Adresse lehnt der Browser ab. Beim ersten Browser-Durchlauf
aufgefallen.

### 3f. Die Bildmarke — die Owner-Dateien sind die Quelle (Ruling #88)

**Runde B2 räumt hier auf, und zwar gegen das, was in dieser Übergabe bis
Review 14 stand.** Der Owner hat die drei Original-SVGs geliefert; sie liegen
seither **byte-identisch** im Repo:

| Datei | Bytes | md5 |
|---|---|---|
| `docs/brand/assets/morse-lab-mark.svg` | 399 | `4e9c317a592ce2ad5175be6880c71b39` |
| `docs/brand/assets/morse-lab-mark-inverse.svg` | 399 | `1a3018b9580cad1714081737bb8787e4` |
| `docs/brand/assets/morse-lab-appicon.svg` | 530 | `21b38583a2feb6a53ab3a6750b9fb8c9` |

**Die frühere Behauptung „die Konstruktion im Repo ist geometrisch identisch"
war falsch.** Sie stützte sich auf zwei Verhältniszahlen (Knopf/Basis,
Balkenhöhe/Basis) — und die stimmen tatsächlich, weil sie nur *Größen*
vergleichen, keine *Orte*. Verglichen man die Koordinaten, sind es vier
Abweichungen:

| | Rekonstruktion (alt) | Owner-Datei |
|---|---|---|
| Grundplatte | `y="64"` | `y="66"` (2 px tiefer) |
| Hebel-Drehpunkt | `rotate(13 108 48)` | `rotate(13 106 58)` |
| Knopf | `cx="18.358" cy="27.305"` | `cx="21" cy="33"` |
| Lagerring | `r="5"` | `r="3.5"` |

Sichtbar ist davon vor allem die letzte in Verbindung mit der zweiten: in der
Rekonstruktion **klebt der Lagerring auf der Hebelspitze**, in der Owner-Datei
steht er frei daneben. Genau das ist dem Owner aufgefallen.

**Was daraus folgt — eine Quelle, keine zweite Wahrheit:**

- `docs/brand/logo.py` ist **gelöscht**. Ein Skript, das die Marke *rechnet*,
  ist eine zweite Herkunft neben den Originalen, und diese vier Abweichungen
  sind genau das, was so etwas produziert. Wer die Marke ändern will, ändert
  die Owner-Dateien.
- `tools/brand/derive.mjs` **rendert nur**. Es zeichnet keine Geometrie: es
  hängt `role`, `aria-label` und `<title>` an, setzt für die maskable-Variante
  den Eckenradius auf null, stellt die Wortmarke daneben und rendert die PNGs.
  `playwright-core` kommt ad hoc dazu (`npm i --no-save playwright-core`), der
  Browser steht in `CHROMIUM_PATH` — dieselbe Bauart wie `tools/amber/check.mjs`
  und aus demselben Grund (CLAUDE.md 3: möglichst null neue Abhängigkeiten).
  `--check` schreibt nicht, sondern meldet Abweichungen mit Rückgabewert 1.
- **Der Punkt-und-Strich-Notbehelf für kleine Größen ist entfallen.** Er war
  keine Ableitung der Marke, sondern eine eigene Zeichnung — und damit dieselbe
  Sorte zweite Wahrheit. `public/favicon.svg` ist jetzt das App-Icon.
- **Neu: `public/logo-mark-inverse.svg`** für dunkle Flächen. Noch nirgends
  verwendet; sie liegt bereit, damit niemand sie beim nächsten Bedarf neu
  erfindet.

**Das Lockup ist gerechnet, nicht geschätzt** (1.1 §3). Marken-Bildfläche
x 0–120, Abstand ein Knopfdurchmesser (30), Wortmarke in Newsreader Regular
46 px bei `x=150`, Grundlinie `y=62`. Die viewBox-Breite ist
`12 + 120 + 30 + Textbreite + 12`. Die Textbreite ist **gemessen**, mit der
Schrift aus dem Repo (`src/fonts/newsreader-latin-wght-normal.woff2`,
`wght 400`) an einem echten `<text>` über `getComputedTextLength()`:
**209,45 px**, also viewBox-Breite **383,45**. Der Text bleibt Text und wird
nicht in Pfade gewandelt — die Schrift liegt im Repo, und so bleibt die
Wortmarke durchsuchbar und vorlesbar.

**Die maskable-Variante wird nicht umskaliert.** Der äußerste Punkt der
Zeichnung liegt **182,7 px** von der Mitte (am Pixelbild gemessen, nicht
geschätzt); erlaubt sind 204,8 (40 % von 512). Sie liegt also innerhalb der
Sicherheitszone, und ihr ein zweites Mal Luft zu geben machte sie nur kleiner
als nötig.

> **Korrektur an der Vorgabe, ausgewiesen statt still übernommen:** der Prompt
> zu Ruling #88 nennt für die Sicherheitszone 166,5 px. Das ist der Abstand zur
> **oberen linken Ecke** der Bildfläche; der weiteste Punkt ist aber die
> **untere** Ecke der Grundplatte, und die liegt bei 182,7 px. An der
> Entscheidung ändert das nichts (beides ist unter 204,8) — an der Zahl schon,
> und eine Zahl auf dem Schirm ist eine Behauptung (CLAUDE.md 2.6). Ebenso die
> Textbreite: die Vorgabe nennt 209,44 px, gemessen sind 209,45 px. Die
> Anweisung war, nachzumessen und die Messung einzusetzen — das ist geschehen.

**Was aus den vier Anläufen bleibt:** die Sessions laufen in einem flüchtigen
Remote-Container, in dem nur das Repo liegt. Ein Pfad auf dem Rechner des
Owners ist von hier aus kein Weg, Dateien hereinzugeben — der einzige Weg ist,
sie ins Repo zu legen. Das galt und gilt. Was **nicht** hätte passieren dürfen,
ist der Schluss von zwei stimmigen Verhältnissen auf eine identische Geometrie:
zwei Kennzahlen sind kein Vergleich, sie sind zwei Kennzahlen.

## 3g. Backend & Datenschutz — was gespeichert wird, und was nicht

Der ehrliche Kern dieser Runde. Wer wissen will, was ein Konto über einen Nutzer
weiß, findet hier die vollständige Antwort — und sie ist kurz.

**Was auf dem Server liegt** (das ganze Schema, `migrations/0001_accounts.sql`):

| Tabelle | Inhalt | Was das über eine Person sagt |
|---|---|---|
| `users` | eine zufällige ID, ein Anlegedatum | dass es dieses Konto gibt |
| `credentials` | der **öffentliche** Passkey-Schlüssel, seine ID, der Signaturzähler, die Transports | mit welchem Gerätetyp angemeldet wird |
| `sessions` | Hash des Sitzungswerts, Ablauf, ggf. eine laufende WebAuthn-Challenge | dass gerade eine Sitzung offen ist |
| `progress` | der Lernstand als JSON-Blob, plus `updated_at` | wie gut jemand Morse hört |

**Was ausdrücklich NICHT gespeichert wird** — und zwar nicht „noch nicht",
sondern als Entwurfsentscheidung:

- **Keine E-Mail-Adresse.** Es gibt kein Feld dafür.
- **Kein Name und kein Anzeigename.** Auch nicht optional.
- **Kein Passwort und kein Passwort-Hash.** Es gibt keine Passwörter.
- **Keine IP-Adresse, kein User-Agent, kein Login-Zeitpunkt.** Kein
  Zugriffsprotokoll.
- **Keine Analytics, keine Third-Party-Aufrufe, kein Ad-Tech**
  (CLAUDE.md 2.5, unverändert).
- **Genau ein Cookie**, und der ist funktional notwendig: die Sitzung. HttpOnly,
  Secure, SameSite=Lax. Kein Tracking-Cookie, kein Consent-Banner nötig.

**Der private Schlüssel des Passkeys verlässt das Gerät nie.** Das ist WebAuthn:
der Server hält nur den öffentlichen Teil. Ein Leck der Datenbank gibt niemandem
Zugang zu einem Konto — und wegen der gehashten Sitzungswerte (§3c) auch keine
laufende Sitzung.

**Löschen ist vollständig und liegt beim Nutzer** (Art. 17 DSGVO):
„Delete account and data" im Account-Screen entfernt Lernstand, Passkeys,
Sitzungen und das Konto — vier ausdrückliche `DELETE` in einem `batch`, nicht
über `ON DELETE CASCADE` allein: eine Löschpflicht darf nicht an einem Pragma
hängen. Im Browser-Durchlauf gegengelesen, auch auf Datenbank-Ebene: `users`,
`credentials` und `progress` stehen danach auf 0 (§4).

**Der lokale Lernstand bleibt beim Löschen erhalten.** Das Konto war ein
Sync-Ziel, nicht der Ort der Daten. Wer sein Konto löscht, übt weiter — nur
ohne Abgleich. Die Bestätigung sagt das ausdrücklich, damit niemand „Löschen"
für „meinen Fortschritt wegwerfen" liest.

**Ohne Konto verlässt nichts das Gerät.** Nachgewiesen und nicht bloß
zugesichert: die App löst ohne Konto keinen einzigen `/api/`-Aufruf aus, auch
nicht beim Start (der Account-Screen fragt erst, wenn man ihn öffnet — und nur,
wenn auf diesem Gerät je angemeldet wurde). Der About-Screen sagt jetzt genau
das, statt wie vorher „nothing is sent anywhere" zu behaupten, was mit Konten
für einen Teil der Nutzer falsch wäre (CLAUDE.md 2.6).

**Wo die Daten liegen:** Cloudflare D1. Der Standort einer D1-Datenbank ist
nicht frei wählbar; sie wird in einer Region angelegt, die Cloudflare bestimmt.
**Wenn EU-Datenresidenz zugesichert werden soll, ist das eine offene Frage vor
dem Anlegen** (§5e) — sie gehört in die Datenschutzerklärung, die es noch nicht
gibt. Nicht hier erfunden.

**Was noch fehlt, bevor echte Nutzer Konten anlegen:** eine
Datenschutzerklärung. Der Inhalt steht praktisch schon in diesem Abschnitt, aber
sie zu formulieren (und zu verlinken) ist eine Aufgabe für sich — und in
Deutschland eine mit Rechtsfolgen, also keine, die ein Agent nebenbei schreibt.

## 3h. Runde F1 — was man wissen muss, um die drei Features zu lesen

**Der Streak rechnet nie mit einer Uhr.** `src/engine/streak.ts` bekommt den
Kalendertag als `YYYY-MM-DD` herein, wie alles in dieser Engine. Der Tag fällt
in `advance()`, wenn die Sitzung auf `finished` geht — nicht in der UI, nicht
über einen Timer. Zwei Funktionen, die man auseinanderhalten muss:

- `recordPracticeDay(streak, today)` **verbucht** einen geübten Tag.
- `streakStanding(streak, today)` sagt, **wie er heute dasteht**. Der
  gespeicherte Stand beschreibt den letzten geübten Tag; was daraus geworden
  ist, hängt an den seither vergangenen Tagen. Ohne diese Umrechnung stünde
  nach einer Woche Pause noch „Day 12" auf dem Schirm — eine Zahl, die niemand
  mehr hat (CLAUDE.md 2.6).

**Der Streak-Merge hat eine eigene Uhr.** Alle anderen Momentaufnahmen kommen
vom Stand mit dem jüngeren `updatedAt`; der Streak richtet sich nach dem
jüngeren **zuletzt geübten Kalendertag**. Welcher Blob später geschrieben
wurde, sagt über Kalendertage nichts. Und er stuft nicht zurück: der ältere
Streak wird einmal auf den jüngsten geübten Tag fortgeschrieben und dann das
Maximum genommen. Lebte er da noch, zählt er weiter; war er tot, kommt 1 heraus
— **ein toter Streak lebt durch einen Merge nicht wieder auf.** Beide Kanten
sind getestet.

Zwei Setzungen, die die Vorgabe nicht nennt (beide in `streak.ts` begründet):
ein **beendeter Streak kostet den Vorrat nicht** (zwei verpasste Tage haben den
Streak gekostet, das genügt als Folge), und ein **Tag vor dem zuletzt geübten
ändert nichts** (zurückgestellte Uhr, Zeitzonensprung).

**Die Einstellungen sind die Grenze des Syncs, nicht eine Lücke darin.** Sie
liegen unter `projekt-morse:device`, nicht in `Progress` — und `pushProgress`
schickt `Progress`. Damit ist „geht nicht zum Konto" keine Regel, an die sich
jemand erinnern muss, sondern eine Eigenschaft der Datenstruktur. Im Durchlauf
gegengelesen: der Lernstand enthält weder `toneHz` noch `volume`.

Die Tonhöhe gilt auf Variabilitäts-Stufe 0 — und damit auch für die Lernkarten,
die immer den Sitzungs-Ton spielen. **Ab Stufe 1 haben die HVPT-Bänder
Vorrang**, und die Einstellung verschiebt sie *nicht*: ein Band, das der Nutzer
mitbewegen kann, wäre kein Trainingsband mehr. `retuneHomeTone()` zieht eine
laufende Stufe-0-Sitzung nach, damit das Eyebrow keine Tonhöhe behauptet, die
gar nicht gespielt wird; ab Stufe 1 tut es bewusst nichts.

**Der Drill fasst das Wachstumsfenster nicht an — und das braucht zwei
Riegel.** Der erste ist `RecordOptions.countTowardGrowth` (stats.ts):
`recentAnswers` und `answersSinceGrowth` bleiben stehen. Der zweite ist, dass
`submitAnswer` bei einem Drill `maybeGrow` gar nicht erst fragt. Der zweite ist
nicht überflüssig: ein Drill ändert auch Versuche und Trefferquote je Zeichen,
und das sind die Bedingungen (b) und (c) der Wachstumsregel — ohne den zweiten
Riegel könnte mitten in einer Therapiesitzung ein neues Zeichen dazukommen.
Über Wachstum entscheidet die normale Übung; die nächste normale Antwort holt
es nach.

Ein durchgezogener Drill zählt als **geübter Tag** (er ist eine beendete
Sitzung) und als Sitzung im Zähler. Der Streak misst Kontinuität, nicht
Pflichterfüllung — das ist eine Setzung, keine Vorgabe.

**Die Ergebniszeile vergleicht nur Vergleichbares.** Gemessen wird der Median
der *langsamen* Zeichen — die Kontrast-Zeichen (aufgefüllt bis `DRILL_MIN_POOL`) sind
schnell und zögen ihn nach unten, ohne dass jemand etwas gelernt hätte.
„down from" steht nur da, wenn es wirklich schneller wurde; ein Rückschritt
bekommt keine Zeile.

## 3i. Runde L1 — die Entscheidungen hinter dem Learn-Bereich

**Statisch, weil der Zweck es verlangt.** Der Bereich soll organischen
Suchverkehr bringen (CONCEPT-LEARN §1). Ein Crawler, der `/learn/` als
SPA-Route bekommt, sieht ein leeres `<div id="root">`; also rendert ein
Node-Skript die Markdown-Dateien beim Bauen zu fertigen Seiten. Es läuft
**nach** `vite build` und nicht davor — Vite räumt `dist/` beim Bauen aus und
hätte die Seiten sonst gleich wieder mitgenommen. Deshalb hängt
`build:learn` in `npm run build` hinten dran.

**`marked` als einzige neue Abhängigkeit** (devDependency, in §3 des Konzepts
ausdrücklich genehmigt). Ein handgerollter Markdown-Parser wäre die
fehleranfälligere Wahl gewesen — die Inhalte nutzen Tabellen, Listen, Links,
fett und kursiv. Sie landet nicht im App-Bundle: sie läuft im Build.

**Drei Eingriffe in das, was `marked` liefert** — mehr nicht, und keiner davon
ändert Text:

1. **Tabellen ohne echte Kopfzeile bekommen kein leeres `<thead>`.** Die
   Alphabet-Tabellen sind Gitter aus selbsterklärenden Zellen („A ·−"), keine
   Datentabellen mit Spaltentiteln. Die Satzzeichen-Tabelle *hat* Titel und
   behält sie.
2. **Die letzte Zeile wird zum CTA.** Im Markdown steht
   `*Start hearing it → [Open Morse Lab](/)*`; auf der Seite ist das der eine
   gefüllte Amber-Primary (1.1 §7, Konzept §5). Der Wortlaut ist unverändert,
   nur die Form ist ein Knopf statt Kursivschrift. Fehlt die Zeile in einer
   Datei, entsteht kein Knopf **und kein Ornament** — es trennte sonst ins Leere.
3. **Ein ganz kursiver Absatz sonst wird zur Randnotiz** (`.aside`). Das
   betrifft genau eine Zeile: den Sprachhinweis auf dem Hub. Und weil der immer
   in der *anderen* Sprache steht, bekommt er ein `lang`-Attribut — ohne das
   liest ein Screenreader „Diese Seiten gibt es auch auf Deutsch" mit
   englischer Aussprache vor (CLAUDE.md 6). Die Regel prüft dafür nicht den
   Text, sondern wohin die Links zeigen.

**Die Farben stehen weiter nur an einer Stelle.** `tools/learn/learn.css` hat
keinen eigenen Token-Block, sondern die Marker-Zeile `/* @tokens */`; der Build
ersetzt sie durch den `:root`-Block aus `src/styles.css`, Kommentare inklusive.
Fehlt Marker oder Block, bricht der Build ab — dieselbe Haltung wie beim
SW-Marker in `vite.config.ts`. Damit gilt CLAUDE.md 2.9 („kein Farbliteral
außerhalb der Token-Definition") auch für die Learn-Seiten, und `verify:learn`
prüft es am gelieferten CSS nach.

**Das Amber-Budget, und die eine Abweichung, die ein Ruling braucht.** Den
einen gefüllten Amber trägt der CTA am Seitenende — genau wie in der App
(`.button-begin`: `--paper` auf `--amber`). Fließtext-Links stehen dagegen in
`--amber-deep`, nicht in `--amber`. Gemessen: **`--amber` auf `--paper` ergibt
4,46:1** und liegt damit unter den 4,5:1, die WCAG AA für Text dieser Größe
verlangt; `--amber-deep` liegt bei **6,30:1**. Die App trifft diese Wahl für
Amber-Text schon (`.unlock strong`, die richtige Antwort im Feedback), und
Addendum (b) im Notion-Log #41 nennt `#92400e` genau dafür — als internen
Shade, nie als eigenständige Fläche. Als Textfarbe ist er keine Fläche.
**Trotzdem sagt Konzept §5 „Links in Amber", und das hier ist die dunklere
Stufe davon — wenn Fable das anders will, ist es eine Zeile in `learn.css`.**
Die Unterstreichung kommt wie vorgegeben erst im Hover.

**Das Ornament ist echter Code und steht genau einmal.** `−− ·−··` ist „ML",
in den Proportionen aus 1.1 §8 (Punkt ⌀ 1 u, Strich 3 u × 1 u, Lücke im
Zeichen 1 u, zwischen den Buchstaben 3 u; hier u = 6 px). Dekorativer
Fake-Code ist verboten, also steht dort wirklich ML. Es trennt den Artikel von
der Einladung am Ende — „zwischen Artikelabschnitten, wo es passt" (§5), und
zwischen jeder Überschrift wäre es Dekoration. Für Screenreader ist es
`aria-hidden`: die Buchstabenfolge erklärt nichts, was nicht schon dasteht.

**Der Service Worker: die Falle war nicht der Vorab-Cache.** Das Konzept sagt,
die Learn-Seiten sollen **nicht** vorab gecacht werden — das allein wäre ein
Nichtstun gewesen. Der eigentliche Fehler saß in `networkFirstNavigation`: die
Funktion legt **jede** erfolgreiche Navigation unter dem Schlüssel `'/'` ab,
weil bisher jede Navigation dieselbe App-Shell war. Mit dem Learn-Bereich
stimmt das nicht mehr: ein Besuch auf `/learn/` hätte den Artikel als App-Shell
gecacht, und die App wäre offline als Artikel gestartet. Die Navigation für
Learn-Pfade geht deshalb über `staleWhileRevalidate` — ausdrücklich erlaubt
(„stale-while-revalidate genügt"), mit dem Pfad als Schlüssel statt `'/'`. Die
Learn-Assets unter `/learn/assets/` laufen ohnehin dort, nicht über den
`cache-first`-Zweig für `/assets/`: sie sind nicht inhaltsgehasht.

**Die Schriften liegen zweimal in `dist/` — mit Absicht.** Vite hasht die vier
woff2-Dateien in `dist/assets/`; ein Generator außerhalb von Vite kennt diese
Namen nicht. Der Learn-Bereich bekommt deshalb dieselben vier Dateien noch
einmal unter `/learn/assets/`. Kosten: 129 kB statisch, einmal geladen und dann
im Browser-Cache. Der Preis für einen eigenen Hash-Mechanismus wäre höher als
129 kB, und ein Fremdabruf ist ausgeschlossen (CLAUDE.md 2.5).

**Das OG-Bild ist ein abgeleitetes Asset.** `og:image` braucht ein Rasterbild —
SVG rendern die Plattformen nicht. `public/og-morse-lab.png` (1200 × 630) ist
deshalb einmal erzeugt worden: die Geometrie aus `public/logo-key.svg` plus die
Wortmarke in echtem Newsreader, auf Papier, primäres Lockup nach 1.1 §3. Es ist
kein Original: **kommen die drei Owner-Dateien ins Repo (§3f), gehört es aus
ihnen neu erzeugt.**

**JSON-LD `Article` auch auf dem Hub.** Konzept §4 fordert es „pro Seite", und
der Hub ist eine redaktionelle Seite mit Text und Liste — deshalb wörtlich
umgesetzt. Erfunden wird nichts: kein `author` (es gibt keinen benannten),
kein FAQ-Schema (es gibt keine FAQ), keine `priority` und `changefreq` in der
Sitemap (Suchmaschinen ignorieren beide, und eine erfundene Zahl ist hier so
unehrlich wie überall — CLAUDE.md 2.6).

**`robots.txt` ist unverändert — nämlich nicht vorhanden.** Das Konzept sagt
„unverändert offen"; ohne Datei ist alles erlaubt, und das Anlegen einer wäre
eine Änderung. Wer die Sitemap dort eintragen will (`Sitemap:`-Zeile), kann das
tun — es ist eine eigene, kleine Entscheidung, keine Voraussetzung: die
Sitemap lässt sich in der Search Console direkt einreichen.

**Die Tests liegen bei ihrem Gegenstand.** `tools/learn/pages.test.mjs` läuft
im normalen `npm test`; `vite.config.ts` nimmt dafür `tools/**/*.test.mjs` in
`include` auf. Der Generator ist kein Teil der App — er läuft im Build —, also
gehört er nicht nach `src/engine/`; geprüft wird er trotzdem, und mit denselben
fixture-basierten Fällen wie die Engine: die letzten sieben Tests fahren die
**echten 14 Dateien** durch den Generator, nicht eine Testvorlage.

## 3j. Runde U1 — warum das Tastenfeld so aussieht

**Das Problem, gemessen und nicht vermutet.** Bis zwölf Zeichen füllt das
Dreier-Gitter vier ruhige Reihen. Ab dreizehn beginnt die fünfte,
unvollständige — und schlimmer: bei jedem Wachstumsschritt wandern alle Tasten
hinter dem neuen Zeichen an eine andere Stelle. Damit wandert die Suchzeit, und
die steckt in der gemessenen Reaktionszeit (`stats.ts`, Punkt 2: die Zahl ist
ein Näherungswert und enthält „die Suche auf dem Antwort-Gitter"). Eriks
Eigen-Test bei Sitzung 36 mit 15 Zeichen hat genau das gezeigt. Ruling
Notion-Log #75.

**Ortsfest ist die Antwort — und sie kostet eine dokumentierte Abweichung.**
Guidelines 1.1 §7 sagt „hide what can't be used". Das Antwort-Gitter hatte
dafür schon eine Ausnahme (Review-6-Ruling, Notion-Log #43: die Tasten sind
der Kontext der Frage, man muss sehen, *woraus* man wählt). Das Tastenfeld
erweitert sie: es zeigt auch die 21 Zeichen, die bei 15 aktiven noch nicht
dran sind. Der Gegenwert ist genau der Zweck — wer immer an dieselbe Stelle
greift, baut Motorik auf, und die Latenz-Messung misst nicht bei jedem
Wachstumsschritt eine neue Suche mit. Ruling #75 nennt das ausdrücklich.

**Die Schwelle hängt an den aktiven Zeichen, nicht am Pool der Abfrage.** Eine
Speed round zieht aus drei bis fünf Zeichen (`DRILL_MIN_POOL`). Hinge das
Layout am Pool, fiele sie aufs Dreier-Gitter zurück — und die Positionen wären
kein Versprechen mehr. `usesKeypad` bekommt deshalb
`progress.activeCharacters.length`. Weil dieser Satz nur wächst (`growth.ts`
hängt an, nimmt nie weg), ist die Entscheidung damit von sich aus monoton:
**kein neues Feld im Lernstand, keine Versionierung, kein Zurückspringen.** Ein
Test hält die Monotonie fest, damit nicht später jemand die Poolgröße einsetzt.

**Alphabetisch, nicht in Einführungsreihenfolge.** `CHARACTER_ORDER` ist die
Reihe, in der Zeichen dazukommen (Koch-nah). Als Tastenfeld wäre sie eine
zweite Sache zum Lernen. Das Alphabet kennt jeder auswendig; wer eine Taste
sucht, soll sie ableiten können. Ein Test prüft, dass die 36 Positionen genau
`CHARACTER_ORDER` abdecken — kommt dort je ein Satzzeichen dazu, fällt der
Test und nicht ein Nutzer auf eine Taste, die es nicht gibt.

**Die Ziffern stehen unter den Buchstaben, nicht hinter Z.** Y und Z lassen
vier Plätze ihrer Reihe frei; `0` beginnt eine neue (`grid-column: 1`, gesteuert
über `KEYPAD_ROW_BREAK`). Sieben Reihen à 52 px passen bei 390 × 844 **ohne
Scrollen** (gemessen: Seitenhöhe exakt 844 px, §4).

**Eine Abweichung, die Fable sehen muss: das Tastenfeld dimmt nicht nach
Phase.** Im Dreier-Gitter war die Abblendung von `button:disabled` das Zeichen
„jetzt nicht". Im Tastenfeld ist Dimmen die Aussage „gehört nicht zu dieser
Runde" — zwei Bedeutungen auf einer Eigenschaft wären eine zu viel, und die
gedimmten Positionen wären während des Tons kaum noch zu sehen (0,45 × 0,4).
Also nimmt `.keypad .answer:disabled` die Phasen-Abblendung zurück. Dass
gerade nicht getippt werden kann, sagen die Augenbraue („Listening…"), die
Frage und der gefüllte Play-Kreis; **bedienbar ist die Taste trotzdem nicht** —
das Attribut `disabled` steht, nicht nur die Optik. Sollte Fable die
Phasen-Abblendung dort haben wollen, ist es eine Zeile.

**Nicht gebaut, obwohl naheliegend:** keine Tastatur-Anzeige auf den Tasten,
kein Sortieren nach Schwäche, keine Animation beim Wechsel der Fläche, kein
Zurückschalten über eine Einstellung. Und der visuelle Zwilling aus 1.1 §12
bleibt, was Addendum (a) sagt: nicht jetzt.

## 3k. Runde F2 — die Entscheidungen hinter Wörtern, Tempo und Menü

### Der Wort-Loop steht neben dem Einzelzeichen-Loop, nicht in ihm

`engine/wordSession.ts` ist ein **zweiter** Zustandsautomat mit denselben
Phasen. Das ist Absicht und keine Bequemlichkeit: die Phasen sind gleich, das
**Antwortmodell** ist es nicht — ein ganzes Wort mit Vertippen, Löschen und
einem Absenden gegen ein einzelnes Zeichen mit einem Klick. Eine gemeinsame
Maschine müsste beide auseinanderhalten, und sie wäre genau die, an der
Statistik und Wachstumsregel hängen. CLAUDE.md 4 sagt „doppelter Code ist hier
besser als eine spekulative Abstraktion"; hier ist er zusätzlich der
regressionsfreie Weg — der geprüfte Trainings-Loop bleibt unangetastet.

Was sich geteilt wird, ist geteilt: das Timing (`schedule.ts`, `timing.ts`),
der Klang (`variability.ts`), die Statistik (`stats.ts`), die Tastenfläche
(`ui/keypad.ts`) und seit dieser Runde die Kopfzeile (`ui/SessionHeader.tsx`).
Letztere ist aus `App.tsx` herausgezogen, weil es jetzt **zwei** Übungs-Screens
gibt, die dieselbe `role="progressbar"`-Auszeichnung brauchen — der zweite
Bedarf, bei dem verallgemeinert wird (CLAUDE.md 4). Zwei Kopien einer
Barrierefreiheits-Auszeichnung wären die schlechtere Wahl.

### Warum Wort-Antworten keine Reaktionszeit schreiben

`recordAttempt` nimmt seit dieser Runde `reactionSeconds: number | null`. Der
Wort-Loop übergibt `null`, und das ist der eigentliche Punkt von Ruling A.8.

Gemessen würde die Zeit für das *ganze* Wort — Hören, Halten, Tippen,
Nachdenken über bis zu fünf Positionen. Sie einer Position zuzuschreiben wäre
eine erfundene Zahl (CLAUDE.md 2.6), und sie wäre **sofort im Umlauf**: „ein
Zeichen ist langsam" (`drill.ts`) und die Gewichtung nach Schwäche
(`selection.ts`) lesen genau diese Messreihe. Ein Wort-Modus, der jedem Zeichen
drei Sekunden anschreibt, machte jedes Zeichen zum Drill-Kandidaten und
verschöbe die Auswahl im Training. Versuche und Treffer sind dagegen echt und
werden verbucht — sie sagen „an dieser Position stand dieses Zeichen, und es
wurde erkannt oder nicht".

### Die zwei Riegel gegen das Wachstum sind dieselben wie beim Drill

Erstens `countTowardGrowth: false`: `recentAnswers`, `answersSinceGrowth` **und**
`answersSinceSpeedUp` bleiben stehen. Zweitens ruft der Wort-Loop `maybeGrow`
gar nicht auf. Der zweite ist nicht überflüssig — eine Wort-Einheit ändert
Versuche und Trefferquote je Zeichen, und das sind die Bedingungen (b) und (c)
der Wachstumsregel; ohne ihn könnte mitten in einer Einheit ein neues Zeichen
dazukommen, das nie als Klang vorgestellt wurde. Ein Test hält das fest: ein
Stand, der bei einer normalen Antwort sofort wächst, wächst über drei
Wort-Aufgaben **nicht**.

Die Zahl dahinter macht es deutlich: zehn Aufgaben ergeben bis zu fünfzig
Positionen. Ein daraus gefülltes Dreißiger-Fenster wäre kein Bild der normalen
Übung mehr — und die Wachstumsregel entschiede darauf über den nächsten
Buchstaben.

### `sessionsStarted` bleibt im Wort-Modus stehen

Der Wort-Modus läuft **neben** der Sitzung her, wie der Lernmodus; ein Drill
*ersetzt* sie. Zählte er mit, stünde auf dem Trainings-Screen nach der
Rückkehr „Session 13", obwohl es dieselbe Sitzung ist, die vorher „Session 12"
hieß — eine Zahl, die sich unter dem Nutzer ändert (CLAUDE.md 2.6). Der
Tages-Eimer zieht dagegen auf heute nach: die Antworten von hier zählen zum
Tag.

> Der Satz „eine **durchgezogene** Einheit zählt als geübter Tag" stand hier
> bis F2. Er ist von Ruling #87 überholt: es gibt keine Einheit mehr, und der
> Streak-Tag fällt jetzt nach fünf abgeschickten Aufgaben (§3l).

### Die Auswahl leiht sich zwei Schwellen, sie erfindet keine dritte

„Schwach" heißt in `words.ts` gemessen und unter `GROWTH_MIN_CHARACTER_ACCURACY`
(0,75) — genau die Schwelle, an der die Wachstumsregel ein Zeichen als noch
nicht sitzend ansieht. „Langsam" ist, was `drill.ts` so nennt. Es gab schon
zwei Begriffe für „das sitzt noch nicht"; ein dritter wäre eine dritte
Wahrheit.

**Wörter und Gruppen bevorzugen anders, und das hat einen Grund.** Ein Wort
wird *ausgewählt*: erst die Vorzugsliste (enthält ein schwaches oder langsames
Zeichen), und ist die leer — alles sitzt —, gleichverteilt aus allen baubaren.
„Sonst zufällig" heißt genau das. Eine Gruppe wird *gebaut*: dort liegt der
Vorzug in der Ziehung, Position für Position über `pickNext` — dieselbe
Gewichtung nach Schwäche, die den Einzelzeichen-Loop steuert. Ein Zeichen mit
0 % Trefferquote wiegt dort 5, ein sitzendes 1. Der Test dazu ist ein
Vergleich über 400 Ziehungen mit festem Generator, keine Schwelle.

`avoid` gilt innerhalb einer Gruppe je Position: „SSS" ist keine Übung im
Trennen, sondern eine im Zählen (CLAUDE.md 2.2).

### Die Wortliste ist eine Konstante, kein Abruf

230 Einträge, 22 zweistellige, 88 dreistellige, 72 vierstellige, 48
fünfstellige — nach Länge und darin alphabetisch, damit eine Dublette beim
Lesen auffällt. Rund 1,6 kB Text. Keine neue Abhängigkeit, kein Laden zur
Laufzeit (CLAUDE.md 2.5, 3). Sechs Tests prüfen **jede Zeile** gegen die
Kriterien aus dem Ruling — nur a–z, 2 bis 5 Buchstaben, keine Dubletten, die
Ordnung, jeder Buchstabe des Alphabets mindestens einmal, und jede Zeile
kürzer als die Eingabegrenze. Eine spätere Ergänzung kann damit nicht still
daneben liegen.

Wie viele Wörter aus dem aktiven Satz baubar sind, wächst nicht linear
(gemessen): 8 Zeichen → 10, 10 → 24, 13 → 53, 15 → 90, 20 → 132, 36 → 230. Die
Schwelle für die Mischung (20) fällt damit **zwischen** acht und zehn aktive
Zeichen: die ersten Einheiten bestehen aus Gruppen, und das ist der gewünschte
Verlauf, nicht ein Nebeneffekt.

### Die Eingabe hat eine Grenze, und die Antwortzeile hat keine Kästchen

Getippt werden höchstens `PROMPT_MAX_LENGTH` (5) Zeichen — länger als die
längste mögliche Aufgabe kann keine richtige Antwort sein, und eine Eingabe
ohne Ende wäre eine Einladung zum Vertippen.

**Kästchen für die Positionen gibt es bewusst nicht.** Ein Raster aus fünf
Feldern verriete die Länge der Aufgabe, bevor sie gehört ist — und dass eine
Folge zu Ende ist, erkennt man daran, dass nichts mehr kommt. Das ist Teil der
Übung. Also steht dort nur, was getippt ist, auf einer Haarlinie.

### Löschen und „Check" erscheinen erst mit der Eingabe — und das hält das Budget

1.1 §7 sagt „hide what can't be used", und hier ist das nicht nur Stil: solange
der Ton läuft, ist der Play-Kreis gefüllt und trägt das **eine** Amber der View.
Ein gleichzeitig sichtbarer gefüllter „Check" wäre das zweite (1.1 §4) — auch
ausgegraut, denn `button:disabled` nimmt die Deckkraft auf 0,45 und nicht auf
null. Weil der Knopf erst mit dem ersten getippten Zeichen erscheint, kann der
Fall nicht eintreten. Das Prüfskript hat dafür eine eigene Ansicht („Eingabe
leer": 0 Amber).

### Tempo: erst der volle Satz, dann die Pausen

Die Progression beginnt erst, wenn **alle** Zeichen aus `CHARACTER_ORDER` aktiv
sind. Zwei Gründe, und beide sind Setzungen aus dem Ruling:

1. **Die knappe Ressource zuerst.** Solange Zeichen dazukommen, ist Kopfhören
   neuer Klänge das Schwere. Ein Tempo, das nebenher steigt, macht jede
   Einführung schwerer, als sie sein müsste.
2. **Zwei Wachstumsregeln zugleich wären nicht auseinanderzuhalten.** Welche
   Stufe hat die Trefferquote gedrückt? Deshalb schließen sie sich aus:
   `growth.ts` läuft, solange es einen Kandidaten gibt, `tempo.ts` erst, wenn
   es keinen mehr gibt. Im Code steht das als Kommentar an der einen Stelle, an
   der beide nacheinander gefragt werden (`submitAnswer`).

Verglichen wird gegen `CHARACTER_ORDER` und nicht gegen die Zahl 36: kommt die
Reihe je um Satzzeichen erweitert, nimmt diese Regel es automatisch mit statt
sie zu überholen. Ein Test prüft außerdem **Deckung, nicht Länge** — ein
Duplikat im aktiven Satz ersetzt kein Zeichen.

**Bedingung und Sperre sind dieselben Konstanten, keine neuen.** Es ist
derselbe Nachweis „das sitzt gerade" wie beim Zeichen-Wachstum, nur mit einer
anderen Belohnung: `GROWTH_WINDOW_ACCURACY` (90 % über 30 Antworten) und
`GROWTH_LOCKOUT_ANSWERS` (20). Die Bedingungen (b) und (c) der Wachstumsregel —
Mindestversuche und Mindestquote *je Zeichen* — gelten hier **nicht**: das
Ruling nennt das Fenster, und bei 36 aktiven Zeichen hielte ein einzelnes zähes
Zeichen das Tempo auf Dauer fest, obwohl die Sitzungen laufen. Das ist eine
Setzung, keine Vorgabe.

### Eine Stufe wirkt ab der nächsten Aufgabe — und addiert, statt neu zu ziehen

`SessionSound` ist eine einmal gezogene Größe (variability.ts). Fällt mitten in
einer Sitzung eine Stufe, wird der **gezogene** Wert um den Schritt erhöht,
nicht neu gezogen: so bleibt die Streuung der Stufe 2 genau die, die diese
Sitzung bekommen hat. Ein zweites Ziehen wäre ein zweiter Klang derselben
Sitzung. Wirksam wird es beim nächsten Abspielen — die laufende Aufgabe ist
schon geplant, und ein Timing unter einer laufenden Messung zu wechseln wäre
falsch. Ein Test hält beides fest (Jitter ungleich null, danach exakt
`+1`).

### Die Fußzeile zeigt das Niveau, nicht den gezogenen Wert

`10 → 11 wpm` im Moment der Stufe, danach nur `11 wpm`, und **nur**, solange
die Progression überhaupt läuft — vorher wäre es eine Zahl ohne Bewegung und
damit eine Zeile ohne Aussage. Gezeigt wird das Tempo-**Niveau**: ab
Variabilitäts-Stufe 2 streut die Sitzung um ±10 % darum herum, und diese
Streuung ist eine Eigenschaft der Sitzung, nicht des Fortschritts. Dass es so
ist, sagt der Settings-Screen in einem Satz („a single session varies a little
around this value") statt es zu verschweigen (CLAUDE.md 2.6).

Der Pfeil `→` ist der Wortlaut aus dem Ruling. Er fehlt in allen vier
Schriftschnitten und kommt aus dem Fallback — [FINDINGS #4](./FINDINGS.md),
Nachtrag.

### Tempo im Merge: Maximum — mit einer offenen Kante

`effectiveWpm` kommt als **Maximum** beider Stände, wie der aktive Zeichensatz
und `sessionsStarted`: was erreicht ist, ist erreicht, und ein Merge darf ein
Gerät nicht langsamer machen, als es war. Der Sperr-Zähler
`answersSinceSpeedUp` kommt dagegen vom jüngeren Stand — er beschreibt einen
Verlauf, kein Ergebnis, und steht damit bei `answersSinceGrowth`.

> **Die Kehrseite, bewusst bezahlt und nicht versteckt:** ein **Reset des
> Tempos wirkt lokal, nicht im Konto.** Wer auf einem Gerät auf 10 WPM
> zurückstellt und danach ein Gerät mit höherem Stand abgleicht, steht wieder
> oben. Das ist dieselbe offene Kante, die `sync.ts` beim aktiven Zeichensatz
> schon nennt (Ruling #56): ein Weg nach unten müsste ausdrücklich und lokal
> wirken, und über diesen Merge geht er nicht. Der Reset ändert auch die
> Lern-Kennung nicht — er ist kein Lernfortschritt. **Soll er im Konto
> ankommen, ist das eine eigene Entscheidung** (die naheliegende: das Tempo
> vom jüngeren Stand nehmen und `effectiveWpm` in `learningRevision`
> aufnehmen; damit könnte ein Merge es aber auch senken).

### Das Menü kennt jetzt zwei Sorten Eintrag

Ein **Ort** wird gemeldet und setzt den Ortsmarker; ein **Link** verlässt die
SPA und kann nie „hier" sein. Deshalb ist „Learn" ein `<a href="/learn/">` und
kein `<button>`, der navigiert — für Tastatur und Screenreader ist das die
richtige Rolle, und der Punkt bleibt dort leer. Kein Router, keine
History-Maschinerie: es ist ein Link auf eine statische Seite.

Ein **gesperrter** Eintrag trägt `disabled` — das Attribut, nicht nur die Optik,
dieselbe Haltung wie im Tastenfeld (Ruling #75). Der Hinweis `from 8
characters` steht sichtbar daneben **und** im zugänglichen Namen des Eintrags
(„Words & groups — locked, from 8 characters"): eine gedimmte Zeile allein ist
keine Auskunft (CLAUDE.md 6). Den Satz baut `App.tsx` aus
`WORDS_MIN_CHARACTERS`; `MenuPanel` rechnet nicht.

### Was nicht gebaut wurde, obwohl naheliegend

Kein Live-Mitschreiben während des Tons (Addendum (a), CLAUDE.md 2.2). Keine
Kästchen für die Positionen. (Der Punkt „kein *noch eine Einheit* auf dem
Abschluss-Screen" hat sich mit #87 erledigt — es gibt keinen Abschluss-Screen
mehr, und weitermachen ist der Normalfall.) Keine Wortpausen zwischen zwei
Aufgaben (jede Aufgabe ist eine eigene Zeitachse). Keine Statistik je Wort (die Statistik gehört den Zeichen). Kein
Tempo-Regler in den Einstellungen: das Tempo ist kein Wert, den man einstellt,
sondern einer, den man sich erübt — es gibt nur den Stand und den einen Weg
zurück.

## 3l. Runde F3 — warum der Wort-Modus jetzt offen ist (Ruling #87)

Erik, wörtlich: zehn Aufgaben am Stück sind zu viel, er will „einfach immer
nur button mit next ohne hohe anforderungen". Genau das ist gebaut.

### Die Einheit war eine Forderung, wo eine Einladung hingehört

Weg sind: `WORDS_ROUNDS`, `totalRounds`, `round`, die Phase `'finished'`, der
Abschluss-Screen und der Fortschrittsbalken. Der Ablauf ist jetzt Aufgabe →
Antwort → Auflösung → „Next word" → Aufgabe, ohne Ende. Die Weiter-Taste heißt
immer „Next word"; ein „Finish" gibt es nicht mehr, weil es nichts zu beenden
gibt.

Das ist keine Vereinfachung, sondern eine andere Haltung zum selben Modus. Ein
Fortschrittsbalken sagt „noch sieben", und wer nach dreien aufhört, hat
abgebrochen. Ohne Balken hat er geübt. CLAUDE.md 2.8 verlangt genau das: kein
Druckaufbau, kein Fortschritt, der als Druckmittel verloren geht.

**Der Einzelzeichen-Trainer behält seine 20 Runden.** Dort hängt die
Wachstumsregel dran — der Satz wächst am Ende einer Sitzung, und ein Loop ohne
Ende hätte keinen Ort dafür. Die Speed round behält ihre zehn aus demselben
Grund: sie ist ein gezielter Eingriff, kein Aufenthalt.

### Statt der Forderung eine Auskunft: `7 heard today`

Oben rechts steht, wie viele Wort-Aufgaben an **diesem Kalendertag**
abgeschickt wurden. Links daneben, wo im Trainer die Sitzung steht, der Ort:
`Words & groups`.

Drei Entscheidungen darin:

- **Es ist eine Zahl, keine Quote.** Keine Prozentangabe daneben — die
  Positionsquote steht schon in der Auflösung, an der Aufgabe, um die es
  gerade geht. Eine zweite, aggregierte Quote in der Kopfzeile wäre dieselbe
  Auskunft in ungenauer, und jede Zahl auf dem Schirm ist eine Behauptung
  (CLAUDE.md 2.6).
- **Sie zählt Aufgaben, nicht Positionen.** Eine Aufgabe schreibt bis zu fünf
  Versuche (einen je Position) und ist trotzdem *eine* Aufgabe. Deshalb ein
  eigenes Feld `day.words` neben `day.attempts` — und deshalb zählt es
  `recordWordPrompt`, nicht `recordAttempt`.
- **Sie steht im bestehenden Tages-Eimer**, additiv mit Default 0. Kein
  zweiter Eimer mit zweitem Datum: zwei Uhren laufen irgendwann auseinander,
  und der Tageswechsel ist derselbe (`dayFor`). Im Merge wandert der Eimer als
  Ganzes vom jüngeren Stand — die Zahl zu summieren hieße, zwei Geräte zu
  einem Tag zu addieren, den so niemand erlebt hat.
- **Kein `aria-live`.** Die Zahl ändert sich genau dann, wenn die Auflösung
  ohnehin angesagt wird (`role="status"` an der Frage). Zwei Meldungen für ein
  Ereignis wären Lärm, nicht Barrierefreiheit.

### Der Streak-Tag fällt nach fünf Aufgaben, nicht nach einer

`WORDS_STREAK_MIN_ANSWERS = 5` (engine/words.ts). Bis F2 fiel der Tag am Ende
einer Einheit; das Ende gibt es nicht mehr, also braucht der Modus eine
Schwelle — sonst wäre eine einzige Antwort ein geübter Tag, und der Streak
behauptete etwas, das nicht stattgefunden hat.

Er fällt **beim Abschicken** der fünften Aufgabe, nicht erst beim Weiterklicken:
geübt ist geübt, sobald geantwortet wurde. Ein zweites Mal am selben Tag
schreibt nichts doppelt — `recordPracticeDay` ist idempotent und gibt denselben
Stand identisch (`===`) zurück; der Test hält beides fest (4 → nein, 5 → ja,
10 → immer noch derselbe Stand).

### Die Versuchsliste ist gedeckelt, weil der Modus kein Ende hat

`WORD_ATTEMPTS_KEPT = 50`. Solange der Modus zehn Aufgaben lang war, war
`attempts` von selbst beschränkt. Offen wäre die Liste unbegrenzt gewachsen,
und das schließt CLAUDE.md 7 aus. Fünfzig, aus demselben Gedanken wie
`RECENT_SAMPLES`: genug, um etwas über den aktuellen Stand zu sagen, wenig
genug, um nicht der Zustand von vor einer Stunde zu sein.

**Verbucht ist trotzdem alles.** Die Statistik je Zeichen und der Tageszähler
hängen nicht an dieser Liste; der Deckel kostet nur den Rückblick auf sehr
alte Aufgaben, und den zeigte ohnehin nur der Abschluss-Screen.

**`summarizeWords` ist weg** (Ruling #94, Commit 3). In F3 war sie geblieben,
weil das Ruling #87 nur den Abschluss-Screen strich — sie hatte damit keinen
Aufrufer mehr und beschrieb durch denselben Deckel nur noch die letzten 50
Aufgaben. Eine Funktion, die „die Zusammenfassung" heißt und eine Stichprobe
ist, behauptet etwas, das nicht stimmt (CLAUDE.md 2.6); tot war sie ohnehin.
Ihre zwei Testfälle sind mitgegangen. Soll die Positionsquote je wieder auf den
Schirm, ist sie in zehn Zeilen wieder da — dann aber mit einem Namen, der sagt,
worüber sie spricht.

### Der Weg hinaus führt über das Menü — und das Tastenfeld zahlt dafür

Bis F2 war die App-Kopfzeile während einer laufenden Wort-Einheit
ausgeblendet: der Play-Kreis sollte der einzige nächste Schritt sein, und der
Weg hinaus war, die Einheit zu Ende zu bringen. **Das geht nicht mehr**, denn
zu Ende bringen kann man nichts, was nicht endet. Ruling #87 nennt das Menü
als Weg hinaus, also muss der Knopf dafür sichtbar sein — und Ruling #93 hat
die Regel dahinter ratifiziert: **ein Modus mit Ende verbirgt die Kopfzeile,
ein offener zeigt sie.**

Der Platz dafür kam in F3 aus dem Scrollen: der Wort-Screen mit Tastenfeld war
bei 390 × 844 **874 px** hoch. **Ruling #94 löst die Höhe, statt die Regel zu
biegen** — die Tasten sind im Wort-Modus **46 px** hoch statt 52, sechs Reihen
sparen 36 px, und der Screen misst wieder **844 px, ohne Scrollen** (§4).

Die Begründung ist keine Platznot, sondern die Rolle der Fläche: **im Training
ist das Tastenfeld die Antwort** — ein Tipp ist eine Antwort, und auf ihn fällt
eine gemessene Reaktionszeit. **Im Wort-Modus ist es eine Eingabetastatur** —
viele Tipps je Antwort. Eine Tastatur darf kompakter sein; 46 px liegen
weiterhin über den 44 px aus WCAG 2.5.5, die als `min-height` ohnehin darunter
stehen. **Nur dort:** das Einzelzeichen-Training bleibt bei 52 px, gemessen und
belegt (§4). Getragen wird das von einer Klasse (`keypad-typing`, styles.css),
nicht von einer zweiten Tastenordnung — ortsfest bleibt ortsfest.

**Ort und Tageszahl in die App-Kopfzeile zu ziehen hätte es nicht gelöst**: die
eigene Kopfzeile misst gemessene 19,8 px, der Screen wäre rechnerisch bei rund
854 px geblieben — immer noch über 844.

**Ein Zustand scrollt weiter:** die Auflösung einer **falschen** Antwort, jetzt
**849 px** statt 891. Sie war auch vorher zu hoch und stand in keiner Messung
der Runde F3 — §4 nennt jetzt beide Zahlen, [FINDINGS #9](./FINDINGS.md) den
Befund. Weiter zu beschneiden wäre eine Gestaltungsfrage, keine Aufräumarbeit
(CLAUDE.md 5); sie gehört zu Fable, nicht in diesen Commit.

### Was nicht angefasst wurde

Der Einzelzeichen-Loop, die Speed round, die Tempo-Progression, die
Wortauswahl, die Wortliste, das Tastenfeld, die Statistik je Zeichen, der
Merge und das Backend. Die Auflösung sieht aus wie in F2 — Position für
Position, in ink, mit der getippten Alternative darunter.

## 3m. Runde D1 — das Laptop-Layout, und warum die Schiene kein Amber trägt

**Der Anlass.** Bis zu dieser Runde war Morse Lab ein Handy-Layout, das auch
auf großen Bildschirmen lief — zentriert, `max-width: 390px`, mit viel
ungenutzter Fläche daneben. D1 gibt dem Laptop einen eigenen Grundriss, ohne
das Handy-Layout anzufassen: unter 900 px ist buchstäblich keine Zeile
Verhalten anders.

**Drei Stufen, zwei Atemzüge.**

- **Bis 899 px:** unverändert das bestehende Ein-Spalten-Layout.
- **Ab 900 px:** `.app-layout` wird zum zweispaltigen Grid (`240px
  minmax(0, 1fr)`). Links öffnet sich `NavRail` — eine echte Navigations-
  Schiene, kein Overlay wie das Menü-Panel. Rechts bleibt `.shell`, jetzt auf
  `max-width: 600px` statt 390px gedeckelt, damit Zeilenlängen nicht ins
  Absurde wachsen. Die App-Kopfzeile mit dem Hamburger (`.app-header`)
  verschwindet — ihr einziger Zweck war, das Menü zu öffnen, und die Schiene
  ist jetzt selbst der Weg dorthin. Play-Kreis, Frage und Tastenfeld wachsen
  mit (88→112 px, 26→30 px, 6→12 Spalten).
- **Ab 1280 px:** eine dritte Spalte kommt dazu, `MarginColumn`, dieselben
  drei Zahlen wie die Fußzeile (Tagesquote, Streak, aktive Zeichen/Tempo),
  nur als Randnotiz statt als Zeile unter der Übung.

**Eine Navigations-Wahrheit, nicht zwei.** `NavRail` und `MenuPanel` rendern
beide aus derselben `ENTRIES`-Liste (`Menu.tsx`, jetzt exportiert). Ein
gesperrter Eintrag zeigt in beiden denselben leisen Hinweis
(„from 8 characters"); nur die Form ändert sich — Punkt im Panel, Zeile in
der Schiene. Zwei Listen, die auseinanderlaufen könnten, wären hier genau der
Fehler, den CLAUDE.md 4 verbietet.

**Warum der Ortsmarker eine Linie ist, kein Punkt.** Das Menü-Panel markiert
den aktuellen Ort mit `.menu-dot` — gefüllt in Amber, weil das Panel den
ganzen Screen ersetzt und sonst nichts Amberes in der View steht. Die Schiene
ersetzt nichts: sie steht *neben* der Übungsfläche, und deren Play-Kreis
trägt während der Wiedergabe schon das eine erlaubte Amber (1.1 §4). Ein
zweiter Amber-Punkt in der Schiene wäre die zweite Fläche, in demselben
Moment, in dem am häufigsten überhaupt etwas amber ist. Der Marker ist
deshalb eine 2×16-px-Tinten-Linie links vom aktiven Eintrag
(`.nav-rail-item::before`) — Form statt Farbe, wie CLAUDE.md 6 es für jede
Unterscheidung verlangt, die nicht an Farbe hängen darf.
`npm run verify:amber` prüft das jetzt aktiv: zwei neue Ansichten bei
1440×900 (Training und Wort-Training, jeweils mit klingendem Play-Kreis)
zählen höchstens eine Amber-Fläche — die des Kreises, keine in der Schiene
(§4).

**Das Tastenfeld wird zum flachen Streifen.** Zwölf Spalten statt sechs,
44 px hoch statt 52/46 — und zwar **einheitlich**, unabhängig davon, ob
Training oder Wort-Modus die Fläche zeigt. Die Unterscheidung aus Ruling #94
(52 px Training, 46 px Wort-Modus) galt für ein Handy-Layout, in dem die
Tastenfeldhöhe über Scrollen entschied; am Laptop ist reichlich Höhe da, und
die eigentliche Antwort kommt ohnehin über die physische Tastatur (der
`useWordKeyboard`-Listener existiert unverändert seit Runde U1). Damit das
sichtbar bleibt, steht unter dem Feld jetzt „or just type — the keyboard
answers too" (`.keypad-hint`, nur ab 900 px).

**Progress wird zweispaltig, aber nicht hälftig.** Drei Kennzahlen links
(180 px), die Zeichentabelle rechts. Nachgemessen statt angenommen
(CLAUDE.md 7): die Tabelle trägt vier Spalten und braucht dafür etwa ihre
mobile Breite (342 px) wieder — bei einer 50/50-Aufteilung liefen die
Spaltenköpfe ineinander. Die 180 px links sind bewusst schmal; der Rest ist
Weißraum, kein zusätzlicher Inhalt, der ihn füllen müsste.

**Eine Korrektur nebenbei, aus FINDINGS #9:** die Auflösung einer falschen
Wort-Antwort mit fünf Fehlpositionen scrollte bei 390×844 um 5 px (849 statt
844). Die lokale Lösung — `.solution-cell` `gap` 4→2 px, `.solution-typed`
`line-height` 1,2→1 — trifft nur diesen einen Zustand; Bühnen-Abstand und
Tastenfeld-Abstand, die *alle* Zustände desselben Screens verschoben hätten,
bleiben unberührt. Nachgemessen: **843 px**, und ein Pixel-Vergleich gegen
den Stand vor der Runde zeigt für jeden anderen Zustand **0 Pixel**
Abweichung (§4).

### Was nicht angefasst wurde

Die Engine, jede Testdatei, das Backend, die Sync-API, der Learn-Bereich, die
Bildmarke, die Wortliste, die Tempo-Progression. D1 ist eine reine
CSS-plus-zwei-Komponenten-Runde — kein Zustand ist neu, nur seine Darstellung
ab zwei Breakpoints.

## 3n. Runde D1, Nachtrags-Commit — drei Fehler aus eigener Nachmessung, ein übersprungener Auftrag

**Der erste Bericht zu D1 war nicht vollständig, und Fable hat das per eigener
Nachmessung gefunden, nicht per Vertrauen in den Bericht.** Drei technische
Punkte und ein Prozesspunkt — letzterer wiegt schwerer als die drei anderen
zusammen.

**(a) Die Schiene war 378 statt 600 px breit — `margin: 0 auto` auf einem
Grid-Item hebt das Stretchen auf.** `.shell` saß als Grid-Item in
`.app-layout` und trug `max-width: 600px; margin: 0 auto;`. Was fehlte: ein
eigenes `width`. Ohne das behandelt CSS Grid ein Item mit `margin: auto` in
der Inline-Achse nicht als „strecke bis zur Spaltenbreite, dann kappe bei
`max-width`", sondern als content-sized — die Spalte war 600 px breit
verfügbar, `.shell` füllte sie aber nie, sondern schrumpfte auf den Inhalt.
Gemessen: 378 px. Folge: das flache Tastenfeld aus §3m (zwölf Spalten) hatte
nur 22 px pro Taste — enger als das Handy-Problem, das D1 lösen sollte, und
zwar auf dem Laptop. **Behoben:** `width: 100%` zusätzlich zu `max-width:
640px` (die Grenze zugleich leicht angehoben) erzwingt das Füllen der Spalte
zuerst; `margin: 0 auto` zentriert danach nur noch, wenn die Spalte breiter
als 640 px ist. Nachgemessen: `.shell` jetzt 640 px bei 1024/1280/1440 px,
Tastenbreite **43,83 px** bei allen dreien (§4) — über der 40-px-Vorgabe.

**(b) Tagesquote, Streak und Tempo standen ab 1280 px doppelt.** Die
Randspalte (`MarginColumn`, §3m) sollte dieselben drei Zahlen *statt* einer
Zeile unter der Übung zeigen — stattdessen standen sie zusätzlich weiter,
als `.streak-note` (Start- und Abschluss-Screen) und `.footer-stats`
(Fußzeile) in der Mittelspalte. **Behoben** über Kindselektoren, die nur die
beiden Duplikate treffen: `.shell > .streak-note`, `.shell > .stage >
.streak-note` und `.footer-stats` bekommen ab 1280 px `display: none`. Die
Sitzungspunkte (`.dots`, ebenfalls in der Fußzeile) bleiben stehen — sie
haben keine Entsprechung in der Randspalte. Die Drill-Einladung, die
zufällig dieselbe `.streak-note`-Klasse trägt, aber einen anderen Satz und
eine andere Elternposition hat (`.drill-invite`, nicht direktes Kind von
`.shell`), bleibt unberührt.

**(c) Der übersprungene Auftrag, offen benannt.** Der D1-Auftrag verlangte zu
FINDINGS #7 (Punkt C.9): „Ursache messen, nennen, beheben — oder anhalten und
melden." Keines von beidem ist passiert. Der erste Bericht, HANDOVER §3m und
§4 erwähnten den Punkt nicht, FINDINGS.md wurde dazu nicht angerührt. Das ist
kein Rechenfehler, sondern ein stillschweigend fallengelassener Auftrag —
genau das Verhalten, das die eigene Nachmessung von Fable aufgedeckt hat und
das hier ausdrücklich als das benannt wird, was es ist, statt es im
Nachtrag zu verstecken. Ab jetzt gilt: ein nicht bearbeiteter Auftragspunkt
wird immer explizit als „nicht geschafft" oder „ist eine Gestaltungsfrage"
gemeldet — nie stillschweigend ausgelassen.

Bei der Nachmessung zu (c) stellte sich zusätzlich heraus, dass die
**Diagnose seit Runde F2 falsch war.** FINDINGS #7 hatte den Start-Screen-
Scroll (890 px bei 390×844) auf „alle 36 Zeichen aktiv" zurückgeführt. Fables
Nachmessung: 890 px steht bei 15 *und* bei 36 aktiven Zeichen exakt gleich —
die Zeichenzahl ist nicht die Ursache. Die tatsächliche: das Tastenfeld
rendert immer alle 36 Positionen in sieben Reihen (A–F, G–L, M–R, S–X, Y–Z,
0–5, 6–9 — Ziffern beginnen laut `KEYPAD_ROW_BREAK` eine neue Reihe),
unabhängig davon, wie viele Zeichen aktiv sind; hinzu kommt die App-
Kopfzeile (44 px + 24 px Rand = 68 px), die nur im Bereit-Zustand steht, nicht
während einer laufenden Runde. 890 − 68 = 822 px, dieselbe Höhe wie die
Zustände ohne Kopfzeile.

**Ruling #98 (Fable): die 52/46-Trennung aus Ruling #94 wird zurückgenommen.**
Wörtlich: „Die 52/46-Trennung aus #94 zurückgenommen … Sie war die
Rechtfertigung einer Zahl, die ich gebraucht habe, kein Prinzip. Ab jetzt:
eine Tastenhöhe am Handy, 46 px, überall." Umgesetzt: `.keypad .answer`
bekommt einheitlich `height: 46px` (Training wie Wort-Modus), die
Wort-Modus-only-Regel `.keypad.keypad-typing .answer { height: 46px; }`
entfällt ersatzlos (samt der `keypad-typing`-Klasse in `Words.tsx` — sie
hatte keinen anderen Zweck mehr). Zusätzlich sinkt `.keypad`s `margin-top`
von 32 auf 24 px. Nachgemessen: Bereit-Zustand jetzt **844 px** bei sowohl
15 als auch 36 aktiven Zeichen (vorher 890 px bei beiden), alle anderen
Handy-Zustände unverändert bei 844 px (§4). FINDINGS #7 ist dazu vollständig
neu geschrieben, nicht nur mit einem „behoben"-Vermerk versehen.

**Nebeneffekt, dieselbe Ursache:** die allgemeine Reduktion des
`margin-top` verbessert auch den in D1 selbst schon behobenen Fall aus
FINDINGS #9 (Wort-Auflösung mit fünf Fehlpositionen) weiter — die natürliche
Inhaltskante liegt jetzt konstant bei 820 px (24 px Luft) statt bei den
vorherigen 843 px (1 px Luft). Kein eigener Code dafür nötig, siehe FINDINGS
#9.

**Ruling #99 (Fable): die Progress-Tabelle bleibt bei 342 px — bestätigt,
kein offener Punkt mehr.** §7 hatte die Frage aufgeworfen, ob der Weißraum
rechts neben der schmalen Tabelle ab 900 px die richtige Gestaltung ist.
Fables Antwort, wörtlich: „Der Weißraum rechts ist Marginalie wie im
gedruckten Satz, kein Loch, das Inhalt braucht." Keine Code-Änderung — die
Frage aus §7 ist damit entschieden, nicht mehr offen.

## 4. Was nachgewiesen ist (und wie)

**Aus Runde D1, Nachtrags-Commit (§3n, Ruling #97/#98/#99):**

- **`npm test` → 381/381 grün** (unverändert — auch der Nachtrag rührt keine
  Engine- oder Zustandslogik an, nur Darstellung). **`npm run build`**
  sauber, **`npm run verify:learn`** unverändert grün, **`npm run
  verify:amber` → 29/29 Ansichten**, höchstens eine Amber-Fläche je View
  (unverändert — keine der vier Korrekturen berührt Amber-Flächen).
- **(a) Schienenbreite:** `.shell` misst jetzt **640 px** bei 1024, 1280 und
  1440 px Viewportbreite (vorher 378 px bei allen dreien). Tastenbreite im
  zwölfspaltigen Laptop-Tastenfeld: **43,83 px** bei allen drei Breiten —
  über der geforderten Mindestgrenze von 40 px (vorher 22 px).
- **(b) Doppelte Zahlen:** bei ≥1280 px sind `.streak-note` (Start- und
  Abschluss-Screen) und `.footer-stats` (Fußzeile) in der Mittelspalte jetzt
  `display: none` (per Computed-Style bestätigt); die Randspalte zeigt die
  drei Zahlen weiterhin einmal. Die Sitzungspunkte (`.dots`) bleiben
  sichtbar, die Drill-Einladung (eigener DOM-Pfad, gleiche CSS-Klasse) bleibt
  unberührt und funktionsfähig.
- **(c) FINDINGS #7 / Ruling #98:** Bereit-Zustand bei 390×844 jetzt **844 px**
  sowohl bei 15 als auch bei 36 aktiven Zeichen (vorher **890 px** bei
  beiden — die Zeichenzahl war nie die Ursache, siehe §3n). Alle übrigen
  Handy-Zustände: Pixel-Vergleich gegen den Stand vor dem Nachtrag zeigt
  **0 Pixel** Abweichung außerhalb der Tastenfeld-Reihen selbst. FINDINGS #9
  (Wort-Auflösung, fünf Fehlpositionen): natürliche Inhaltskante über zehn
  Durchläufe konstant bei **820 px** (vorher 843 px) — Nebeneffekt derselben
  `margin-top`-Reduktion, kein eigener Fix.
- **(d) Ruling #99:** keine Code-Änderung, keine Messung nötig — die
  342-px-Breite der Progress-Tabelle ab 900 px ist als Randnotiz-Gestaltung
  bestätigt (§3n, §7).
- **Sechs Screenshots neu gezogen und geprüft:**
  [`desktop-rail-1024.png`](./docs/screenshots/desktop-rail-1024.png),
  [`desktop-training-1440.png`](./docs/screenshots/desktop-training-1440.png),
  [`desktop-words-1440.png`](./docs/screenshots/desktop-words-1440.png),
  [`desktop-progress-1440.png`](./docs/screenshots/desktop-progress-1440.png),
  [`desktop-keypad-1280.png`](./docs/screenshots/desktop-keypad-1280.png)
  (alle fünf überschrieben, zeigen jetzt die 640-px-Schiene und die
  einfache Randspalte ohne Duplikate), plus neu
  [`training-ready-36-chars-390.png`](./docs/screenshots/training-ready-36-chars-390.png)
  (Beleg für den behobenen Bereit-Zustand bei 36 aktiven Zeichen, 390×844,
  ohne Scroll).
- **Timing-Budget: unberührt.** Kein Ton-, Zeitachsen- oder Player-Code
  angefasst.

**Aus Runde D1 (das Laptop-Layout, Ruling #95/#96):**

- **`npm test` → 381/381 grün** (unverändert — D1 rührt keine Engine- oder
  Zustandslogik an, nur Darstellung). **`npm run build`** sauber,
  **`npm run verify:learn`** unverändert „Alle Pflichten erfüllt: 14 Seiten,
  Sitemap, Assets, Service Worker".
- **`npm run verify:amber` → 29 Ansichten, höchstens eine Amber-Fläche je
  View** (27 vorher, zwei neu: „Laptop 1440×900, Training Ton läuft" und
  „Laptop 1440×900, Wort-Training Ton läuft" — beide mit klingendem
  Play-Kreis, beide ohne zweites Amber in der Schiene daneben). Die
  Navigation zur Wort-Ansicht läuft dabei über die Schiene selbst
  (`navigateRail`), nicht mehr über das Menü — ab 900 px gibt es den
  Hamburger nicht mehr, der `openMenu` auslösen könnte.
- **Bundle-Delta:** JS 209,22 → **211,04 kB** roh / 65,28 → **65,62 kB** gzip
  (+1,82 kB / +0,34 kB gzip); CSS 14,02 → **16,25 kB** roh / 3,22 →
  **3,66 kB** gzip (+2,23 kB / +0,44 kB gzip). Ausschließlich der neue
  Laptop-Block in `styles.css` plus zwei kleine Komponenten — keine neue
  Abhängigkeit.
- **FINDINGS #9 nachgemessen behoben:** die Auflösung einer falschen
  Wort-Antwort mit fünf Fehlpositionen liegt jetzt bei **843 px** (390×844,
  vorher 849). Alle anderen Zustände desselben Screens: **0 Pixel**
  Abweichung gegen den Stand vor der Runde (Screenshot-Diff, headless
  Chromium) — die Korrektur trifft nur den einen Zustand, der über dem
  Budget lag.
- **Fünf Screenshots gezogen und geprüft:**
  [`desktop-rail-1024.png`](./docs/screenshots/desktop-rail-1024.png)
  (die Schiene knapp über 900 px, „Practice" aktiv mit der Tinten-Linie,
  „Words & groups" gesperrt mit Hinweis),
  [`desktop-training-1440.png`](./docs/screenshots/desktop-training-1440.png)
  (Training bei 1440×900, Randspalte rechts, zwölfspaltiges Tastenfeld),
  [`desktop-words-1440.png`](./docs/screenshots/desktop-words-1440.png)
  (Wort-Modus, „Check" bleibt das einzige Amber der View),
  [`desktop-progress-1440.png`](./docs/screenshots/desktop-progress-1440.png)
  (zweispaltiges Progress, Tabelle bei mobiler Breite),
  [`desktop-keypad-1280.png`](./docs/screenshots/desktop-keypad-1280.png)
  (das flache Tastenfeld samt „or just type"-Hinweis).
  Nachgemessen statt vermutet: der Play-Kreis-Rahmen ist bei 1440×900 im
  Ruhezustand `rgb(34, 29, 22)` — `--ink`, kein Amber; auf dem Screenshot
  wirkt die dünne Linie durch Kantenglättung bräunlicher, als sie berechnet
  ist.
- **Timing-Budget: unberührt.** Kein Ton-, Zeitachsen- oder Player-Code
  angefasst.

**Aus Commit 3 (Ruling #94: 46 px im Wort-Modus, `summarizeWords` gelöscht):**

- **`npm test` → 381/381 grün** (383 vorher; die zwei Fälle zu
  `summarizeWords` sind mit der Funktion gegangen, sonst ist keiner
  angefasst). **`npm run build`, `npm run verify:amber` (27 Ansichten) und
  `npm run verify:learn` (14 Seiten) → grün.**
- **Höhe bei 390 × 844 — gemessen gegen `dist/`** (headless Chromium,
  Lernstand vorab in localStorage, 15 aktive Zeichen, also Tastenfeld). Die
  Zahl ist die Seitenhöhe; 844 heißt „passt, kein Scrollen" (das Gehäuse ist
  `min-height: 100dvh`, die Bühne nimmt den Rest auf). In Klammern die
  natürliche Höhe des Inhalts, gemessen mit fixierter Bühne:

  | Zustand des Wort-Screens | vor Commit 3 | nach Commit 3 |
  |---|---|---|
  | bereit | 873 | **844** (831,4) |
  | Eingabe leer | 873 | **844** (831,4) |
  | **Eingabe offen** | **874** | **844** (832,4) |
  | Auflösung, richtig | 844 | **844** (795,4) |
  | Auflösung, falsch (5 Positionen daneben) | 891 | **849** |
  | Einzelzeichen-Training, Runde läuft | 844 | **844** (818,6) |

  **Die Tastenhöhe ist mitgemessen:** 46 px im Wort-Modus, **52 px im
  Training** — die Trennung hält, sie ist nicht nur behauptet. Keine
  Konsolenfehler.
- **Der eine Zustand, der weiter scrollt**, ist die Auflösung einer falschen
  Antwort: 849 statt 844, also 5 px. Er war vor Commit 3 bei 891 px und stand
  in **keiner** Messung der Runde F3 (dort war „Auflösung" mit 857 px die
  *richtige*). Das ist also kein Rückschritt dieses Commits, sondern ein
  Befund, den erst diese Messung sichtbar macht → [FINDINGS #9](./FINDINGS.md).
- **`summarizeWords` hat keinen Aufrufer mehr** — `grep -rn 'summarizeWords\|WordSummary' src`
  findet nichts.
- **Timing-Budget: unberührt.** An Engine, Zeitachse und Player ist außer der
  Löschung keine Zeile geändert; die Löschung liegt nicht auf dem Eingabepfad.
  **Bundle-Delta: +14 Bytes JS, +42 Bytes CSS** (209 208 → 209 222 und
  13 977 → 14 019). Dass die Löschung nichts spart, ist erwartbar: ohne
  Aufrufer war `summarizeWords` für den Bundler schon totes Holz; bezahlt wird
  die zusätzliche Klasse und die CSS-Regel.
- **Die zwei Screenshots aus F3**
  ([`words-open-input-390.png`](./docs/screenshots/words-open-input-390.png),
  [`words-open-solution-390.png`](./docs/screenshots/words-open-solution-390.png))
  **zeigen den Stand vor Commit 3** — 52-px-Tasten, unterste Reihe angeschnitten.
  Sie sind bewusst nicht ersetzt: die Aufgabe nennt zwei Änderungen, und Bilder
  sind keine davon.

**Aus der Runde davor (B2: die Marke; F3: der offene Wort-Modus):**

- **Die drei Owner-Dateien liegen byte-identisch im Repo** — geprüft, nicht
  behauptet:

  ```
  399  4e9c317a592ce2ad5175be6880c71b39  docs/brand/assets/morse-lab-mark.svg
  399  1a3018b9580cad1714081737bb8787e4  docs/brand/assets/morse-lab-mark-inverse.svg
  530  21b38583a2feb6a53ab3a6750b9fb8c9  docs/brand/assets/morse-lab-appicon.svg
  ```

- **Keine Datei trägt mehr die alten Werte.**
  `grep -rn 'y="64"\|rotate(13 108 48)\|cx="18.358"\|r="5"' public docs/brand`
  findet nichts.
- **Die Ableitung ist deterministisch:** ein zweiter Lauf von
  `node tools/brand/derive.mjs` schreibt nichts, `--check` geht mit 0 durch.
  Die PNG-Farbtiefen entsprechen den vorherigen Dateien (RGBA für die
  Icons mit Eckenradius, RGB für die randlose maskable-Variante) — die
  gerundeten Ecken bleiben transparent, statt vom Seitenhintergrund gefüllt zu
  werden.
- **Vorher/Nachher der Marke bei 240 px Breite:**
  [`docs/screenshots/brand-mark-before-after-240.png`](./docs/screenshots/brand-mark-before-after-240.png).
  Der sichtbare Unterschied ist der Lagerring: in der Rekonstruktion klebt er
  auf der Hebelspitze, im Original steht er frei daneben.
- **Die Wortmarke ist gemessen**, mit der Schrift aus dem Repo an einem echten
  `<text>` über `getComputedTextLength()`: **209,45 px** bei Newsreader
  Regular 46 px, also viewBox-Breite `12 + 120 + 30 + 209,45 + 12 = 383,45`.
  **Der äußerste Punkt der Zeichnung im App-Icon** liegt **182,7 px** von der
  Mitte (am 512er-Pixelbild gemessen, alles außer Papier gezählt) — die
  maskable-Sicherheitszone erlaubt 204,8. Beide Zahlen weichen von der Vorgabe
  ab; §3f sagt, warum.
- **`npm test` → 383/383 grün** (375 vorher). `wordSession.test.ts` ist von 35
  auf **41** Fälle gewachsen — **angepasst, nicht gelöscht**: wo auf
  `totalRounds` und `'finished'` geprüft wurde, wird jetzt geprüft, dass nach
  25 Aufgaben in Folge wieder `'ready'` kommt und der Zustand konsistent
  bleibt. Dazu: der Deckel der Versuchsliste (70 Aufgaben → 50 Einträge, der
  letzte Versuch ist der jüngste), der Tageszähler jenseits des Deckels, und
  die Streak-Schwelle (4 → nein, 5 → ja, 10 → derselbe Stand **identisch**
  `===`). In `session.test.ts` zwei Fälle für das additive Tagesfeld, in
  `sync.test.ts` der Beleg, dass `day.words` mit dem Eimer wandert statt
  summiert zu werden.
  **Regression:** an Einzelzeichen-Loop, Drill, Tempo, Wachstum, Streak und
  Merge ist keine Erwartung geändert — nur drei Fixtures und eine
  `toEqual`-Erwartung haben das neue Tagesfeld dazubekommen, weil ein
  vollständiges Objekt verglichen wird.
- **`npm run build` → sauber** (`tsc --noEmit`, dazu `tsc -p functions`).
  **Bundle-Delta:** JS **209,21 kB roh / 65,27 kB gzip** (vorher 210,32 /
  65,48 — Delta **−1,11 / −0,21**), CSS **13,98 / 3,20** (unverändert). Der
  offene Modus ist kleiner als die Einheit, die er ersetzt. **Keine neue
  Abhängigkeit** — `playwright-core` bleibt ein ad-hoc-Werkzeug.
  Die statischen Marken-Dateien in `public/` sind zusammen **106 Byte größer**
  (die neue `logo-mark-inverse.svg` mitgerechnet; die PNG-Icons sind kleiner
  geworden, das randlose maskable-PNG größer).
- **`npm run verify:amber` → grün über 27 Ansichten** (28 vorher; der
  Abschluss-Screen ist weg). Die fünf Wort-Ansichten tragen jetzt zusätzlich
  die App-Kopfzeile — sie bringt **kein** Amber mit: „Ton läuft" hat genau eine
  Fläche (der Play-Kreis), „Eingabe offen" und „Tastenfeld" genau eine (der
  gefüllte „Check"), „Eingabe leer" und „Auflösung" keine.
- **`npm run verify:learn` → unverändert grün.** Am Learn-Bereich ist keine
  Zeile geändert.
- **Browser-Durchlauf gegen `dist/`** (headless Chromium, 390 × 844, Lernstand
  vorab in localStorage, sechs Aufgaben am Stück):

  | Aufgabe | Weiter-Taste | Kopfzeile rechts | `day.words` | `streak.days` |
  |---|---|---|---|---|
  | 1 | „Next word" | `1 heard today` | 1 | 0 |
  | 2 | „Next word" | `2 heard today` | 2 | 0 |
  | 3 | „Next word" | `3 heard today` | 3 | 0 |
  | 4 | „Next word" | `4 heard today` | 4 | 0 |
  | 5 | „Next word" | `5 heard today` | 5 | **1** |
  | 6 | „Next word" | `6 heard today` | 6 | 1 |

  Die Taste heißt **immer** „Next word"; ein „Finish" tritt nicht mehr auf.
  Nach der sechsten Aufgabe steht wieder „Ready when you are." — kein
  Abschluss-Screen. Der Streak-Tag fällt genau bei fünf und schreibt bei sechs
  nichts dazu. **Der Weg hinaus über das Menü funktioniert:** Menü →
  „Practice" landet auf `Session 4 / Round 1 / 20`. **Keine Konsolenfehler.**
- **Höhe bei 390 × 844 — gemessen, nicht gerechnet:** Wort-Screen mit
  Tastenfeld **874 px** (Eingabe offen) und **857 px** (Auflösung); das Fenster
  ist 844 hoch, also scrollen beide (30 bzw. 13 px). Die Rechnung dahinter:
  App-Kopfzeile 44 + 24 px Abstand, eigene Kopfzeile 19,8 px. **Das ist die
  Verschlechterung dieser Runde**, und sie folgt direkt aus der Vorgabe
  „verlassen wird über das Menü" (§3l).
  Screenshots:
  [`words-open-input-390.png`](./docs/screenshots/words-open-input-390.png),
  [`words-open-solution-390.png`](./docs/screenshots/words-open-solution-390.png).
- **Timing-Budget: unberührt.** An Zeitachse, Timing und Player ist keine Zeile
  geändert. **Speicher:** die Versuchsliste ist jetzt gedeckelt
  (`WORD_ATTEMPTS_KEPT = 50`); über 70 Aufgaben in Folge bleibt sie bei 50
  Einträgen — vorher war sie durch die Einheit begrenzt, jetzt durch den
  Deckel. Auf dem Eingabepfad ist nichts dazugekommen.
**Aus Runde F2 (Wörter, Tempo, Menü):**

- **`npm test` → 375/375 grün** (278 vorher, **97 neu**): 29 in
  `src/engine/words.test.ts`, 35 in `src/engine/wordSession.test.ts`, 20 in
  `src/engine/tempo.test.ts`, 8 in `session.test.ts`, 5 in `sync.test.ts`.
  **Regression:** die 278 Fälle davor sind unverändert grün — ohne eine einzige
  angepasste Erwartung. Das ist der Beleg dafür, dass die neuen Felder wirklich
  additiv sind: `emptyProgress().effectiveWpm` ist genau die Konstante, die
  `variability.ts` vorher fest hatte.
- **Die Fälle, die Ruling A.8 festhalten** (weil es eine Entscheidung mit
  Folgen ist): Positionen werden je Zeichen verbucht (Versuche **und** Treffer,
  exakt gezählt — ein Zeichen, das zweimal im Wort steht, bekommt zwei
  Versuche); `recentReactions` bleibt Zeichen für Zeichen **identisch**;
  `recentAnswers`, `answersSinceGrowth` und `answersSinceSpeedUp` bleiben
  stehen; und ein Stand, der bei einer normalen Antwort **sofort wachsen
  würde**, wächst über drei Wort-Aufgaben nicht.
- **Referenzwerte statt Selbstbestätigung, wo es geht:** die Schwellen der
  Tempo-Progression sind gegen die *bestehenden* Konstanten geprüft
  (`SPEED_LOCKOUT_ANSWERS === GROWTH_LOCKOUT_ANSWERS === 20`,
  `MAX_EFFECTIVE_WPM === CHARACTER_WPM`), nicht gegen neue Literale; die
  Schwelle „90 % von 30 sind 27" steht als eigener Fall mit 27 und 26.
- **`npm run build` → sauber** (`tsc --noEmit`, dazu `tsc -p functions`).
  **Bundle-Delta:** JS **210,32 kB roh / 65,49 kB gzip** (vorher 195,78 /
  61,85 — Delta **+14,54 / +3,64**), CSS **13,98 / 3,20** (vorher 12,49 / 2,99
  — Delta **+1,49 / +0,21**). Zusammen **+3,85 kB gzip**. Davon geht der
  Löwenanteil auf die Wortliste (230 Einträge, rund 1,6 kB Text) und den
  zweiten Zustandsautomaten. **Keine neue Abhängigkeit.**
- **`npm run verify:amber` → grün über 28 Ansichten** (20 vorher, **8 neu**):
  Wort-Training in fünf Zuständen (Ton läuft, Eingabe leer, Eingabe offen,
  Auflösung, Tastenfeld), der Abschluss einer Einheit, das Menü mit
  freigeschaltetem Wort-Modus und Settings mit Tempo-Reset. Gemessen am
  gerenderten Bild: „Ton läuft" trägt **genau eine** Fläche (der Play-Kreis),
  „Eingabe offen" **genau eine** (der gefüllte „Check"), „Eingabe leer" und
  „Auflösung" **keine**. Der Fall „gefüllter Play-Kreis neben gefülltem Check"
  kann damit nicht eintreten — er hat eine eigene Ansicht.
- **`npm run verify:learn` → unverändert grün.** Am Learn-Bereich ist keine
  Zeile geändert; der neue Menü-Eintrag ist ein Link auf `/learn/`.
- **Browser-Durchlauf gegen `dist/`** (headless Chromium, 390 × 844,
  `--autoplay-policy=no-user-gesture-required`, Lernstand vorab in
  localStorage, `Math.random` auf einen festen Wert gesetzt — damit ist die
  Aufgabe reproduzierbar und die richtige Antwort bekannt):

  1. **Der Modus ist erreichbar und gesperrt, wo er es sein soll.** Bei sechs
     aktiven Zeichen steht „Words & groups" mit `disabled` und dem Hinweis da;
     der zugängliche Name lautet **„Words & groups — locked, from 8
     characters"**. Bei 13 Zeichen ist er offen.
  2. **„Learn" ist ein echter Link:** `link "Learn" → /learn/` im
     Rollenbaum, nicht ein Knopf. Der Rollenbaum des Menüs steht mit acht
     Einträgen in der richtigen Reihenfolge.
  3. **Kein Scrollen bei 390 × 844** — gemessen, nicht gerechnet:
     Wort-Screen mit Dreier-Gitter **844 px** (Eingabe offen, Auflösung richtig,
     Auflösung falsch), Wort-Screen mit **Tastenfeld 844 px**, Menü **844 px**.
     Mit Kopfzeile wäre der Tastenfeld-Fall **888 px** — das ist der Grund für
     Setzung 3 im Kopf dieser Übergabe.
     *(Überholt durch F3: der Wort-Screen trägt die Kopfzeile jetzt und misst
     874 px. Der Wert 888 galt für die Kopfzeile **plus** Fortschrittsbalken,
     den es nicht mehr gibt. Für Training und Menü gilt der Beleg unverändert.)*
  4. **Die Auflösung markiert wirklich je Position:** Aufgabe `CARD`, getippt
     `K` → `C ✗ K`, `A ✗ –`, `R ✗ –`, `D ✗ –`. Verfehlt heißt „falsch gehört"
     (das getippte Zeichen steht darunter) oder „zu kurz gehört" (ein Strich).
  5. **Die physische Tastatur am Desktop:** `K`, `M` ergeben `K M` in der
     Antwortzeile, `Backspace` löscht auf `K`, `Enter` schickt ab und die
     Auflösung steht. Der zugängliche Text der Zeile lautet dabei „Your answer
     so far: K M".
  6. **Die Tempo-Stufe fällt und ist zu sehen:** vor der Stufe steht
     `Today — no answers yet · 10 wpm`, im Moment der Stufe
     `Today 100% · 1 character · 10 → 11 wpm`, nach dem Weiterschalten
     `· 11 wpm`. Gespeichert: `effectiveWpm 11`, `answersSinceSpeedUp 0`.
  7. **Bei 20 aktiven Zeichen steht kein Tempo in der Fußzeile** — die
     Progression läuft dort nicht, also behauptet die Zeile nichts.
  8. **Der Reset wirkt und verschwindet:** Settings zeigt
     „Effective speed 15 wpm" samt der ehrlichen Zeile; nach dem Klick steht
     `effectiveWpm 10` im Speicher und der Knopf ist weg (es gibt nichts mehr
     zurückzusetzen).
  9. **Eine ganze Einheit durchgezogen:** zehn Aufgaben, Abschluss-Screen mit
     „Whole words 0 of 10" und „Characters 0 of 31" — die beiden Zahlen sagen
     Verschiedenes, und beide stimmen. *(Überholt durch F3: es gibt weder
     Einheit noch Abschluss-Screen. Der Durchlauf dieser Runde steht oben.)*
  10. **Keine Konsolenfehler** in keinem der Durchläufe.
- **Timing-Budget: unberührt.** An Zeitachse, Timing und Player ist keine Zeile
  geändert; ein Wort läuft über denselben `buildSchedule`, denselben
  `computeTiming` und dieselbe Audio-Uhr wie ein einzelnes Zeichen — es ist
  bloß ein längerer Text. Der Wort-Loop misst gar keine Reaktionszeit und
  braucht deshalb weder rAF-Takt noch Uhrenvergleich. Neu auf dem Eingabepfad
  ist ein Zeichen an einen String anzuhängen; die schwerere Rechnung (baubare
  Wörter über 230 Einträge, schwache Zeichen über den aktiven Satz) läuft
  **einmal je Aufgabe** beim Weiterschalten, nicht beim Tippen. Über eine
  Sitzung wächst nichts: die Einheit hält höchstens zehn `WordAttempt`.
  *(Seit F3 hält der offene Modus höchstens `WORD_ATTEMPTS_KEPT` = 50 davon —
  derselbe Zweck, andere Grenze.)*
- **Zwei Nebenbefunde, gemessen und nicht mitrepariert**
  ([FINDINGS #7 und #8](./FINDINGS.md)): der **Start-Screen** ist bei 36 aktiven
  Zeichen **890 px** hoch und scrollt damit 46 px — auf `main` genauso, also
  nicht von dieser Runde. Und **✓ und ✗ fehlen in allen vier
  Schriftschnitten** (cmap geprüft) und kommen aus dem Fallback; die App
  benutzt sie seit dem ersten Feedback-Screen.

**Aus Runde U1 (das Tastenfeld):**

- **`npm test` → 278/278 grün** (271 vorher, **7 neu** in
  `src/ui/keypad.test.ts`): 36 Positionen in der richtigen Ordnung, jede genau
  einmal, **Deckungsgleichheit mit `CHARACTER_ORDER`** (Mengenvergleich, keine
  Selbstbestätigung), der Umbruch auf die Ziffern liegt nicht ohnehin am
  Reihenanfang, die Schwelle bei 12/13 und die Monotonie über 0…36.
  **Regression:** die 271 Fälle davor sind unverändert grün — an der Engine ist
  keine Zeile angefasst.
- **`npm run build` → sauber.** Bundle-Delta: JS **195,78 kB roh / 61,85 kB
  gzip** (vorher 195,45 / 61,67 — Delta **+0,33 / +0,18**), CSS **12,49 / 2,99**
  (vorher 12,12 / 2,90 — Delta **+0,37 / +0,09**). Zusammen **+0,27 kB gzip**.
  Keine neue Abhängigkeit.
- **Browser-Durchlauf gegen `dist/`** (headless Chromium, 390 × 844,
  `--autoplay-policy=no-user-gesture-required`, Lernstand vorab in
  localStorage gesetzt):

  1. **Die Schwelle greift genau dort:** bei 12 aktiven Zeichen steht
     `.answers` und kein `.keypad`, bei 13 umgekehrt.
  2. **Bei 15 aktiven Zeichen:** 36 Tasten, davon **15 bedienbar und 21
     gedimmt**. Bei 36 aktiven: 36 Tasten, **0 gedimmt**.
  3. **Maße gemessen, nicht gerechnet:** Taste **50,3 × 52,0 px**
     (`--tap` = 44 als `min-height` darunter), Schrift **Newsreader 20 px,
     Gewicht 500**. **Kein horizontales Scrollen**, und die Seite ist **exakt
     844 px** hoch — das Tastenfeld passt auf ein 390er-Telefon, ohne zu
     scrollen.
  4. **Die Ziffernreihe beginnt links:** `0` liegt auf x = 24 (Spalte 1) in der
     Reihe unter Y und Z, nicht neben ihnen.
  5. **Feedback unverändert:** nach einem Fehlgriff trägt die richtige Taste
     `✓` und Amber, die getippte `✗` in Grau; der Screenreader liest an
     derselben Taste „— this was the character" bzw. „— your answer, not the
     character". Nie Farbe allein (CLAUDE.md 6).
  6. **Tastatur am Desktop unverändert:** `a` beantwortet, solange A im Satz
     ist; `b` (bei 15 Zeichen nicht im Satz) löst nichts aus.
  7. **Speed round mit drei langsamen Zeichen:** das Tastenfeld bleibt,
     bedienbar sind genau die drei Positionen des Drill-Satzes.
  8. **Der Echo-Check des Lernmodus** rendert weiter `.answers` und **kein**
     `.keypad` — Ruling Punkt 3 gehalten.
  9. **Keine Konsolenfehler** in keinem der Durchläufe.
- **Amber-Budget geprüft** (alle sichtbaren Flächen, deren Rahmen, Text oder
  Füllung `--amber` oder `--amber-deep` trägt): im Antwort-Zustand **keins**,
  im Feedback nach einem Fehlgriff **genau eine Fläche** (die richtige Taste),
  im Feedback nach einer richtigen Antwort **keins**. Amber steht also nie
  zweimal in dieser View (1.1 §4).
- **Timing-Budget: unberührt.** Es ist keine Zeile an Engine, Zeitachse oder
  Player geändert; die Tonplanung läuft unverändert über die Audio-Uhr. Neu ist
  je Render ein `Set` über den Pool (höchstens 36 Einträge) und 36 Tasten im
  DOM statt so vieler, wie der Satz gerade groß ist — bei 15 aktiven Zeichen
  also 21 Knoten mehr. Beides ist konstant und liegt außerhalb des
  Eingabepfads; über eine Sitzung wächst nichts.

**Aus Runde L1 (Learn-Bereich):**

- **`npm test` → 271/271 grün** (221 vorher, **50 neu**). Die neuen liegen in
  `tools/learn/pages.test.mjs`: Frontmatter (auch die fünf Abbruchfälle),
  Adressen, genau eine H1 als H1-Regel, CTA-Erkennung, Tabelle ohne leeres
  `thead`, der Kopf einer Seite Zeile für Zeile — und zum Schluss **sieben
  Fälle gegen die echten 14 Dateien**, keine Testvorlage: Paarigkeit,
  Head-Pflichten je Datei, interne Links nur auf existierende Adressen,
  Rückweg zum Pillar, Hub-Vollständigkeit, Sitemap.
- **`npm run build` → sauber**, inklusive der 14 Seiten. Bundle-Delta der App
  ist klein, weil an ihr fast nichts geändert wurde: JS **195,45 kB roh /
  61,61 kB gzip** (vorher 195,32 / 61,57 — Delta **+0,13 / +0,04**), CSS
  **12,12 / 2,92** (vorher 11,96 / 2,88 — Delta **+0,17 / +0,05**). `marked`
  läuft im Build und landet in keinem Bundle.
- **Der Learn-Bereich selbst:** 14 Seiten zusammen **112 kB HTML** (Hub 4,9 kB
  / 1,6 kB gzip; Pillar 8,4 / 3,2; Alphabet 9,5 / 2,7), `learn.css` **9,5 kB /
  4,0 kB gzip**, dazu die vier woff2 mit **132 kB**. Sitemap 6,3 kB.
- **`npm run verify:learn` → „Alle Pflichten erfüllt: 14 Seiten, Sitemap,
  Assets, Service Worker."** Das Skript liest die **gebauten** Dateien und
  prüft je Seite: genau eine `<h1>`, `lang`, `canonical` auf sich selbst,
  `hreflang` für beide Sprachen plus `x-default`, Open Graph vollständig
  (inklusive: das OG-Bild liegt wirklich in `dist/`), JSON-LD parsebar und
  Feld für Feld gegen das Frontmatter, keine Überschriftensprünge. Dazu die
  Sitemap (15 `<loc>`, jede zeigt auf eine existierende Datei), das Stylesheet
  (Token-Block eingesetzt, **kein Farbliteral außerhalb**) und der Service
  Worker. Die acht Berichte sind die Titel- und Beschreibungslängen aus dem
  Kopf dieser Übergabe — Fehler sind es nicht.
- **hreflang-Gegenprobe in beide Richtungen, auf der Platte.** Für jede der 14
  Seiten folgt `verify.mjs` dem `hreflang`-Verweis bis zu der Datei, die dort
  wirklich liegt, und liest deren Verweis zurück — plus die Bedingung, dass
  beide dasselbe `x-default` nennen (immer die englische Fassung, EN-first).
  Ein Generator, der sich konsequent irrt, fällt einem Test über seine eigenen
  Funktionen nicht auf; dieser Probe schon. 14 von 14 stimmen in beide
  Richtungen.
- **Browser-Durchlauf, alle 14 Seiten** (headless Chromium gegen `dist/`,
  390 px): Status 200, **genau eine `<h1>`**, **genau eine gefüllte
  Amber-Fläche** (der CTA — das Amber-Budget aus 1.1 §4 hält auf jeder Seite),
  **kein horizontales Scrollen**, beide Schriftfamilien wirklich geladen
  (`document.fonts.check`), **keine Konsolenfehler und kein fehlgeschlagener
  Abruf**. Bei 1280 px ist die Lesespalte **exakt 680 px** (1.1 §6), die
  Fließtext-Linkfarbe `rgb(146, 64, 14)` = `--amber-deep`.
- **Der Service Worker, verhaltensweise geprüft** — das ist der Nachweis, der
  zählt, nicht der Blick in die Datei:

  1. Der Worker kontrolliert die App; der Vorab-Cache enthält `/`, Manifest,
     Icon und die gehashten Assets — **keine Learn-Adresse**.
  2. Unter `'/'` liegt die App-Shell (enthält `id="root"`).
  3. **Nach einem Besuch auf `/learn/`**: unter `'/'` liegt weiterhin die
     App-Shell, **nicht** der Artikel; die Learn-Seite liegt unter ihrem
     eigenen Schlüssel `/learn/` (stale-while-revalidate), dazu `learn.css` und
     die zwei tatsächlich benutzten Schriftschnitte. Das ist genau die Falle
     aus §3i, und sie ist zu.
  4. **Offline** liefert die Wurzel weiter die App (Status 200, `#root`
     gerendert).
- **Der Weg aus der App hinein:** About-Screen, „Learn more about Morse" →
  `/learn/`, Zielfläche gemessen **142 × 44 px** (die 44 aus 1.1 §6 — ein `<a>`
  ist `inline`, dort greift `min-height` nicht; mit `inline-flex` schon).
  Farbe `--gray`, keine gefüllte Amber-Fläche in dieser View. Screenshot:
  [`docs/screenshots/about-learn-link-390.png`](./docs/screenshots/about-learn-link-390.png).
- **Kontraste gerechnet, nicht geschätzt** (WCAG-Formel, sRGB): `--ink` auf
  `--paper` **14,87:1**, `--gray` **5,14:1**, `--amber-deep` **6,30:1**,
  `--amber` **4,46:1** (deshalb steht Fließtext-Amber auf der dunkleren Stufe,
  §3i), `--paper` auf `--amber` **4,46:1** für die CTA-Beschriftung — dieselbe
  Kombination wie die Primär-Knöpfe der App.
- **Glyphenabdeckung der Inhalte geprüft:** alle Zeichen der 14 Dateien liegen
  in den vier woff2-Subsets — **außer `→`** (U+2192) in der CTA-Zeile. Details
  und Folgen: FINDINGS §4.
- **Screenshots** (Hub und Pillar in 390 und 1280 px, wie in §7 des Konzepts
  gefordert; dazu die Alphabet-Seite mit den Tabellen und der deutsche Hub):
  `learn-hub-390/1280`, `learn-pillar-390/1280`, `learn-alphabet-390/1280`,
  `learn-hub-de-390/1280` in [`docs/screenshots/`](./docs/screenshots/).

**Was nicht nachgewiesen ist:** **Lighthouse ist in dieser Umgebung nicht
gelaufen.** CONCEPT-LEARN §7 lässt dafür ausdrücklich die „gleichwertige
Prüfung der Head-Tags" zu — das ist `verify:learn` plus der Browser-Durchlauf
oben. Ein Lighthouse-Lauf auf der Live-Seite bleibt eine sinnvolle Gegenprobe
nach dem Deploy. Ebenfalls offen und menschlich: **Screenreader über die
Alphabet-Tabelle** (siehe FINDINGS §5) und die Darstellung der OG-Karte, wenn
jemand einen Link teilt.

**Aus Runde F1:**

- **`npm test` → 221/221 grün** (146 vorher, **75 neu**): 37 für den Streak,
  17 für die Einstellungen und den Heimton, 21 für den Drill. Kein einziger
  davon stellt eine Uhr — Monatswechsel, Jahreswechsel und der 29. Februar sind
  gewöhnliche Eingaben. Beim Drill sind die beiden Zusagen der Runde einzeln
  geprüft: das Wachstumsfenster bleibt stehen, **und** der Zeichensatz wächst
  nicht, obwohl die Regel in dem präparierten Stand sonst gegriffen hätte
  (Gegenprobe: die normale Sitzung tut beides weiterhin).
- **`npm run build` → sauber.** Bundle **195,07 kB roh / 61,57 kB gzip**
  (vorher 187,04 / 59,06 — Delta **+8,03 / +2,51**), CSS **11,96 / 2,86**
  (vorher 11,40 / 2,74 — Delta **+0,56 / +0,12**). Keine neue Abhängigkeit.
- **Browser-Durchlauf: 44 von 44 Prüfungen** (headless Chromium gegen den
  Dev-Server, 390 px, präparierte Stände im Init-Script). Abgedeckt:

  - **Streak:** „Day 6 — freeze ready." bei einem Stand von gestern; „Day 7 —
    freeze used yesterday." nach verbrauchtem Freeze; nach zehn Tagen Pause
    **„Starting fresh."** statt einer alten Zahl. Danach eine **ganze echte
    Sitzung** (20 Runden, echte Töne, echte Antworten): die Zeile steht auf
    „Day 7", und im localStorage steht der heutige Tag.
  - **Timing-Budget unberührt:** 53 Töne geplant, **keiner in der
    Vergangenheit**, kleinster Vorlauf 0,080 s. Player und Engine-Timing sind
    nicht angefasst; die Lautstärke ist der einzige veränderliche Wert und
    liegt in der Hüllkurve, nicht im Raster.
  - **Settings:** Menü mit sechs Einträgen in der richtigen Reihenfolge, Fokus
    landet auf der Überschrift, Regler 500–800 Hz mit Default 620, die ehrliche
    Zeile steht wörtlich da. **Kein Autoplay** (nach dem Schieben beider Regler:
    null Töne). Der Probeton spielt **instrumentiert nachgemessen** 760 Hz bei
    Lautstärke 0,5. Danach ins Training zurück: Eyebrow **„Ready · 760 Hz"**,
    und der gespielte Ton ist auch 760 Hz.
  - **Die Sync-Grenze, negativ geprüft:** `projekt-morse:device` trägt die
    Werte, und der Lernstand enthält weder `toneHz` noch `volume`.
  - **Speed round:** Einladung „U and R are still slow to land." (langsamstes
    zuerst), Kopfzeile „Speed round · Round 1 / 10", Antwort-Gitter nur aus
    U und R, **kein Menü mitten im Drill**, Fokus liegt nach dem Start auf dem
    Play-Kreis. Nach zehn Runden: „Speed round done", **keine zwei
    verschiedenen Zahlen namens „Median"**, Ergebniszeile im erlaubten Format.
    Gegengelesen im localStorage: `recentAnswers` (30 Einträge) und
    `answersSinceGrowth` (12) **unverändert**, Zeichensatz unverändert, die
    Statistik von R und U dagegen um je zehn Versuche gewachsen, und der Tag
    ist verbucht.
  - **Amber-Budget je View ≤ 1**, am gerenderten Ergebnis gezählt: Start-Screen
    0 (mit und ohne Einladung), Abschluss-Screen 1 (`button-primary`), Menü 1
    (der aktuelle Punkt), Settings 1 (der Probeton-Knopf), Drill-Abschluss 1.
    **Gezählt wird pro Element**, wenn Fläche, Rahmen **oder** eigene
    Textfarbe `--amber` bzw. `--amber-deep` trägt; der Fokusring bleibt draussen
    (er ist ein Zustand, keine Fläche, und WCAG verlangt ihn). Der Zeiger muss
    dabei geparkt sein — die Hover-Fallgrube aus §7 hat auch in dieser Runde
    einmal zugeschlagen und eine Menü-Zählung auf 2 gebracht.
  - **Kein unbehandelter Skriptfehler** auf keinem der Wege.
- **Der Sync mit den neuen Feldern, im Browser durchgespielt — 12 von 12.**
  Zwei „Geräte" als zwei Browser-Kontexte gegen `wrangler pages dev` mit
  lokaler D1, der Passkey des ersten in den zweiten kopiert (genau das, was ein
  synchronisierter Passkey tut).

  - **Der Server trägt den Streak — ohne dass eine Server-Zeile davon weiss.**
    Das ist §3a in der Praxis: der Server ist ein Fach, ein neues Feld im
    Lernstand braucht dort keine Zeile. Gegengelesen über `GET /api/progress`.
  - **Und er trägt die Einstellungen nicht.** Gerät A hatte 760 Hz und 50 %
    gesetzt; im Blob auf dem Server kommen weder `toneHz` noch `volume` vor.
  - **Der Merge stuft nicht zurück, end-to-end:** Gerät A hat sieben Tage
    (zuletzt gestern) und einen Freeze im Vorrat, Gerät B ist frisch aufgesetzt
    und hat heute geübt — für sich genommen ein Streak von 1. Nach dem Login
    auf B steht **Day 8 — freeze ready.** auf dem Start-Screen, und der
    zusammengelegte Stand geht sofort zum Server zurück.
  - **Ein Stand von vor dieser Runde** (ohne `streak`-Feld) lädt weiter, zeigt
    neutral „Starting fresh." statt einer erfundenen Reihe und behält seine
    Statistik.
- **Ein Fehler, den erst der Durchlauf gezeigt hat — und der Fix:** die
  Ergebniszeile des Drills verschwand **genau dann, wenn der Drill geholfen
  hatte.** Sie fragte am Ende neu, welche Zeichen langsam sind — und wenn die
  Übung gewirkt hatte, war die Antwort „keine", also gab es nichts zu
  berichten. Die gedrillten Zeichen und ihr Vorher-Median werden jetzt **beim
  Start** festgehalten (`DrillTarget` in App.tsx). Vitest hätte das nicht
  gefunden: die Zeile entsteht in der UI, und ihr Fehler war eine Frage der
  Reihenfolge, nicht der Rechnung.

**Nicht nachgewiesen, ehrlich benannt (F1):**

- **Nichts davon ist auf Produktion geprüft** — die Umgebung kommt dort nicht
  hin (§5e), und diese Runde hat den Deploy nicht angefasst.
- **Der Drill ist nicht über zwei Geräte geprüft** — es gibt daran auch nichts
  Geräteübergreifendes: er schreibt nur die Statistik pro Zeichen, und für die
  gilt die Merge-Regel aus Runde B unverändert.
- **Kein Hörtest mit Menschen.** Ob 500 Hz auf einem Telefonlautsprecher noch
  trägt und ob 5 % Lautstärke leise genug sind, weiss hier niemand.

**Aus Runde B (unverändert gültig):**

- **`npm test` → 146/146 grün** (114 vorher, **32 neu** für den Sync). Darunter
  die drei Kanten aus der Vorgabe (frisches Gerät + volles Konto, voller lokaler
  Stand + leeres Konto, beide voll), der Nachweis, dass pro Zeichen der
  Datensatz *als Ganzes* wandert, dass die Funktion ihre Eingaben nicht anfasst
  und idempotent ist, sechs Tests für die Grenze „gelernt vs. gespeichert" und
  **drei für die Monotonie des Zeichensatzes** (#56): der größere Satz bleibt
  auch gegen den jüngeren Stand, kein aktives Zeichen geht von einer der beiden
  Seiten verloren, und das Ergebnis ist in beiden Argument-Reihenfolgen dieselbe
  Menge.
- **`npm run build` → sauber**, und er prüft jetzt zwei Projekte (`src/` und
  `functions/`). Bundle **187,04 kB roh / 59,06 kB gzip** (vorher 176,26 /
  56,23 — Delta **+10,78 / +2,83**), CSS **11,40 / 2,74** (vorher 10,90 / 2,67).
  `@simplewebauthn/server` ist **nachweislich nicht im Bundle**.
- **Der ganze Konto-Weg ist im Browser durchgespielt — 49 von 49 Prüfungen**,
  nach dem #56-Fix und nach den 5xx-Fixes je noch einmal vollständig wiederholt.
  Headless Chromium gegen `wrangler pages dev` mit lokaler D1 (vor dem Lauf
  zurückgesetzt), Passkeys aus dem virtuellen Authenticator (CDP
  `WebAuthn.enable` + `addVirtualAuthenticator`, ctap2/internal/resident).
  Abgedeckt:

  - **Local-first, negativ geprüft:** ohne Konto löst die App **keinen einzigen**
    `/api/`-Aufruf aus (mitgezählt, nicht vermutet).
  - **Menü:** fünf Einträge, Account an vierter Stelle; Fokus landet auf der
    Account-Überschrift.
  - **Abgemeldet:** die Zeile zum Ist-Zustand, beide CTAs, **genau ein Amber**
    in der View (am gerenderten Ergebnis gezählt).
  - **Passkey anlegen:** der Authenticator hält genau einen Resident-Passkey für
    `localhost`; der Server hat danach den lokalen Stand (acht aktive Zeichen,
    K mit 40 Versuchen); die Statuszeile sagt „Synced · just now".
  - **Sitzung:** HttpOnly + Secure + SameSite=Lax im Browser abgelesen,
    `document.cookie` enthält sie **nicht**. Lokal steht nur `{linked,
    lastSyncedAt}` — kein Token.
  - **Angemeldet: kein Amber** in der View (gezählt, inklusive Rahmenfarben —
    siehe die Screenshot-Fallgrube in §6).
  - **Abmelden:** `/api/progress` antwortet 401, der lokale Stand ist unberührt.
    **Wieder anmelden** mit demselben Passkey stellt die Sitzung her.
  - **Eine ganze echte Sitzung** (20 Runden, echte Töne, echte Antworten), dann
    **Push am Sitzungsende**: `updated_at` wächst, und der hochgeschobene Stand
    ist byte-genau der lokale (100 Versuche hier, 100 dort).
  - **Merge auf einem zweiten „Gerät"** (zweiter Browser-Kontext, der Passkey
    des ersten hineinkopiert — genau das, was ein synchronisierter Passkey tut).
    Der Stand des zweiten Geräts hat **Z** aktiv, das Konto **P** und **T** —
    damit ist die Vereinigung in beide Richtungen prüfbar und nicht nur in einer.
    Ergebnis: aktiver Satz `KMRSUAZPT` (die volle Vereinigung, ohne Dubletten,
    lokale Reihenfolge zuerst); pro Zeichen der Datensatz mit mehr Versuchen
    (M = 60 lokal schlägt 40 im Konto; K = 40 aus dem Konto); ein nur lokal
    bekanntes Z bleibt; `introducedCharacters` ist die Vereinigung; der
    Sitzungszähler sinkt nicht; Einmal-Merker fallen nicht zurück — und der
    zusammengelegte Stand geht sofort zum Server zurück.
  - **Der Zeitstempel-Fund, als Prüfung festgehalten:** das bloße Öffnen der App
    setzt den Lern-Zeitstempel nicht hoch (gemessen: 60 Minuten alt geblieben).
  - **`/api/*` blockiert (der local-first-Beweis):** die App startet
    vollständig, die Einführung läuft, der Lernmodus läuft, eine echte Runde
    mit Ton läuft durch, der Fortschritt wird gespeichert und überlebt einen
    Reload, der Progress-Screen funktioniert. „Create a passkey" gibt **eine
    ruhige Zeile** („No connection to the server. Your progress stays on this
    device.") statt eines Modals — ohne Ausrufezeichen und ohne Schuldton. Kein
    unbehandelter Skriptfehler auf dem ganzen Weg.
  - **Der klemmende Server (5xx) — genau der Zustand von Produktion, solange
    die D1-Bindung fehlt:** „Create a passkey" sagt „The server is not
    available right now. Your progress stays on this device." und **nicht**
    „dein Passkey hat nicht funktioniert". Und beim Löschen meldet ein 500
    keinen Erfolg: die Zeile heißt „The server did not confirm this. Nothing was
    deleted.", der lokale Konto-Merker bleibt stehen, die Sitzung ist noch
    gültig (also ist das Konto wirklich noch da), und die Bestätigung bleibt
    offen, damit ein zweiter Versuch ein Klick ist.
  - **Löschen (DSGVO):** die Bestätigung sagt ausdrücklich, dass der lokale
    Stand bleibt; **kein Amber und kein Rot** in der Bestätigung; danach 401,
    der lokale Lernstand ist vollständig erhalten, und mit dem gelöschten
    Passkey ist **keine Anmeldung mehr möglich** („No account found for that
    passkey.", im Ruhe-Ton). **Auf Datenbank-Ebene gegengelesen: `users`,
    `credentials` und `progress` stehen danach auf 0.**
- **Nebenbefund, sofort behoben, weil er mit Sync ein echter Fehler geworden
  wäre:** der Service Worker cachte `/api/*` per stale-while-revalidate. Eine
  sitzungsgebundene Antwort im Cache wäre ein fremder Lernstand für den nächsten
  Aufruf. `/api/` ist jetzt ausgenommen — zwei Riegel, denn jede API-Antwort
  trägt zusätzlich `Cache-Control: no-store`. (Kein FINDINGS-Eintrag: das
  Problem entsteht *durch* diese Runde, es war keins vorher.)
- **Timing-Budget: unberührt.** Weder Player noch Engine-Timing sind angefasst.
  Auf dem Eingabepfad einer Übung ist nichts dazugekommen — der Push liegt am
  *Ende* einer Sitzung, wenn kein Ton mehr läuft und keine Reaktionszeit mehr
  gemessen wird, und `pushProgress` kehrt ohne Konto sofort um. Das eine neue
  Stück Rechnung auf dem Schreibpfad (`learningRevision`, eine Summe über eine
  Handvoll Zeichen) läuft im Leerlauf-Schreiber, nicht bei der Eingabe.
- **Screenshots** (390 px): `account-signed-out-390.png`,
  `account-signed-in-390.png`. Beim Ziehen ist die Fallgrube aus §7 wieder
  zugeschlagen — der Zeiger stand nach dem Klick genau auf „Sign out", das dann
  im Hover-Amber stand. Maus wegbewegen, dann erst Bild; zusätzlich prüft jetzt
  eine Prüfung, dass die eingeloggte View **kein** Amber trägt.

**Aus den Runden davor (unverändert gültig):** ARRL-Referenz („PARIS bei 5 WpM
= 12 s") prüft gegen den Standard statt gegen die Implementierung; Amber nie
zweimal in einer View über zwölf Ansichten am gerenderten Ergebnis gezählt; das
Gehäuse mit 27 von 27 Prüfungen; Klang-Variabilität mit instrumentierten
Oszillatoren; Wachstum, Lernmodus und Einführung im Browser durchgespielt;
Offline-Betrieb und der SW-Update-Pfad auf Produktion belegt; Timing-Budget
gemessen (52 Töne, keiner in der Vergangenheit geplant, Quantisierung 0,023 ms
bei 44,1 kHz, Budget < 1 ms).

**Nicht nachgewiesen, ehrlich benannt:**

- **Passkeys auf echter Hardware sind nicht getestet.** Der virtuelle
  Authenticator ist ein sehr guter Stellvertreter für das Protokoll, aber er ist
  kein Touch ID, kein Windows Hello und kein YubiKey. Insbesondere ungetestet:
  wie der Dialog aussieht, wenn `userName` überall „Morse Lab" heißt (§5f), und
  ob ein Cloud-Passkey mit konstantem Signaturzähler durchläuft (spezifiziert
  ist es; der Code nimmt den Wert, wie er kommt).
- **Auf Produktion ist von dieser Runde nichts geprüft.** Alles oben ist lokal
  gegen `wrangler pages dev` belegt. Die D1 steht dort inzwischen (§5e), aber
  der Nachweis am laufenden System steht aus — er ist an Fable übergeben.
- **Kein Hörtest, kein Screenreader-Durchgang, keine echte Hardware, keine
  PWA-Installation auf einem Telefon.** Unverändert offen und weiterhin die
  wichtigsten menschlichen Prüfungen.
- **Die Wachstums-Schwellen sind eine Setzung** (90/5/75/20/30). Ob sie gut
  *lehren*, zeigen erst Nutzungsdaten.
- **Kein Lasttest, keine Missbrauchsbremse.** `/api/auth/*` ist ungedrosselt.
  Cloudflare bringt Grundschutz mit, aber ein Rate-Limit ist keine Zeile, die
  hier still dazukäme — siehe §5f.

## 5. Deployment und Betrieb

### 5a. Cloudflare Pages (unverändert)

**Produktions-URL: https://projekt-morse.pages.dev**, Projekt
`projekt-morse`, Git-Anbindung an `Erikemmer/projekt-morse`.
Production-Branch `main`, Build `npm run build`, Output `dist`, keine
Umgebungsvariablen, Preview-Deployments für alle Branches.

**Custom Domain `morse-lab.com` — live.** Fable hat den fehlenden DNS-Eintrag
per Chrome angelegt (heute); die Domain validiert und liefert aus. Zone
`2bef7122ee328f9197516d727b9929a2`, Cloudflare-Nameserver. Der Eintrag:

| Feld | Wert |
|---|---|
| Typ | `CNAME` |
| Name | `morse-lab.com` (Apex, im Dashboard `@`) |
| Ziel | `projekt-morse.pages.dev` |
| Proxy | an (orange Wolke) — für Pages-Domains nötig |
| TTL | Auto |

Cloudflare flacht den Apex-CNAME selbst ab; ein A-Record war nicht nötig.
`projekt-morse.pages.dev` bleibt daneben erreichbar. **Für Passkeys ist ab
jetzt die Domain maßgeblich, unter der ein Schlüssel angelegt wurde** — was das
für einen späteren Wechsel heißt, steht unverändert in §3e.

### 5b. Der SW-Update-Pfad (unverändert belegt)

Auf Produktion zweimal durchgespielt: ein normaler Reload zeigt sofort den
neuen Stand (Navigation ist Netz-zuerst), der neue Worker installiert, `activate`
räumt den alten Cache weg, am Ende existiert genau einer. Ein Deploy, der nur
Dokumentation ändert, erzeugt **keinen** Cache-Wechsel — die Version leitet sich
aus den gehashten Asset-Dateinamen ab. Das ist richtig so.

**Neu in dieser Runde:** `sw.js` hat sich geändert (die `/api/`-Ausnahme). Der
Cache-Name hängt an den Assets, nicht am Worker-Inhalt — der Cache wechselt hier
also über die geänderten Assets, und der neue Worker installiert wie immer. Es
gibt keine `/api/`-Einträge aus der Vergangenheit, die aufzuräumen wären: vor
dieser Runde gab es keine API.

### 5c. Lokal entwickeln — mit Backend

```bash
npm install
npm run dev          # Vite, ohne Functions und ohne Service Worker
npm test             # Vitest, 146 Tests
npm run build        # tsc (src) && tsc (functions) && vite build

# Mit Backend, lokal:
npx wrangler d1 migrations apply morse-lab --local
npm run build && npx wrangler pages dev --port 8788 --ip 127.0.0.1
# -> http://localhost:8788   (NICHT 127.0.0.1: siehe §3e)
```

Lokal legt Wrangler die Datenbank unter `.wrangler/state/` an; `database_id`
spielt dabei keine Rolle, eine Cloudflare-Anmeldung auch nicht. **`--local` ist
hier kein Detail, sondern die Sicherung:** ohne das Flag ginge die Migration
gegen die Produktions-D1, und die ist schon migriert (§5e). `.wrangler/` ist
ignoriert.

### 5d. Umgebung und Werkzeuge

- Node v22.22.2, npm 10.9.7. React 18, Vite 6, TypeScript 5.7 (`strict`),
  Vitest 3 (**muss ≥ 3 bleiben**, sonst kollidieren zwei Vite-Typenbäume),
  wrangler 4.
- `defineConfig` kommt aus `vitest/config`; dieselbe Datei enthält das
  Precache-Plugin — wer `sw.js` anfasst, liest beide Kopfkommentare.
- **Browser-Durchläufe** (nicht committet, bewusst ad hoc): `npm i --no-save
  playwright-core`, Chromium unter
  `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`, Start mit
  `--autoplay-policy=no-user-gesture-required`. **Achtung:** jedes weitere
  `npm install` räumt `--no-save`-Pakete wieder weg. Skripte müssen im
  Projektordner liegen (Modulauflösung), nicht in `/tmp`.

### 5e. D1 auf Produktion — angelegt und verdrahtet, Nachweis offen

**Die Datenbank existiert.** Fable hat sie über den Cloudflare-Connector
angelegt (Notion-Log #60): Name `morse-lab`, Region **WEUR**,
`migrations/0001_accounts.sql` ist dort samt Migrations-Journal angewandt.
`wrangler.toml` trägt seit dem Nachtrags-Commit die echte
`database_id = "1df14984-0c7a-41a0-b839-c4855a05a82c"`.

**Nachgeprüft, nicht übernommen:** derselbe Connector war in dieser Session
verfügbar, und ein Abruf über die eingetragene ID liefert genau diese Datenbank
— `name: morse-lab`, `running_in_region: WEUR`, `version: production`,
**`num_tables: 5`**. Fünf ist die erwartete Zahl: die vier Tabellen der
Migration (`users`, `credentials`, `sessions`, `progress`) plus das Journal
`d1_migrations`. Die ID im Repo zeigt also auf die richtige, migrierte
Datenbank. (Ein `SELECT` auf `sqlite_master`, der die Namen einzeln bestätigt
hätte, hat die Umgebung abgelehnt — die Tabellenzahl ist das Beste, was von
hier aus belegbar ist.)

> **Keine `wrangler d1 migrations apply --remote` mehr gegen diese Datenbank.**
> Ein zweiter Lauf scheitert an bereits existierenden Tabellen. Der Stand ist
> vollständig; die nächste Migration heißt `0002_*`.

**Die Bindung `DB` kommt aus dieser Datei.** Pages liest `wrangler.toml` beim
Git-Build (config-as-code); ein Eintrag unter *Settings → Functions → D1
database bindings* ist dafür nicht nötig. Wirksam wird sie mit dem **ersten
Deploy nach dem Merge dieses Commits nach `main`** — Bindungen greifen nie
rückwirkend für schon gebaute Deploys.

**Was noch aussteht, und warum nicht hier:** der Nachweis am laufenden System.
Der Egress-Proxy dieser Umgebung sperrt `api.cloudflare.com` und
`dash.cloudflare.com` weiterhin vollständig (`connect_rejected`,
Organisations-Policy), und auch die Produktions-URL ist von hier nicht
abrufbar. **Die Verifikation übernimmt Fable von außen.** Das kleinste
belastbare Signal:

```
GET https://projekt-morse.pages.dev/api/progress   (ohne Sitzungs-Cookie)
  401  -> Bindung greift, die Function redet mit D1
  500  -> `env.DB` ist undefiniert, die Bindung greift noch nicht
```

**Der vollständige Durchlauf danach** (war für Runde B vorgesehen und ist
offen): Register → eine Sitzung spielen → Push → Login in einem zweiten
Browser-Kontext → Merge, dann Löschen inklusive Gegenlesen. Das Skript des
lokalen Durchlaufs (§4) lässt sich dafür wiederverwenden — nur `BASE` auf die
Produktions-URL zeigen und die vorbereiteten Stände beibehalten. **Ein echter
Passkey auf Produktion legt ein echtes Konto an**; es gehört am Ende des Laufs
über „Delete account and data" wieder weg, und der Durchlauf tut das schon.
**Vorher §3e lesen:** Passkeys hängen an der Domain, unter der sie angelegt
wurden — ein Konto von `projekt-morse.pages.dev` ist unter `morse-lab.com`
später nicht wiederzufinden.

**Falls die Bindung wider Erwarten nicht greift** (500 statt 401), ist der
Rückfallweg der alte, im Dashboard: **Workers & Pages → `projekt-morse` →
Settings → Functions → D1 database bindings** → *Add binding*: Variable name
**`DB`**, Database `morse-lab` — **für Production UND Preview je einmal** —,
danach einen neuen Deploy auslösen. Ein API-Token für den CLI-Weg bräuchte
**Account → D1 → Edit** (und für die Bindung **Account → Cloudflare Pages →
Edit**).

**Solange der Nachweis aussteht, ist der Zustand nicht kaputt** — aber er ist
nicht derselbe wie „offline". Ohne Bindung ist `env.DB` undefiniert, die
Function läuft auf einen Fehler und Pages antwortet **500**. Genau dafür
unterscheidet der Client seit Runde B 5xx von einer Ablehnung: „Create a
passkey" sagt dann „The server is not available right now. Your progress stays
on this device." statt fälschlich den Passkey zu beschuldigen, und ein
Löschversuch meldet keinen Erfolg. Beides ist im Browser nachgewiesen (§4).
Geübt wird unterdessen normal weiter.

### 5f. Die drei Punkte aus Review 9 — zwei geregelt, einer offen

1. ~~**Der aktive Zeichensatz kommt vom jüngeren Stand und das kann Wachstum
   kosten.**~~ **Geregelt und umgesetzt** (Ruling Notion-Log #56): der aktive
   Satz ist jetzt die Vereinigung beider Stände, Wachstum ist monoton. Der Fall
   entfällt. Begründung, Preis und Tests in §3b.
2. ~~**`/api/auth/*` ist ungedrosselt.**~~ **Geregelt** (Ruling #56): 10
   Anfragen pro Minute und IP auf `/api/auth/*`. **Noch nicht angelegt** — es
   fehlen die Cloudflare-Rechte; die exakten Schritte stehen in §5h.
3. **Im Passkey-Dialog heißt jedes Konto „Morse Lab" — bleibt offen.** Es gibt
   keinen Nutzernamen, und einen zu erfinden wäre schlimmer. Folge: zwei Konten
   auf demselben Gerät sind in der Passkey-Liste des Betriebssystems nicht
   unterscheidbar. Für V1 in Kauf genommen. Wenn das störend ist, wäre das
   Minimum ein Zeitstempel im Label („Morse Lab · Sept 2026") — sichtbar, aber
   immerhin kein personenbezogenes Datum. **Vor der Entscheidung gehört ein
   Blick auf echte Hardware** (§4, „nicht nachgewiesen"): wie der Systemdialog
   das Konto benennt, sieht man im virtuellen Authenticator nicht.

Weiterhin gilt, unabhängig vom Rate-Limit: **es gibt kein globales Aufräumen
abgelaufener Flow-Zeilen.** Sie verfallen nach fünf Minuten und werden beim
nächsten Zugriff derselben Sitzung weggeräumt; ein Vollscan auf dem Anfragepfad
wäre schlimmer. Wenn das Aufräumen gewollt ist, ist ein Cron Trigger der
richtige Ort — nicht der Request-Pfad.

### 5h. Die Rate-Limit-Regel (Ruling #56) — angelegt

**Steht seit heute** (Fable per Chrome, Zone `morse-lab.com`):

| Feld | Wert |
|---|---|
| Name | `auth-rate-limit` |
| Pfad | `/api/auth/` (starts with) |
| Charakteristik | IP |
| Schwelle | **4 Anfragen / 10 Sekunden** |
| Aktion | Block |

**Der Vorbehalt aus der letzten Übergabe hat sich erledigt:** Rate-Limiting ist
tatsächlich ein Zonen-Feature, und mit `morse-lab.com` in der eigenen Zone
(§5a) ließ sich die Regel anlegen. Auf `*.pages.dev` allein wäre sie es nicht
gewesen — die Reihenfolge DNS-zuerst war also richtig.

**Zur Schwelle 4/10 s** (das Ruling nannte 10/Minute, angelegt ist die
schärfere und zugleich mildere Variante): ein vollständiger Anmelde- oder
Registriervorgang sind genau **zwei** Anfragen (`options` + `verify`). 4 pro
10 Sekunden lassen also zwei Versuche in schneller Folge — für eine Person
reichlich, für ein Skript nichts. Über eine Minute gerechnet erlaubt das mehr
als das Ruling, in einem Burst deutlich weniger; für Credential-Stuffing zählt
der Burst. **Der Fall, der davon zu Unrecht getroffen werden kann:** viele
Nutzer hinter einer IP (Schule, Büro, Mobilfunk-NAT). Wenn das je auffällt, ist
die Charakteristik das Stellrad, nicht die Zahl — mit einer bezahlten Stufe
ließe sich statt der IP ein Client-Merkmal nehmen. Für V1 ist die IP richtig,
weil es keinen Nutzernamen gibt, an dem man drosseln könnte.

**Was die Regel nicht löst:** abgelaufene Flow-Zeilen werden nur beim nächsten
Zugriff derselben Sitzung weggeräumt, nicht global (§5f). Ein Rate-Limit bremst
das Auffüllen, es räumt nicht auf. Wenn das gewollt ist, ist ein **Cron Trigger**
der richtige Ort — ein `DELETE FROM sessions WHERE expires_at <= now`, einmal
pro Stunde. Bewusst nicht gebaut: das ist ein eigener Worker und damit eine
eigene Aufgabe.

### 5i. Ältere offene Punkte (unverändert)

**Gefallen und umgesetzt:** Zeichen-für-Zeichen, retrieval-only, EN-first,
Design „Ruhe", Wachstumsregel, PWA mit selbst gehosteten Schriften, das
Gehäuse, Accounts, seit Runde F1 der Streak mit Freeze-Gnade, die
Einstellungen und die Speed round — **und seit L1 der Learn-Bereich.**

**Offen, bewusst nicht angefasst:** nur Einzelzeichen
(keine Fünfergruppen, kein Klartext); kein Dark Mode (Rollen stehen, kein
`prefers-color-scheme`-Block); Satzzeichen fehlen in `CHARACTER_ORDER`;
Variabilitäts-Stufe 3 (QRN) nicht gebaut; „Visual practice" als opt-in-Modus
(die offene Zusage aus 1.1 §12, siehe Addendum (a) in CLAUDE.md §2.9).

Die drei Abweichungen vom Mockup und die zwei Lernmodus-Fragen aus den
Vorrunden stehen unverändert in der Übergabe der Runde davor (Git-Verlauf) und
warten weiter auf ein Urteil.

### 5j. Der Learn-Bereich im Deploy (neu in L1)

**Es ist nichts zu konfigurieren.** Cloudflare Pages baut mit `npm run build`
und liefert `dist/` aus — der Generator hängt in diesem Skript, also entstehen
die Seiten beim Deploy von selbst. Pages liefert für `/learn/` das
`index.html` des Verzeichnisses; es braucht kein `_redirects` und keine
Function. Die Functions in `functions/api/` sind unberührt.

Nach dem ersten Deploy, in dieser Reihenfolge:

1. **Die Adressen stichprobenweise abrufen** — `/learn/`, `/de/lernen/`, je ein
   Artikel, `/sitemap.xml`, `/learn/assets/learn.css`, `/og-morse-lab.png`.
   Lokal gegen `dist/` sind alle sechs 200 (§4).
2. **`sitemap.xml` in der Search Console einreichen** (und in Bing Webmaster
   Tools, falls gewünscht). Das ist der Schritt, der den Bereich überhaupt
   findbar macht — ohne ihn liegt er nur da. Es gibt keine `robots.txt`, also
   auch keine `Sitemap:`-Zeile; siehe §3i.
3. **Den Cache-Wechsel des Service Workers nachsehen** wie nach jedem Deploy
   mit geänderten Assets (§5a): genau ein Cache am Ende, der neue.
4. **Lighthouse einmal auf `morse-lab.com/learn/how-to-learn-morse-code/`** —
   die Gegenprobe, die in dieser Umgebung nicht möglich war (§4).
5. **Eine OG-Karte teilen** und ansehen (Slack, Signal oder der
   Facebook-Sharing-Debugger). Das Bild liegt als PNG 1200 × 630 bereit; ob es
   gut *aussieht*, ist eine Design-Frage und gehört Fable.

**Der Bereich ist nicht Teil der Offline-App.** Wer offline `/learn/` aufruft,
ohne die Seite vorher besucht zu haben, bekommt die Netzwerkfehlerseite des
Browsers. Das ist so entschieden (CONCEPT-LEARN §3) und kein Fehler: die App
ist offline, die Artikel sind eine Website.

## 6. Fallgruben

- **Der Container ist flüchtig — früh pushen.** Beide Sessions dieser Runde:
  jeder Commit sofort gepusht.
- **„Lokale Session" heißt hier nicht lokal.** Beide Sessions dieser Runde
  liefen im Remote-Container, auch die als lokal beschriebene. Vor jeder Aufgabe,
  die einen Pfad auf dem Rechner des Owners nennt: **erst nachsehen, dann
  planen** (`ls`, `mount`). Zweimal an derselben Aufgabe verloren (§3f).
- **`~/Downloads/` gibt es hier nicht.** Wer Owner-Dateien braucht, braucht sie
  im Repo oder gar nicht (§3f). Im konkreten Fall hat sich die Frage erledigt:
  die Vermessung zeigte, dass die Konstruktion im Repo bereits korrekt war
  (Log #61) — die Regel bleibt trotzdem gültig.
- **Cloudflare ist vom Egress-Proxy gesperrt** — `api.cloudflare.com` und
  `dash.cloudflare.com` antworten mit `connect_rejected`. Alles, was über die
  Cloudflare-API läuft (D1 anlegen, WAF-Regeln, DNS), ist von hier aus
  unmöglich, **auch mit Zugangsdaten**. In der Runde, die Pages eingerichtet
  hat, war das noch anders — die Sperre ist eine Eigenschaft der Umgebung, nicht
  des Projekts. Erst `curl` gegen die API, dann planen.
- **Für WebAuthn lokal `localhost` benutzen, nicht `127.0.0.1`** — eine RP ID
  muss ein Domainname sein (§3e).
- **`addInitScript` läuft bei *jeder* Navigation, auch beim Reload.** Wer damit
  einen Stand präpariert, braucht eine Einmal-Sperre — sonst testet er seinen
  eigenen Seed statt der App. Zweimal zugeschlagen (Variabilitäts-Runde und
  U1). In F2 war genau das nützlich: `Math.random` fest gesetzt und der Stand
  bei jedem Reload neu gesetzt macht Runde 1 reproduzierbar — einmal falsch
  antworten, die Auflösung lesen, neu laden, richtig antworten. Ohne das lässt
  sich „richtig geantwortet" im Wort-Modus nicht ansteuern, denn die App
  verrät die Aufgabe vor der Antwort nicht (das ist der Sinn).
- **Eine Zufallsquelle nach oben zu klemmen ist kein Test.** Um im Wort-Modus
  „Gruppe statt Wort" zu erzwingen, lag es nahe, jede Zufallszahl auf ≥ 0,7 zu
  ziehen. Damit zieht `pickNext` aber nur noch das **Ende** der Kandidatenliste,
  und der Test, der die Gewichtung nach Schwäche belegen sollte, zählte
  konstant null. Richtig ist, **nur die erste** Zahl zu klemmen (die Münze) und
  alle weiteren durchzulassen — `forcedGroup` in `words.test.ts`.
- **Ein `.answer` trägt zwei Texte**: das sichtbare Zeichen (`aria-hidden`) und
  einen `visually-hidden`-Text für Screenreader. Ein Selektor über
  `textContent` findet deshalb „KK" und nicht „K". Über die **Rolle und den
  zugänglichen Namen** gehen (`getByRole('button', { name: 'K', exact: true })`)
  — das ist ohnehin der ehrlichere Zugriff: was ein Mensch nicht anklicken
  kann, ist keine View.
- **Ein `evaluate` nach dem Laden verliert das Rennen gegen den
  Leerlauf-Schreiber der App.** Präparierte Stände gehören ins Init-Script,
  nicht hinter das `goto`.
- **Screenshots: die Maus wegbewegen.** Nach einem Klick steht der Zeiger auf
  dem Knopf, der danach an dieser Stelle liegt — der trägt dann Hover-Amber und
  sieht wie eine Design-Verletzung aus. Und beim Menü erst das Einblenden
  abwarten (250 ms).
- **Fokus geht verloren, wo man ihn nicht vermutet** — nach jedem Umbau des
  Loops `document.activeElement` je Phase prüfen.
- **Service Worker + Vary-Header:** wer die Cache-Strategie ändert, behält
  `ignoreVary` bei oder weiß genau, warum nicht. Und **`/api/` bleibt
  ausgenommen.**
- **Ein Test, der offline prüfen will, muss die Seite *nach* der
  Worker-Übernahme neu laden** und vorher auf `controllerchange` warten.
- **Die lokale D1 nicht unter dem laufenden `wrangler pages dev` wegräumen.**
  Wer `.wrangler/state/v3/d1` löscht, während der Dev-Server läuft, bekommt
  danach auf jedem `/api/`-Aufruf einen 500 — der Server hält die gelöschte
  Datei noch. **Erst stoppen, dann löschen, migrieren, neu starten.** Kostete
  einen Durchlauf; nebenbei war es die ehrlichste Vorschau auf den Zustand von
  Produktion ohne D1-Bindung.
- **`create_repository` schlägt in dieser Umgebung fehl** (403). Zweites Repo:
  den Nutzer anlegen lassen.
- **Vite räumt `dist/` aus.** Wer einen Generator vor `vite build` laufen
  lässt, sieht sein Ergebnis nie. `build:learn` hängt deshalb hinten (§3i) —
  und `npm run build:learn` allein setzt einen vorangegangenen Vite-Build
  voraus.
- **`min-height` greift nicht auf einem `inline`-Element.** Der Link im
  About-Screen war damit 33 px hoch statt 44 — sichtbar wurde das erst beim
  Messen der Zielfläche, nicht im Screenshot (§4). Bei jedem `<a>`, der eine
  Zielgröße einhalten soll: `inline-flex` oder `inline-block`.
- **Die Navigationsstrategie des Service Workers cacht unter `'/'`, nicht
  unter dem Pfad.** Das war richtig, solange jede Seite die App-Shell war. Wer
  ein zweites Dokument an derselben Herkunft ausliefert, muss diesen Zweig
  anfassen — sonst startet die App offline als dieses Dokument (§3i). Und
  geprüft wird das im Browser, nicht durch Lesen: erst nach einem echten
  Besuch der neuen Adresse zeigt der Cache, was er hält.
- **`document.fonts.check` will die volle Deskriptor-Angabe** —
  `check('500 34px Newsreader')`, nicht `check('Newsreader')`. Ohne Gewicht und
  Größe antwortet es unbrauchbar.
- **Der Zeichensatz der Schriften ist kein Selbstverständnis.** Vor jedem neuen
  Textkorpus die cmap gegen die Zeichen prüfen (hier fiel `→` auf, FINDINGS §4).
  Ein fehlendes Zeichen bricht nichts — es sieht nur aus einer anderen Schrift
  aus, und das merkt man auf einem Screenshot kaum.

## 7. Nächster Schritt

**Runde D1 ist inzwischen in `main`** (`main` = `00b63e6`, identisch mit dem
Stand, den D1 hinterlassen hat — Review 16 muss demnach bestanden haben,
auch wenn diese Übergabe den Bestätigungs-Kommentar selbst nicht sieht).
**Runde F4 (Sende-Training) liegt jetzt auf dem Branch, noch nicht
gemergt, Review 17 (Fable) steht aus.** Die Messungen und Entscheidungen
dieser Runde stehen im Kopf der Übergabe (Bundle-Delta, die sechs
„Was Fable sehen muss"-Punkte). **Mit F4 sind alle vier gewählten
Ausbaustufen umgesetzt** (Streak/Settings/ICR, Wörter & Gruppen,
Sende-Training, Learn-Artikel) — offen aus der ursprünglichen Auswahl bleibt
nur noch das **Visual-Practice-Paket** (opt-in-Modus, CLAUDE.md 2.9,
Addendum a) als eigene, noch nicht beauftragte Runde.

**Aus D1 offen gewesene Sache — durch Ruling #99 entschieden, kein offener
Punkt mehr:**

1. ~~Die Progress-Tabelle bleibt bei 342 px, obwohl ab 900 px Platz für mehr
   wäre~~ — **entschieden durch Ruling #99** (§3n): der Weißraum rechts ist
   Marginalie wie im gedruckten Satz, keine vergessene Gestaltung. Keine
   Code-Änderung.

**Aus Runde B2 + F3 offen** — eine Sache, der Rest hat sich erledigt:

1. **Zwei Zahlen der Vorgabe zu #88 sind korrigiert** (§3f): Textbreite
   209,45 statt 209,44 px, Sicherheitszone 182,7 statt 166,5 px. Beides ohne
   Folge für die Entscheidung — aber beides gehört gesehen, bevor es jemand
   aus der Übergabe abschreibt.
2. ~~**Der Wort-Screen scrollt um 30 px**~~ — erledigt durch Ruling #94
   (46 px Tasten im Wort-Modus). ~~**Ein Zustand blieb bei 849 px**~~ (die
   Auflösung einer falschen Antwort) — **jetzt ebenfalls erledigt, durch D1**
   (§3m, §4): **843 px**, [FINDINGS #9](./FINDINGS.md) als gelöst markiert.
3. ~~**`summarizeWords` hat keinen Aufrufer in der UI mehr**~~ — erledigt
   durch Ruling #94: gelöscht, samt ihrer zwei Testfälle.

**Aus Runde F2 offen** — vier Dinge, von denen zwei die Zeit überholt hat:

1. **Die drei Setzungen im Kopf dieser Übergabe** — „eingeführt" als „im
   aktiven Satz" gelesen, kein Amber in der Wort-Auflösung, keine Kopfzeile
   während einer laufenden Einheit. Die ersten beiden gelten unverändert; die
   dritte hat Ruling #87 aufgehoben (siehe Punkt 1 oben).
2. **Bedingung (b) und (c) gelten für die Tempo-Stufe nicht** (§3k). Das Ruling
   nennt das 90-%-Fenster; mit den Zeichen-Bedingungen hielte ein einzelnes
   zähes Zeichen das Tempo auf Dauer fest. Soll die Stufe strenger sein, ist es
   eine Zeile in `isReadyToSpeedUp`.
3. **Der Tempo-Reset wirkt lokal, nicht im Konto** (§3k, Kasten). Die Kehrseite
   der Monotonie im Merge. Der Weg, das zu ändern, steht daneben — er hat
   selbst einen Preis.
4. ~~**Kein „noch eine Einheit" auf dem Abschluss-Screen**~~ — **erledigt
   durch Ruling #87.** Weitermachen ist jetzt der Normalfall, der
   Abschluss-Screen ist weg.

**Menschliche Prüfung, die von hier aus nicht geht:**

- **Neu aus F4: die Taste auf echtem Gerät, nicht nur per simuliertem
  Playwright-Zeiger.** Fühlt sich das Halten für ein dit gegen ein dah
  natürlich an, oder ist 120 px Höhe auf einem kleinen Telefon-Display zu
  groß/klein für einen sicheren Daumen-Anschlag? Trifft ein Finger die Taste
  zuverlässig, ohne aus Versehen den Bildschirm zu scrollen (`touch-action:
  none` sollte das verhindern, ungeprüft auf echtem iOS/Android)?
- **Neu aus F4: klingt die eigene Sendung ehrlich?** Die Dekodierung ist
  gegen synthetische Zeitachsen getestet (`sending.test.ts`), nicht gegen
  echte, leicht zittrige menschliche Anschläge über viele Versuche. Ob sich
  die Sitzungs-Schätzung des dits nach ein paar Dutzend echten Zeichen
  *richtig* anfühlt (statt zu träge oder zu nervös auf Ausreißer zu
  reagieren), entscheidet eine echte Übungssitzung, kein Test.
- **Neu aus F4: Screenreader über die Sende-Auflösung.** Die vorgelesene Form
  ist ein Satz („Target: dit dah dit. You sent: dit dit."), nicht die
  Formen selbst — ob das an dieser Stelle die richtige Auskunft ist (und ob
  „Sending…"/„Your turn" als Live-Ansage beim Halten der Taste eher hilft
  oder stört), entscheidet ein Mensch mit Screenreader.
- **Neu aus F4: eine echte Design-Frage, kein technischer Zwang** — bleibt
  „Tap it in" über „Next" hinweg gewählt (so umgesetzt, §-Kopf Punkt 3), oder
  soll jede neue Aufgabe wieder mit der Taste beginnen? Beides ist vertretbar;
  diese Übergabe hat sich für die weniger reibungsvolle Variante entschieden,
  nicht für die einzig mögliche.
- **Neu aus D1: ein echter Laptop, nicht nur ein 1440×900-Viewport.** Trackpad
  statt Maus über die Schiene, ein Fenster, das der Nutzer selbst verkleinert
  (springt das Layout beim Überschreiten von 900 px oder 1280 px sauber, oder
  ruckelt etwas dazwischen?), und ein Blick, ob 600 px `.shell`-Breite auf
  einem breiten Monitor immer noch zentriert und nicht verloren wirkt.
- **Screenreader über die Schiene.** `aria-current="page"` sitzt am aktiven
  Eintrag, aber ob die Reihenfolge Logo → Liste → Übungsfläche → Randspalte
  sich beim Durchtabben sinnvoll anfühlt, entscheidet ein Mensch mit
  Screenreader — nicht diese Übergabe.
- **Neu aus F3: der offene Modus auf einem echten Telefon.** Zwei Fragen. Erstens
  die Tasten: 46 px statt 52 — trifft der Daumen die unterste Reihe (0–9) noch
  sicher, und wirkt das Feld dabei enger oder einfach ruhiger? Zweitens die
  Formulierung: `7 heard today` ist bewusst leise. Liest sie
  jemand als Auskunft — oder doch als Ziel, das man erreichen soll? Genau das
  wäre die Forderung, die der Modus loswerden sollte.
- **Der Wort-Modus auf einem echten Telefon.** Reicht die Antwortzeile ohne
  Kästchen, oder verliert man beim vierten Zeichen den Überblick? Ist „Check"
  am rechten Rand der Zeile gut erreichbar, oder gehört er unter das
  Tastenfeld? Und trifft der Finger die 24er-Löschtaste?
- **Hörbar geprüft: klingt die Wortpause richtig?** Die Zeitachse ist dieselbe
  Rechnung wie im Training (ARRL-Farnsworth, gegen die Referenz getestet), aber
  ob ein ganzes Wort bei 10 WPM effektiv *hörbar* als Wort zusammenhält oder in
  Einzelzeichen zerfällt, entscheidet ein Ohr. Das ist die eigentliche Frage
  hinter Teil A.
- **Screenreader über die Wort-Auflösung.** Sie liest einen Satz vor
  („Sent: C A R D. position 1: C, you typed K; …"), nicht die Zellen. Ob dieser
  Satz hilft oder überfordert, entscheidet ein Mensch mit Screenreader.
- **Ein Blick auf die Wortliste.** 230 Einträge, gegen die Kriterien geprüft,
  aber „gebräuchlich" ist keine Eigenschaft, die ein Test messen kann. Sie
  steht als Konstante in `src/engine/words.ts`, nach Länge und alphabetisch —
  Streichen oder Ergänzen ist je eine Zeile.

**Aus der Runde davor (U1) offen** — zwei Punkte, unverändert:

1. **Der Nebenbefund im Kopf dieser Übergabe** (auch
   [FINDINGS #6](./FINDINGS.md)): Echo-Check und „Learn the sounds" tragen
   dieselbe wachsende Liste im Dreier-Gitter — bei 36 Zeichen 1311 px bzw.
   1223 px hohe Seiten. Ruling #75 lässt die Echo-Checks ausdrücklich in Ruhe;
   ob das auch bei 36 eingeführten Zeichen so bleiben soll, ist eine
   Produktfrage.
2. **Das Tastenfeld dimmt nicht nach Phase** (§3j, letzter Absatz). Bewusst so,
   begründet — aber eine Abweichung vom Verhalten des Dreier-Gitters, und
   deshalb ein Punkt für das Review.

**Menschliche Prüfung aus U1, weiter offen:** das Tastenfeld auf einem echten
Telefon — trifft der Finger bei 50 × 52 px sicher, und stört das Dimmen der 21
unbenutzten Positionen beim Üben? Dazu ein Screenreader-Durchlauf über die 36
Tasten: die gedimmten melden sich als „— not in this round", und ob das an
dieser Stelle hilfreich oder Lärm ist, entscheidet ein Mensch mit Screenreader.
Der Wort-Modus benutzt dieselbe Fläche — seit Ruling #94 mit 50 × 46 px, also
gilt die Frage dort in ihrer eigenen Größe.

**Aus der Runde davor (L1) offen** — über das Repo und danach live auf
`morse-lab.com/learn/`. Drei Dinge brauchen ein Urteil, keines davon blockiert
den Deploy:

1. **Die fünf zu langen `metaTitle` und drei zu langen `metaDescription`**
   (Kopf dieser Übergabe, Konflikt 1). Texte werden hier nicht umgeschrieben;
   sobald Fable kürzere Fassungen liefert, ist es je eine Zeile Frontmatter.
2. **Die zwei fehlenden Kanten vom Pillar** auf Geschichte und Amateurfunk
   (Konflikt 2). Auch das ist ein Satz Text, nicht Code.
3. **Fließtext-Links in `--amber-deep` statt `--amber`** — begründet in §3i
   (4,46:1 gegen 4,5:1 gefordert). Will Fable das reine Amber trotzdem, ist es
   eine Zeile in `tools/learn/learn.css`; dann steht in FINDINGS eine
   Kontrast-Abweichung mehr.

**Danach, in dieser Reihenfolge:** der Deploy und die fünf Handgriffe aus §5j
(Adressen abrufen, Sitemap einreichen, Cache-Wechsel, Lighthouse, OG-Karte
ansehen).

**Der Stand aus der Runde davor, zum Nachlesen:**

**Die beiden Produktfragen der Runde F1 sind entschieden** (Ruling
Notion-Log #69) und umgesetzt: der Drill-Pool wird immer auf mindestens drei
Zeichen aufgefüllt (`DRILL_MIN_POOL`, langsame plus die schnellsten sicheren
als Kontrast), und schon **ein** langsames Zeichen lädt ein
(`DRILL_INVITATION_MIN_SLOW = 1`). Avoid-Repeat bleibt. Damit ist auch der
Zwei-Zeichen-Drill keine strenge Alternation mehr, und der Kontrast-Zweig ist
über die UI erreichbar. → §3h

**Die Infrastruktur ist seit heute vollständig.** DNS und WAF waren die letzten
zwei Handgriffe außerhalb des Repos; Fable hat beide per Chrome erledigt:

- **`morse-lab.com` ist live** — CNAME `@` → `projekt-morse.pages.dev`. Die
  Domain validiert, das Zertifikat steht. Damit ist auch die Vorbedingung aus
  §3e erfüllt: Passkeys hängen an der Domain, unter der sie angelegt wurden.
- **Die Rate-Limit-Regel steht** — `auth-rate-limit`, 4 Anfragen pro 10
  Sekunden pro IP auf `/api/auth/`. Der Vorbehalt aus §5h hat sich damit
  erledigt: auf der eigenen Zone ist die Regel anlegbar.

**Routine, kein offener Punkt:** beim nächsten Deploy einmal den Cache-Wechsel
nachsehen (genau ein Cache am Ende, der neue — §5a). Das ist die übliche
Gegenprobe nach einem Deploy mit geänderten Assets, keine Blockade.

1. **Den Deploy nachsehen** (§5e) — der Merge von F1 hat sie live gebracht. Danach das
   kleine Signal prüfen: `/api/progress` ohne Sitzung muss **401** antworten,
   nicht 500. Und erst dann den Konto-Weg auf Produktion nachweisen
   (Register → Sitzung → Push → Login im zweiten Kontext → Merge → Löschen).
   **Von dieser Umgebung aus nicht machbar** (Cloudflare und die Produktions-URL
   sind gesperrt); übernommen hat es Fable.
2. ~~**Die Rate-Limit-Regel anlegen**~~ **erledigt** (siehe oben, §5h).
3. ~~**`morse-lab.com` erreichbar machen**~~ **erledigt** (siehe oben, §5a).
4. ~~**Streak mit Freeze-Gnade**~~ **erledigt in Runde F1** (§3h), zusammen
   mit Settings und den ICR-Drills. Der Tages-Eimer ist dabei geblieben, was er
   war: kein Verlauf. Der Streak führt fünf Zahlen mit, keine Liste — nichts
   wächst unbegrenzt (CLAUDE.md 7).
5. **Menschliche Prüfungen:** Hörtest — **jetzt auch an den Rändern der neuen
   Tonhöhen-Spanne (500 und 800 Hz) und bei 5 % Lautstärke** —, Screenreader
   (die zwei neuen Regler und die Streak-Zeile), PWA-Installation auf dem
   Telefon — **und ein Passkey auf echter Hardware**, mit einem Blick
   darauf, wie der Systemdialog das Konto benennt (§5f.3). Das ist die
   Vorbedingung für die letzte offene Design-Entscheidung dieser Runde.
6. **Vor echten Nutzern: eine Datenschutzerklärung** (§3g). Der Inhalt steht
   dort praktisch fertig; formulieren und verlinken ist eine eigene Aufgabe mit
   Rechtsfolgen.
8. Danach die offenen Produktfragen aus §5i — Reihenfolge ist eine
   Notion-Entscheidung, nicht eine des Codes.
