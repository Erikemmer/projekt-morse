# Qualitätsrunde 29.11.2026

Branch `qualitaetsrunde-2026-11-29`, abgezweigt von `main` = `2d53f8c`. Maßstab: die
Programmier-Leitlinie (Version 1.0) und `CLAUDE.md`.

Dieses Dokument hat zwei Teile: die **Bestandsaufnahme** (Phase 1, vor jeder Änderung
geschrieben) und den **Abschluss** (Phase 2: was erledigt ist, was offen bleibt, was der
Owner entscheiden muss). Der Abschluss steht am Ende.

## Ausgangszustand

| Prüfung | Ergebnis vor der Runde |
|---|---|
| `npm test` | 19 Dateien, 505 Tests, alle grün |
| `npm run build` | grün (Typprüfung App und Functions, Farb- und Schriftwächter, Vite-Build, 18 statische Seiten) |
| `npm audit` | 5 Meldungen (2 kritisch, 2 hoch, 1 mittel), alle in Entwicklungswerkzeugen |
| `npm audit --omit=dev` | 0 Meldungen |
| Git | sauber, keine uncommitteten Änderungen |
| Secrets | keine im Arbeitsbaum, keine in der Historie (144 Commits durchsucht) |

Nicht geprüft werden konnte: alles, was nur im Cloudflare-Dashboard steht (Rate-Limit-Regel,
HSTS, Node-Version des Builds, Bindungen der Vorschau-Deploys), echte Geräte, Safari, Firefox.

## Wie geprüft wurde

Vier Prüfer haben das Repo parallel gelesen (Server und Sync · Engine und Audio · Oberfläche
und Service Worker · Werkzeuge, Doku, Secrets). Jeder Befund unten ist am Code nachgelesen;
die Engine-Befunde sind zusätzlich mit kleinen Skripten nachgestellt. Was nur vermutet ist,
steht getrennt unter „Unbestätigt".

Schwere: **kritisch** = Nutzerdaten gehen verloren. **wichtig** = echter Fehler, Sicherheits-
oder Prozesslücke. **kosmetisch** = stört, schadet aber niemandem.

---

# Teil 1 — Bestandsaufnahme

## Kritisch

### K1 · Wort- und Sende-Modus überschreiben den Lernstand mit einer alten Kopie
`src/ui/App.tsx:450-456`, `:526-532`, `:1059-1082` · `src/engine/wordSession.ts:257-284` ·
`src/engine/sendSession.ts:309-328`

Die Wort- und die Sende-Einheit tragen je eine eigene Kopie des Fortschritts. Sie wird beim
ersten Betreten angelegt und danach nie mehr abgeglichen. Zurück fließt nur eine Richtung:
nach jedem Wort ersetzt die Kopie den Stand der Sitzung.

Ablauf, der Daten kostet: Words öffnen, ein Wort lösen → ins Training wechseln, 20 Runden
üben → zurück zu Words, ein Wort prüfen. Die 20 Runden sind aus dem Lernstand verschwunden.
Dasselbe nach „Add X now" in den Einstellungen und nach einer Anmeldung (der zusammengelegte
Kontostand wird lokal überschrieben und am Sitzungsende hochgeschoben).

### K2 · Scheitert der erste Abruf nach dem Anmelden, überschreibt der nächste Push das Konto
`src/ui/accountApi.ts:219-223`, `:251-258` · `functions/api/progress.ts:82-87`

Nach der Anmeldung wird der Kontostand geholt und mit dem lokalen zusammengelegt. Schlägt
dieser eine Abruf fehl (Funkloch, 5xx), gilt das Gerät trotzdem als verbunden. Am nächsten
Sitzungsende schiebt es seinen nicht zusammengelegten Stand hoch, und der Server ersetzt den
Kontostand ohne Prüfung.

Ablauf: neues Telefon, das alte ist weg. Anmelden klappt, der Abruf danach scheitert einmal.
Eine Sitzung mit dem fast leeren Stand → der über Monate gewachsene Kontostand ist
überschrieben, und kein Gerät hat ihn mehr.

## Wichtig — Fehler

| Nr. | Ort | Befund | Wie es sich zeigt |
|---|---|---|---|
| W1 | `src/audio/player.ts:174-192`, `src/ui/App.tsx:339-359`, `:458-471`, `:535-545` | Ein Replay bricht den laufenden Ton ab; das Versprechen „Ton zu Ende" erfüllt sich dabei genauso wie beim echten Ende. Die Oberfläche schaltet sofort auf „Antworten". | Doppeltipp auf den Play-Kreis: Antworttasten aktiv, während der Ton noch läuft; eine richtige Antwort wird mit 0,0 s Reaktionszeit verbucht. Verfälscht Mediane, Speed-round-Einladung und Gewichtung. Nachgestellt. |
| W2 | `public/sw.js:101-112`, `:123-131` | Der Service Worker legt jede Navigation außerhalb von `/learn/` unter dem Schlüssel `/` ab — auch Impressum und Datenschutz, die eigene Seiten sind. | Impressum öffnen, später die App offline starten → statt der App erscheint das Impressum. |
| W3 | `src/ui/accountApi.ts:199-204` | „Konto löschen" meldet Erfolg, wenn die Sitzung abgelaufen ist (401). Der Server hat dann nichts gelöscht. | Nach 90 Tagen ohne Anmeldung: „Delete account and data" → Screen zeigt „abgemeldet", Schlüssel und Lernstand liegen weiter in der Datenbank. |
| W4 | `src/ui/Account.tsx:76-77`, `src/ui/accountApi.ts:105-109` | Sagt der Server „keine Sitzung", liest die Ansicht denselben lokalen Merker neu — die Zeile tut nichts. | Abgelaufene Sitzung: der Account-Screen zeigt weiter „Synced · vor 91 Tagen". Führt zusammen mit W3 zum falschen „gelöscht". |
| W5 | `functions/api/progress.ts:82-87`, `src/ui/accountApi.ts` | Abgeglichen wird nur beim Anmelden. Danach schiebt jedes Gerät blind hoch, der letzte Schreiber gewinnt. | Telefon und Laptop angemeldet: der Laptop mit drei Wochen altem Stand überschreibt den Stand des Telefons auf dem Server. Beide zeigen „Synced · just now". |
| W6 | `src/ui/Words.tsx:492-538`, `src/ui/Learn.tsx:185-216`, `src/ui/Send.tsx:502-530` | Die Tastatur-Handler auf Fensterebene prüfen nicht, wo der Fokus steht. Enter und Leertaste lösen die Aktion des Modus aus statt des fokussierten Knopfs. | Nur mit Tastatur: Tab auf „Menu", Enter → der Ton spielt, das Menü öffnet nicht. „Skip" auf der Lernkarte ist per Tastatur nicht auslösbar. Verstoß gegen WCAG 2.1.1. |
| W7 | `src/ui/App.tsx:242`, `src/ui/progressStorage.ts:132-142` | Der Fortschritt wird nur im Leerlauf geschrieben; beim Schließen der App wird nicht gesichert. | „Check" tippen und die App sofort wegwischen: der letzte Versuch kann fehlen. |
| W8 | `src/engine/session.ts:111`, `wordSession.ts:111`, `sendSession.ts:123`, `src/ui/App.tsx:1060-1080` | „Heute" wird beim Anlegen einer Einheit eingefroren. | App bleibt über Nacht offen, am nächsten Tag wird geübt → verbucht für gestern, der Streak-Tag von heute fehlt. Nachgestellt: Streak fällt danach auf 0. |
| W9 | `src/engine/bag.ts:66-71`, `:96-97` | Hat die zweite Hälfte des Beutels nur ein Los und ist es das letzte der ersten Hälfte, kommt dasselbe Zeichen zweimal direkt hintereinander. | Typische Speed round (1 langsames + 2 Kontrastzeichen): in 1014 von 3000 Zyklen `…, K, K`. Der Kommentar im Code verspricht das Gegenteil. |
| W10 | `src/engine/stats.ts:471-474` | Ist im gespeicherten Stand nur das Feld `characters` unbrauchbar, wird der **ganze** Stand verworfen. | Stand mit 12 Zeichen, 14 WpM, Streak 33 und `characters: null` → Leerstand. `CLAUDE.md` §4 verlangt, dass Persistenz nichts verliert. |
| W11 | `src/engine/stats.ts:496-503` | Der aktive Zeichensatz wird beim Lesen zu lasch und zu hart geprüft: Fremdzeichen (`#`, `ä`) gehen durch, eine einzige Dublette wirft 12 gewachsene Zeichen auf 6 zurück. | `#` im Satz ergibt eine stumme Abfrage, die niemand richtig beantworten kann. |
| W12 | `src/engine/streak.ts:162-174` | Reißt der Streak, bleibt der Zähler zum nächsten Freeze stehen. | 6 Tage üben, 14 Tage Pause, 1 Tag üben → sofort wieder „freeze ready". Die Regel im Code-Kopf sagt „geübte Tage in Folge". |
| W13 | `src/engine/streak.ts:214`, `:225` | Beim Zusammenlegen zweier Geräte kann ein schon verbrauchter Freeze zurückkommen, und der Tag des Verbrauchs geht verloren. | Nachgestellt: `freezeReady: true` und zugleich `freezeUsedDay` gesetzt. Zugunsten des Nutzers, aber eine geschenkte Zahl (`CLAUDE.md` 2.6). |
| W14 | `src/engine/stats.ts:324`, `session.ts:263`, `selection.ts:79-88` | Eine Reaktionszeit `NaN` wird gespeichert und legt die Gewichtung lahm. `totalRounds: NaN` ergibt eine Sitzung ohne Ende. | Fehlende Eingangsprüfung; im Normalbetrieb liefert die Audio-Uhr kein NaN. |
| W15 | `src/audio/player.ts:107-110`, `:148`, `:184-192`, `:199-202` | Vier Schwächen im Player: (a) ein nicht laufender AudioContext wird nur im Zustand `suspended` geweckt, sonst hängt die Wiedergabe für immer; (b) die Lautstärke springt mitten im Wort, wenn man sie währenddessen ändert; (c) beim Abbruch wird der Ausgang sofort getrennt, die 8-ms-Ausblendung ist nie hörbar (Knackgefahr); (d) `stop()` beendet einen gehaltenen Sende-Ton nicht. | Nachgestellt mit einer Audio-Attrappe. |
| W16 | `src/ui/Send.tsx:265-277` | Die Sende-Taste fängt den Zeiger nicht ein. | Maus drücken, vom Knopf ziehen, loslassen → Dauerton, die nächste Betätigung wird verworfen. |
| W17 | `functions/api/auth/login/verify.ts:42-50` | Ein Rumpf `null` führt zu einem unbehandelten Fehler (500 statt 400). | Billig auslösbarer Fehlerpfad; kein Datenleck. |
| W18 | `functions/api/auth/register/verify.ts:62-79` | Konto anlegen und Sitzung anlegen sind zwei getrennte Schritte. | Scheitert der zweite, existiert das Konto, die Antwort ist aber 500 — ein neuer Versuch legt ein zweites Konto an. |
| W19 | `src/ui/App.tsx:339-343`, `:458-462`, `:757-761` | Fehler beim Starten des Tons werden nicht gefangen; im Lernmodus gilt eine Karte auch dann als gehört, wenn kein Ton kam. | Browser verweigert Audio: Klick auf Play, nichts passiert, nichts wird erklärt. |
| W20 | `src/main.tsx:10-14` | Es gibt keine Fehlergrenze (Error Boundary). | Ein Renderfehler wegen eines unerwarteten Stands → leere Seite, auch nach dem Neuladen. |
| W21 | `src/ui/Send.tsx:75`, `:90-95` | „Hear it" bleibt während des Sendens bedienbar. | Referenz und eigener Ton überlagern sich, nach 1,5 s wird die halbe Eingabe ausgewertet. |

## Wichtig — Sicherheit und Datenschutz

| Nr. | Ort | Befund |
|---|---|---|
| S1 | `functions/_lib/sessions.ts:128-133` | Jeder Aufruf von `/api/auth/*/options` schreibt ohne Anmeldung eine Zeile in die Datenbank; abgelaufene Zeilen werden nie aufgeräumt. Der dafür angelegte Index wird nicht benutzt. Auf `projekt-morse.pages.dev` greift laut Übergabe kein Rate-Limit. |
| S2 | `wrangler.toml:32-36`, `functions/_lib/rp.ts:36` | Es gibt nur eine Datenbank-Bindung. Vorschau-Deploys jedes Branches arbeiten damit vermutlich gegen die **Produktionsdatenbank**. `rp.ts` erlaubt jede Adresse auf `*.pages.dev`, der Kommentar verspricht nur `*.projekt-morse.pages.dev`. |
| S3 | `public/_headers`, `functions/_lib/http.ts:13-18` | Sicherheits-Header fehlen: keine Content-Security-Policy, kein `X-Content-Type-Options`, keine `Referrer-Policy`, kein Schutz vor Einbettung in fremde Frames. |
| S4 | `functions/api/**` | Schreibende Endpunkte prüfen die Herkunft (`Origin`) nicht; der Schutz ruht allein auf `SameSite=Lax`. Von einer Vorschau-Adresse aus ließe sich ein Abmelden erzwingen. |
| S5 | `content/legal/*.md`, `docs/screenshots/imprint-390.png`, `privacy-390.png` | Die Rechtsseiten tragen bewusst `noindex`, damit die Privatanschrift nicht im Suchindex landet. Das Repo ist auf GitHub **öffentlich** — dort ist die Anschrift indexierbar. Kein Secret, aber eine Entscheidung des Owners. |
| S6 | `package.json`, `npm audit` | 5 Meldungen in Entwicklungswerkzeugen. `vite` und `source-map-js` lassen sich ohne Bruch aktualisieren; `vitest`/`tinypool` nur per Major-Sprung auf vitest 5. Nichts davon wird ausgeliefert. |
| S7 | Dashboard | Kein Schutz für `main`, keine Regelsätze: jeder Push landet direkt auf Produktion. |

## Wichtig — Tests und Prozess

| Nr. | Ort | Befund |
|---|---|---|
| T1 | `package.json:8`, kein `.github/` | Tests sind vor einem Merge durch nichts erzwungen. Der einzige PR-Check ist der Cloudflare-Build, und der führt `npm test` nicht aus. Ein PR mit roten Tests wird grün. |
| T2 | `functions/**` | Kein einziger Test für Anmeldung, Sitzungen, Abgleich und Kontolöschung. Die Leitlinie verlangt für Auth und alles Destruktive immer Tests. |
| T3 | `src/audio/player.ts` | `play()` und `stop()` haben keinen Test; die vorhandenen Tests prüfen nur die Sende-Taste. |
| T4 | `src/ui/accountApi.ts`, `progressStorage.ts`, `deviceStorage.ts` | Ungetestet. Genau hier liegen K2, W3, W4. |
| T5 | `tools/theme/no-literal-colors.mjs:67-73` | Der Farbwächter blendet in TS/TSX alle Strings aus, bevor er sucht — Farben stehen dort aber immer in Strings. Er kann in diesen Dateien nichts finden und meldet trotzdem „65 Dateien geprüft". |
| T6 | `tools/theme/contrast.mjs:111-117` | Weicht die Farbkopie im Skript vom CSS ab, wird das nur gedruckt; das Skript rechnet mit den alten Werten weiter und endet grün. Läuft außerdem nicht im Build. |
| T7 | `src/engine/bag.test.ts:81-101`, `drill.test.ts:245-265`, `growth.test.ts:44-64` | Mehrere Tests können nicht scheitern oder prüfen nicht, was ihr Titel sagt (Einzelheiten im Engine-Bericht unten). |
| T8 | `tools/**` | Außer `tools/learn/pages.mjs` hat kein Werkzeug Tests; kein Lint- oder Format-Werkzeug im Projekt. |

## Wichtig — Doku

| Nr. | Ort | Befund |
|---|---|---|
| D1 | `README.md:6`, `:25`; `CLAUDE.md:12`, `:25-29`, `:73-81` | „Kein Konto, kein Server, keine Cookies" stimmt nicht mehr: es gibt ein Passkey-Konto mit sieben Endpunkten, eine D1-Datenbank und ein Sitzungs-Cookie. Die Datenschutzerklärung beschreibt das richtig — README und CLAUDE.md nicht. |
| D2 | `README.md:30-32`, `:84-85`, `:92-111` | Veraltete Zahlen und Lücken: „90-%-Fenster" und „Sperre von 20" (Code: 85 % und 10), „achtundzwanzig Ansichten" (Code: 39); Sende-Modus, „Learn the sounds", Themes, Rechtsseiten und Konto fehlen; in der Tabelle „Aufbau" fehlen sieben Engine-Module und `functions/`. |
| D3 | `wrangler.toml:21-25` gegen `migrations/0001_accounts.sql:3-5` | Die eine Datei verbietet jeden weiteren Migrationsbefehl, die andere nennt ihn als Weg. Wie eine zweite Migration auf Produktion käme, steht nirgends. |
| D4 | `HANDOVER.md` (4984 Zeilen, 310 kB) | 36 gestapelte Rundenblöcke. Den Gesamtstand (Architektur, Deploy, Fallgruben) findet man erst ab Zeile 2476 in einem alten Block. |
| D5 | — | Es fehlen: Architekturübersicht, Datenmodell, Runbook (Backup, Wiederherstellung, Rollback), Changelog (von `CLAUDE.md` §9 verlangt), Lizenzdatei. |

## Wichtig — Verhalten, das eine Produktentscheidung braucht

| Nr. | Ort | Befund |
|---|---|---|
| P1 | `src/engine/bag.ts:84-100`, `session.ts:192` | Ab 20 aktiven Zeichen wirkt die Gewichtung nach Schwäche nicht mehr: eine Sitzung hat 20 Runden, der Beutel wird danach weggeworfen, die Zusatzlose der zweiten Hälfte werden nie gezogen. Nachgestellt: bei 36 Zeichen kommt ein Zeichen mit 0 % Trefferquote so oft dran wie ein sicheres (2,8 %). Ein neues Zeichen braucht dann 150–200 Antworten bis zum nächsten. |
| P2 | `src/engine/sync.ts:243-261` | Reine Sende-Übung zählt beim Abgleich nicht als „geübt". |
| P3 | `src/engine/sending.ts:112-118` | Ein langsamer Sender wird am Anfang einer Sitzung falsch gelesen („S" mit 130-ms-Punkten wird „O"). Folgt aus einer dokumentierten Setzung. |

## Kosmetisch

**Oberfläche**
- `src/ui/App.tsx:1092`, `:1246-1252` — ein gepufferter Tastendruck überlebt „End session" und wird in der neuen Sitzung als Antwort verbucht.
- `src/ui/App.tsx:845-856` — „End session" stoppt den laufenden Ton nicht.
- `src/ui/Account.tsx:119-121`, `:160` — beim Abmelden steht „Waiting for your passkey…".
- `src/ui/accountApi.ts:167-170` — jede Ablehnung beim Anmelden heißt „No account found", auch ein abgelaufener Dialog.
- `src/ui/App.tsx:273` — wer nur Words oder Send übt, synchronisiert nie.
- `src/ui/progressStorage.ts:120-122` — kann nicht gespeichert werden (privater Modus), erfährt es niemand.
- `src/ui/Settings.tsx:294-352` — die Theme-Auswahl meldet sich als Radiogruppe, bedient sich aber nicht wie eine (keine Pfeiltasten).
- `src/ui/App.tsx:1538-1571`, `:1284-1308` — Kommentarblöcke ohne zugehörigen Code.

**Service Worker**
- `public/sw.js:130`, `:144`, `:151-157` — Cache-Schreibvorgänge werden nicht abgewartet.
- `public/sw.js:36-37` — der Kommentar verlangt, eine Version von Hand hochzuzählen, die in Wahrheit berechnet wird.
- `public/sw.js:139-158` — Adressen mit Abfrage-Teil legen je einen eigenen Cache-Eintrag an.
- `src/main.tsx:20-26` — kein Update-Ablauf: ein lange offener Tab läuft mit altem Code weiter.

**Server**
- `functions/api/auth/*/verify.ts` — eine Challenge wird bei fehlgeschlagener Prüfung nicht verbraucht.
- `functions/api/progress.ts:89-92` — der Kommentar sagt, der Client merke sich den Zeitstempel des Servers; er tut es nicht.
- `functions/_lib/http.ts:42-47` — der Rumpf wird ganz gelesen, bevor seine Größe geprüft ist.
- `functions/_lib/sessions.ts:31`, `:118-136` — 90 Tage fest; die alte Sitzungszeile bleibt beim erneuten Anmelden stehen.
- `functions/_lib/rp.ts:35`, `:61` — `www.morse-lab.com` und `morse-lab.com` sind für Passkeys zwei verschiedene Seiten.
- `migrations/0001_accounts.sql:8-9` — „kein Zeitstempel eines Logins", `sessions.created_at` ist aber genau das.

**Engine**
- `src/engine/sending.ts:102-139` — ein Tastendruck der Dauer 0 ergibt `wpm: Infinity`.
- `src/engine/variability.ts:117-118` — die Tempo-Streuung überschreitet den Deckel von 20 WpM.
- `src/engine/stats.ts:510-538` — unbekannte (künftige) Felder werden beim Lesen verworfen.
- `src/engine/stats.ts:490`, `:558` — `__proto__` als Schlüssel wird nicht gefiltert.
- `src/engine/deviceSettings.ts:76-83`, `:129-134` — `withToneHz`/`withVolume` ohne NaN-Schutz.
- `src/engine/bag.ts:52` — `shuffle` klemmt den Zufallswert nicht (`random() === 1` ergibt `undefined`).
- `src/engine/growth.ts:66`, `tempo.ts:83-84`, `selection.ts:1-14`, `player.ts:25-27` — veraltete Kommentare („27 von 30" statt 26; Gewichtung als Motor; „5 ms").
- `src/engine/streak.ts:41`, `variability.ts:54` — `FREEZE_STOCK_MAX`, `STAGE_3_QRN_PLANNED` werden nirgends benutzt.

**Werkzeuge und Repo**
- `tools/learn/pages.mjs:263-268`, `:435-445`, `:176` — Zeichen neben einem Morse-Muster werden nicht maskiert; Slugs und Datum werden nicht geprüft. Quelle sind eigene Texte, kein Angriffsweg.
- `vite.config.ts:32-37` — der Abbruch greift nur, wenn beide Marker im Service Worker fehlen.
- `tools/prep/*` (680 Zeilen) — in keinem Skript eingebunden; `tools/fonts/add-glyphs.py` braucht Python-Pakete, die nirgends festgehalten sind.
- `.gitignore` — `.dev.vars`, `.env`, `coverage/` fehlen vorbeugend.
- `package.json` — kein `engines`-Feld; `playwright-core` ist nur lose installiert und verschwindet bei jedem `npm install`.
- `tsconfig.json:16` — `vitest/globals` ist für den App-Code geladen, obwohl Vitest ohne Globals läuft.
- `docs/screenshots/` — 83 Bilder, 4,3 MB, teils alte Stände.

**Struktur**
- `src/ui/App.tsx` — die Komponente `App` ist rund 1470 Zeilen lang mit über 40 Hooks; die Leitlinie nennt ~40 Zeilen je Funktion.
- Weitere lange Funktionen: `Settings` (230), `ProgressScreen` (135), `Echo` (126), `Summary` (126), `Account` (124), `MorsePlayer.play` (78), `submitAnswer` (81), `parseProgress` (69).
- Kopierte Blöcke: Play-Kreis fünfmal, Antwortgitter dreimal, Urteilszeile viermal, `eyebrowFor` dreimal, Median viermal, der PUT-Aufruf zweimal, der Browser-Start in den Werkzeugen sechsmal.
- Fachlogik in der Oberfläche (`CLAUDE.md` §4): welche Antwort eine Reaktionszeit bekommt (`App.tsx:395-420`), was ein Tastendruck je Phase bedeutet (`App.tsx:1206-1229`), „Abschluss nach 1,5 s Stille" (`App.tsx:626-634`).

## Geprüft und in Ordnung

- **Secrets:** keine, weder im Arbeitsbaum noch in der Historie. Die Functions brauchen kein Geheimnis; die `database_id` in `wrangler.toml` ist keines.
- **SQL:** durchgehend parametrisiert, nirgends aus Eingaben zusammengesetzt.
- **Cookie:** `HttpOnly; Secure; SameSite=Lax`, 32 Byte Zufall, in der Datenbank nur der SHA-256; die Sitzungs-ID wechselt bei jeder Anmeldung.
- **Passkey-Prüfung:** Challenge serverseitig und an den Dialog gebunden, Herkunft und Seite geprüft, Frist 5 Minuten, Zähler nachgezogen.
- **Autorisierung:** jede Abfrage hängt an der Nutzer-ID der Sitzung; kein Endpunkt gibt fremde Daten heraus.
- **Timing:** Farnsworth-Rechnung stimmt mit dem ARRL-Standard (PARIS bei 18/5 = 12,000 s, bei 20/10 = 6,000 s).
- **Engine-Reinheit:** kein DOM, keine Uhr, kein Zufall ohne Parameter in `src/engine/`.
- **Kalender:** Monatsende, Schaltjahr, Sommerzeit zählen richtig.
- **Client:** kein `innerHTML`, kein Token im localStorage, kaputtes JSON im Speicher wird abgefangen.
- **Service Worker:** fasst `/api/` nicht an, cacht nur erfolgreiche Antworten derselben Herkunft.
- **Keine Fremdabrufe**, Schriften liegen im Repo.

## Unbestätigt (nicht als Befund gewertet)

- Ob Safari auf iOS nach Anruf oder Siri den Audio-Zustand `interrupted` liefert und die Wiedergabe dann hängt (W15a deckt den Fall im Code ab).
- Ob Vorschau-Deploys wirklich die Produktionsdatenbank binden (S2) — entspricht der Cloudflare-Dokumentation, im Dashboard nicht nachgesehen.
- Ob die erste Lernkarte nach einem Neuladen ohne Nutzergeste spielt und der Browser das stumm schluckt (`src/ui/App.tsx:706-728`).
- Mit welcher Node-Version Cloudflare baut.
- Ob `verify:amber` und `verify:keyboard` mit dem aktuellen Stand grün sind (brauchen einen Browser).

---

# Teil 2 — Abschluss

## Stand nachher

| Prüfung | Vorher | Nachher |
|---|---|---|
| `npm test` | 19 Dateien, 505 Tests | 31 Dateien, 733 Tests, alle grün |
| `npm run build` | grün | grün |
| `npm audit` | 5 Meldungen | 3 Meldungen (alle in `vitest`/`tinypool`, nur per Major-Sprung behebbar) |
| `npm audit --omit=dev` | 0 | 0 |
| `verify:keyboard` (Browser) | 25 Fälle | 28 Fälle, alle grün |
| `verify:amber` (Browser) | nicht gelaufen | 39 Ansichten, grün |
| `verify:contrast` | grün | grün |
| Bundle (JS) | 242,0 kB (gzip 73,7 kB) | 244,8 kB (gzip 74,6 kB); keine neue Abhängigkeit |

Jeder Commit des Branches wurde einzeln ausgecheckt und geprüft (Tests und Typprüfung grün),
bevor der nächste folgte. Nichts ist gepusht, gemergt oder deployt.

## Erledigt

Mit „Test" ist ein automatischer Test gemeint, der vor der Korrektur rot war.

| Befund | Was getan wurde | Beleg |
|---|---|---|
| **K1** veraltete Fortschritts-Kopie | Wort- und Sende-Einheit folgen dem Fortschritt der Sitzung (`rebaseWordSession`, `rebaseSendSession`) | Engine-Test; im Browser nachgestellt, alt gegen neu: vorher gingen drei Trainingsrunden verloren, jetzt bleiben sie |
| **K2** Kontostand überschrieben | Ohne gesehenen Kontostand wird nichts hochgeschoben; der Abgleich wird beim nächsten Push nachgeholt | Test (`accountApi.test.ts`) |
| W1 Replay → 0,0 s | Der Player meldet „zu Ende" oder „abgebrochen"; nur ein echtes Ende schaltet weiter | Test; im Browser nachgestellt, alt gegen neu |
| W2 Impressum als App-Shell | Nur `/` und `/index.html` liegen unter `/` | Test (`sw.test.mjs`, lädt den echten Worker) |
| W3 „gelöscht" bei 401 | 401 ist kein Erfolg mehr; die vorhandene Meldung „Nothing was deleted" erscheint | Test |
| W4 Anzeige bei abgelaufener Sitzung | Der lokale Merker wird abgeräumt | Test |
| W6 Tastatur-Fokus | Enter auf Menü, Links, „Skip" gehört dem Element | Test; drei neue Fälle in `verify:keyboard` |
| W7 Sichern beim Verlassen | Schreiben bei `pagehide` und beim Wechsel in den Hintergrund | im Code; kein automatischer Test |
| W8 Tageswechsel | Der Kalendertag wird beim Wiederkehren nachgezogen | Engine-Test (`withToday`, `rebase…`); die Verdrahtung selbst ist nicht automatisch getestet |
| W9 Wiederholung an der Naht | Naht repariert, Index geklemmt | Test (30 Saaten × 100 Zyklen) |
| W10, W11 Stand lesen | Nur das kaputte Feld fällt weg; Dubletten und Fremdzeichen werden bereinigt | Test (`stats.test.ts`, neu) |
| W12, W13 Freeze | Zähler startet nach einem Bruch neu; verbrauchter Freeze kommt nicht zurück | Test |
| W14 NaN | Nicht endliche Werte gelten als „keine Zeit"; unbrauchbare Rundenzahl wird abgelehnt | Test |
| W15 Player | Wecken, Lautstärke je Wiedergabe, Ausblenden vor dem Trennen, `stop()` beendet den Tast-Ton | Test mit Audio-Attrappe |
| W16 Sende-Taste | Zeiger wird eingefangen | im Code; kein automatischer Test |
| W17, W18 Server | Rumpf `null` → 400; Konto und Sitzung in einem Schritt, doppelte Registrierung → 409 | Test |
| S1 Sitzungszeilen | `startFlow` räumt abgelaufene Zeilen auf | Test |
| S2 (Code-Teil) | Nur noch `projekt-morse.pages.dev` und dessen Vorschau-Adressen | Test |
| S3 (Teil) | `nosniff` auf API und statischen Dateien, `Referrer-Policy` | Test bzw. `verify:site` |
| S6 (Teil) | `vite` 6.4.6, `source-map-js` 1.2.4 | `npm audit` |
| T2, T3, T4 fehlende Tests | Server 106, Player jetzt 18 (`play()` und `stop()` neu), Konto-Client 14, Service Worker 15 | laufen in `npm test` |
| T5, T6 Wächter | Farbwächter findet Farben in Strings; Kontrast-Check scheitert bei Abweichung | Test |
| T7 (Teil) | Die zwei Beutel-Tests, die nicht scheitern konnten, sind ersetzt | — |
| D1, D2 Doku | README und die Fakten in `CLAUDE.md` sind auf Stand | — |
| D5 (Teil) | `docs/architektur.md` (mit Datenmodell), `CHANGELOG.md` | — |
| Kosmetisch | „End session" stoppt den Ton und verwirft den gepufferten Anschlag; „Waiting for your passkey…" beim Abmelden; Cache-Schreibvorgänge im Service Worker; Kommentar zur Versionsnummer; Generator maskiert und prüft Slug und Datum; Build-Marker einzeln; `.gitignore`; `vitest/globals`; veraltete Kommentare in `growth.ts`, `tempo.ts`, `player.ts`; Guards in `sending.ts`, `variability.ts`, `deviceSettings.ts` | Tests, wo Verhalten betroffen ist |

**Verhaltensänderungen, die keine reinen Fehlerkorrekturen sind** — bitte bewusst zur Kenntnis nehmen:
- Der Server lehnt Adressen auf fremden `*.pages.dev`-Projekten ab (vorher erlaubt).
- `PUT /api/progress` lehnt eine Liste als Lernstand ab (vorher gespeichert).
- Eine doppelte Registrierung ergibt 409 statt 500; der Client zeigt dafür die Zeile „That passkey did not work here".
- Unbekannte Adressen (weder App noch Seite) werden vom Service Worker unter ihrer eigenen Adresse behandelt statt als App-Shell.
- Jeder Start eines Anmelde-Dialogs löscht abgelaufene Sitzungszeilen in der Datenbank — wirksam erst nach einem Deploy.

## Offen — und warum

### Braucht eine Entscheidung des Owners

| Befund | Warum nicht erledigt |
|---|---|
| ~~W5 Abgleich nur beim Anmelden~~ — **erledigt 27.12.2026** (Branch `feat/abgleich-mit-revision`, siehe `architektur.md`) | Stand 29.11.: Der richtige Weg (vor jedem Push ziehen, oder der Server lehnt veraltete Stände ab) ändert das Protokoll zwischen App und Server. Vorschlag unten. |
| W19 Audio-Fehler ohne Meldung | Braucht einen neuen Satz in der Oberfläche (Fable). |
| W20 keine Fehlergrenze | Braucht einen neuen Screen mit Text (Fable). |
| W21 „Hear it" während des Sendens | Was soll ein Abhören mitten in der Eingabe bedeuten? Produktfrage. |
| P1 Gewichtung ab 20 Zeichen wirkungslos | Vermutlich nicht beabsichtigt, aber die Lösung (Beutel über Sitzungen erhalten oder Schwache nach vorn) verändert, wie sich das Training anfühlt. |
| P2, P3 | Dokumentierte Setzungen; nur zur Kenntnis. |
| S2 Vorschau-Deploys an der Produktionsdatenbank | Braucht eine zweite Datenbank bei Cloudflare — eine Änderung am Server. |
| S3 CSP und Einbettungsverbot | Kann das Inline-Skript in `index.html` oder eine gewollte Einbettung brechen. |
| S4 Herkunftsprüfung | Kleine Middleware; ändert, welche Anfragen angenommen werden. |
| S5 Privatanschrift im öffentlichen Repo | Repo privat stellen oder Anschrift aus dem Repo nehmen. |
| S6 `vitest` 5 | Major-Sprung. |
| S7, T1 Schutz für `main`, erzwungene Tests | Einstellung bei GitHub. Ein Workflow-Entwurf liegt in `.github/workflows/ci.yml` — **noch nie gelaufen**. |
| D3 Migrationsweg | Zwei Dateien widersprechen sich; welcher Weg gilt, weiß nur der Owner. |
| `CLAUDE.md` §2.5 | Die Faktennotiz zum Konto steht drin, der Wortlaut des Grundsatzes gehört dem Owner. |

### Bewusst nicht angefasst

| Was | Warum |
|---|---|
| Aufteilen von `App.tsx` (~1500 Zeilen) und der kopierten Blöcke | Größerer Umbau; `CLAUDE.md` §5 verlangt dafür eine eigene Aufgabe. Vorschlag unten. |
| Fachlogik aus der Oberfläche in die Engine ziehen | Ebenso. |
| `FREEZE_STOCK_MAX`, `STAGE_3_QRN_PLANNED` (unbenutzt) | Die Kommentare sagen, sie stünden absichtlich „als Name da". Absicht unklar → Frage unten. |
| Kommentarblöcke ohne Code in `App.tsx:1538-1571` | Sie beschreiben Entscheidungen; ob sie an die neue Stelle gehören oder weg können, ist unklar → Frage unten. |
| `tools/prep/*`, alte Screenshots | Löschen von Dateien nur mit Zustimmung. |
| `docs/CI.md`, `docs/CONCEPT-LEARN.md` | Texte des Owners; die Abweichungen stehen oben unter D2. |
| `HANDOVER.md` umbauen (D4) | 310 kB Entscheidungsgeschichte; nur ein neuer Kopfblock ist ergänzt. |
| Lint- und Format-Werkzeug (T8) | Neue Abhängigkeit, braucht eine Begründung und formatiert beim ersten Lauf viele Dateien um. |
| Übrige kosmetische Punkte (Theme-Auswahl als Radiogruppe, Update-Ablauf des Service Workers, Hinweis bei gesperrtem Speicher, Sync nach Words/Send, Fehlermeldung beim Anmelden, Challenge-Verbrauch, 90-Tage-Sitzung, `www`-Adresse) | Jeweils klein, aber mit sichtbarer Wirkung oder neuem Text. |

### Neu aufgefallen während der Umsetzung

- **`mergeStreak` kann einen Freeze-Tag nennen, an dem auf dem anderen Gerät geübt wurde.** Der Freeze ging in diesem Fall schon vorher verloren; neu ist, dass der Tag jetzt benannt wird. Einzelheiten in `FINDINGS.md` #25.
- Die Erkennung „doppelte Registrierung" stützt sich darauf, dass D1 den SQLite-Fehlertext durchreicht. Gegen echtes D1 nicht geprüft; stimmt die Annahme nicht, bleibt es beim alten 500 — die Atomarität gilt trotzdem.

## Nicht bestätigt

Was hier steht, ist umgesetzt, aber nicht in der echten Umgebung geprüft:

- Der Service Worker in einem echten Browser (offline starten nach Besuch des Impressums) — belegt nur über Attrappen.
- W7 und W16 (Sichern beim Verlassen, Sende-Taste) — kein automatischer Test, nicht am Gerät probiert.
- W15 (Wecken eines unterbrochenen Audio-Kontexts auf iOS, hörbare Ausblendung) — nur an der Audio-Attrappe.
- Alles Serverseitige gegen echtes D1 und auf Cloudflare.
- Der CI-Workflow auf GitHub.
- Safari, Firefox, echte Telefone.

## Fragen an den Owner

1. **Privatanschrift:** Das Repo ist öffentlich und enthält die Anschrift aus dem Impressum. Soll das Repo privat werden?
2. **Vorschau-Deploys:** Sollen sie eine eigene Datenbank bekommen? Bis dahin läuft jeder Branch-Build gegen die echten Konten.
3. **Migrationen:** Welcher Weg gilt für eine künftige zweite Migration — `wrangler d1 migrations apply --remote` oder von Hand?
4. **Gewichtung ab 20 Zeichen (P1):** Ist gewollt, dass schwache Zeichen dann nicht mehr häufiger kommen?
5. **`FREEZE_STOCK_MAX` und `STAGE_3_QRN_PLANNED`:** bleiben sie als Platzhalter, oder können sie weg?
6. **Kommentarblöcke in `App.tsx:1538-1571`:** gehören sie zur Fußzeile oder können sie weg?
7. **`CLAUDE.md` §2.5:** Soll der Grundsatz „Lokal, ohne Konto — in V1" neu formuliert werden, jetzt wo es das Konto gibt?
8. **Einbettung:** Wird die App irgendwo in einem fremden Rahmen gezeigt? Wenn nein, kann ein Einbettungsverbot gesetzt werden.

## Vorschläge für größere Schritte

| Vorschlag | Aufwand | Nutzen |
|---|---|---|
| **Tests erzwingen:** CI-Workflow aktivieren, Schutz für `main` einschalten | klein (eine Einstellung, ein Probelauf) | Kein roter Stand mehr auf Produktion. Höchster Nutzen je Aufwand. |
| ~~**Abgleich mit Prüfung (W5)**~~ (erledigt 27.12.2026): vor jedem Push ziehen und zusammenlegen; der Server lehnt Stände ab, die älter sind als der gespeicherte | mittel (Client, Server, Tests) | Zwei Geräte überschreiben sich nicht mehr. |
| **Backup und Runbook:** regelmäßiger Export der D1-Datenbank an einen zweiten Ort, Wiederherstellung einmal proben, Rollback eines Deploys beschreiben | klein bis mittel | Die Leitlinie verlangt es; heute gibt es keinen belegten Weg zurück. |
| **Eigene Datenbank für Vorschau-Deploys (S2)** | klein | Ein Fehler in einem Branch kann keine echten Konten mehr treffen. |
| **Sicherheits-Header vervollständigen:** CSP mit Hash für das Inline-Skript, Einbettungsverbot, Herkunftsprüfung | klein bis mittel, mit Browser-Probe | Zweite Verteidigungslinie. |
| **`vitest` 5** | mittel | Schließt die letzten drei Meldungen aus `npm audit`. |
| **`App.tsx` aufteilen:** je Modus ein eigener Hook (Training, Words, Send, Learn), Play-Kreis, Antwortgitter und Urteilszeile als geteilte Komponenten, Tastatur-Entscheidungen in die Engine | groß (mehrere Runden, jede mit `verify:keyboard` und `verify:amber`) | Die Datei ist die größte Fehlerquelle des Projekts: K1, W1 und W6 saßen alle dort. |
| **Lint und Format** (z. B. Biome oder ESLint + Prettier) | mittel (neue Abhängigkeit, einmaliger großer Formatier-Commit) | Von der Leitlinie verlangt; fängt Hook-Fehler ab. |
| **`HANDOVER.md` teilen:** ein kurzer, gepflegter Stand vorn, die Rundenprotokolle ins Archiv | mittel | Eine neue Sitzung findet den Gesamtstand in Minuten statt in 5000 Zeilen. |
