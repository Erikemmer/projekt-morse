# Architektur — Morse Lab

Stand: 29.11.2026 (Qualitätsrunde). Diese Seite beschreibt, **woraus das Projekt besteht und
wie die Teile zusammenhängen**. Regeln und Arbeitsweise stehen in [`CLAUDE.md`](../CLAUDE.md),
Entscheidungen und ihre Geschichte in [`HANDOVER.md`](../HANDOVER.md).

## In einem Absatz

Morse Lab ist ein Morse-Hörtrainer, der im Browser läuft. Die App funktioniert vollständig auf
dem Gerät: Üben, Statistik und Fortschritt brauchen keinen Server. Wer möchte, legt ein Konto
mit einem Passkey an; dann wird der Lernstand zusätzlich auf einem kleinen Server abgelegt und
zwischen Geräten zusammengeführt. Neben der App gibt es eine Reihe statischer Leseseiten
(„Learn"), die beim Bauen aus Markdown erzeugt werden.

## Die Bausteine

```
                        Browser
 ┌───────────────────────────────────────────────────────────┐
 │  src/ui  (React)        zeigt Zustand, meldet Ereignisse  │
 │     │                                                     │
 │     ├── src/engine      reine Logik: Timing, Auswahl,     │
 │     │                   Statistik, Streak, Abgleich       │
 │     ├── src/audio       spielt eine fertige Zeitachse     │
 │     │                   auf der Uhr des AudioContext      │
 │     ├── localStorage    Fortschritt, Geräte-Einstellungen │
 │     └── fetch /api/*    nur mit Konto                     │
 │                                                           │
 │  public/sw.js           Service Worker: App offline       │
 └───────────────────────────────────────────────────────────┘
                 │ nur mit Konto                  │ statische Dateien
                 ▼                                ▼
 ┌──────────────────────────────┐   ┌──────────────────────────────┐
 │ functions/  (Pages Functions)│   │ Cloudflare Pages: dist/      │
 │  Passkey-Anmeldung, Sitzung, │   │  App, /learn/, /de/lernen/,  │
 │  Lernstand lesen/schreiben,  │   │  Impressum, Datenschutz      │
 │  Konto löschen               │   └──────────────────────────────┘
 │            │                 │
 │            ▼                 │
 │   D1-Datenbank „morse-lab"   │
 └──────────────────────────────┘
```

| Baustein | Ort | Aufgabe | Kennt |
|---|---|---|---|
| Engine | `src/engine/` | Alphabet, Farnsworth-Timing, Zeitachse, adaptive Auswahl, Statistik, Streak, Zustandsautomaten der Modi, Zusammenlegen zweier Stände | nichts außer sich selbst — kein DOM, keine Uhr, kein Zufall ohne Parameter |
| Wiedergabe | `src/audio/player.ts` | spielt eine Zeitachse über die Web Audio API; plant jeden Ton auf der Audio-Uhr | die Engine (Typen) |
| Oberfläche | `src/ui/` | React-Komponenten, Tastatur, Fokus; dazu die Brücken zu Speicher (`progressStorage.ts`, `deviceStorage.ts`) und Server (`accountApi.ts`) | Engine und Wiedergabe |
| Service Worker | `public/sw.js` | hält App-Shell und Assets offline bereit; fasst `/api/` nie an | — |
| Server | `functions/` | sieben Endpunkte unter `/api/` | D1 über die Bindung `DB` |
| Datenbank | `migrations/` | Schema der D1-Datenbank | — |
| Learn-Generator | `tools/learn/` | erzeugt aus `content/learn/*.md` und `content/legal/*.md` statische Seiten in `dist/` | läuft nur im Build |
| Prüfwerkzeuge | `tools/` | Wächter für Farben, Kontrast, Schriften, Kopfdaten, Amber-Regel, Tastatur | laufen im Build oder von Hand |

Drei Grenzen sind verbindlich (`CLAUDE.md` §4): die Engine bleibt ohne Browser testbar, die
Oberfläche enthält keine Fachlogik, und der Player rechnet nicht — er spielt ab, was die
Engine vorgibt.

## Die Engine im Überblick

| Modul | Rolle |
|---|---|
| `alphabet.ts` | Zeichen ↔ Morse-Muster |
| `timing.ts` | Farnsworth-Timing nach dem ARRL-Standard |
| `schedule.ts` | Text → Zeitachse aus Tönen |
| `settings.ts` | benannte Konstanten: Tempo, Tonhöhe, Startzeichen |
| `stats.ts` | Statistik je Zeichen; liest gespeicherte Stände (auch alte und beschädigte) |
| `bag.ts`, `selection.ts` | welches Zeichen als nächstes kommt |
| `growth.ts`, `tempo.ts` | wann ein neues Zeichen dazukommt und wann die Pausen kürzer werden |
| `session.ts` | das Einzelzeichen-Training als Zustandsautomat |
| `wordSession.ts`, `words.ts` | „Words & groups" |
| `sendSession.ts`, `sending.ts` | Sende-Übung und das Lesen getasteter Zeichen |
| `learn.ts` | „Learn the sounds": Lernkarten und Echo-Check |
| `drill.ts` | „Speed round" für langsame Zeichen |
| `streak.ts` | Streak mit Freeze — rechnet in Kalendertagen |
| `variability.ts` | bewusste Streuung von Tonhöhe und Tempo |
| `deviceSettings.ts` | Tonhöhe, Lautstärke und Thema dieses Geräts |
| `sync.ts` | legt den lokalen und den Kontostand zusammen |

## Datenfluss beim Üben

1. Die Oberfläche fragt die Engine nach dem nächsten Zeichen (`session.ts` → `bag.ts`).
2. Die Engine baut daraus eine Zeitachse (`schedule.ts` mit `timing.ts`).
3. Der Player plant die Töne auf der Audio-Uhr. Ein Timer weckt nur den Planer; verspätet er
   sich, verschiebt das keinen Ton.
4. Die Antwort geht an die Engine zurück, die den neuen Fortschritt berechnet.
5. Die Oberfläche schreibt den Fortschritt in den `localStorage` — im Leerlauf, am
   Sitzungsende sofort und beim Verlassen der Seite.

Es gibt **einen** Fortschritt. Er hängt an der Trainings-Sitzung in `App.tsx`; Wort- und
Sende-Modus arbeiten auf demselben Stand und geben ihn zurück.

## Datenmodell

### Auf dem Gerät (`localStorage`)

| Schlüssel | Inhalt |
|---|---|
| `projekt-morse:progress` | der Lernstand als JSON (Typ `Progress` in `src/engine/stats.ts`): aktive und eingeführte Zeichen, Statistik je Zeichen (Hören und Senden), Tempo, Streak, Tageszähler, einmalige Hinweise |
| `projekt-morse:progress-at` | wann zuletzt *gelernt* wurde, plus eine Kennung des Stands — Grundlage für „welches Gerät ist jünger" |
| `projekt-morse:device` | Tonhöhe, Lautstärke, Thema — gehört dem Gerät und wird nie synchronisiert |
| `projekt-morse:account` | ob dieses Gerät mit einem Konto verbunden ist und wann zuletzt abgeglichen wurde. Kein Token — die Sitzung ist ein HttpOnly-Cookie |

Neue Felder im Lernstand kommen additiv mit Standardwert dazu; eine Versionsnummer gibt es
bewusst nicht. `parseProgress` liest jeden alten Stand und ersetzt nur, was unbrauchbar ist.

### Auf dem Server (D1, `migrations/0001_accounts.sql`)

| Tabelle | Inhalt |
|---|---|
| `users` | Zufalls-ID, Anlegezeit |
| `credentials` | Passkey: Kennung, öffentlicher Schlüssel, Zähler, Übertragungswege |
| `sessions` | SHA-256 des Cookie-Werts, Nutzer-ID, Ablauf; während eines Anmelde-Dialogs zusätzlich die Challenge |
| `progress` | der Lernstand als JSON-Text, eine Zeile je Konto, mit Zeitstempel |

Es gibt keine E-Mail, keinen Namen, keine IP-Adresse im Schema.

## Die Endpunkte

| Methode und Pfad | Zweck |
|---|---|
| `POST /api/auth/register/options` | Passkey-Registrierung beginnen |
| `POST /api/auth/register/verify` | Registrierung prüfen, Konto und Sitzung anlegen |
| `POST /api/auth/login/options` | Anmeldung beginnen |
| `POST /api/auth/login/verify` | Anmeldung prüfen, Sitzung anlegen |
| `POST /api/auth/logout` | Sitzung beenden |
| `GET` / `PUT /api/progress` | Lernstand lesen / ersetzen — ersetzt wird nur, wenn der Client den gespeicherten Stand gesehen hat |
| `DELETE /api/account` | Konto und alle Daten löschen |

Die Sitzung ist ein Cookie `ml_session` (`HttpOnly; Secure; SameSite=Lax`), 90 Tage gültig.
Ohne Konto ruft die App keinen dieser Endpunkte auf und setzt kein Cookie.

## Abgleich zwischen Geräten

Nach dem Anmelden holt das Gerät den Kontostand, legt ihn mit dem lokalen zusammen
(`mergeProgress` in `src/engine/sync.ts`) und schiebt das Ergebnis zurück. Danach schiebt es
am Ende jeder Trainings-Sitzung seinen Stand hoch.

Damit dabei kein Gerät das andere überschreibt, trägt jeder gespeicherte Stand eine
**Revision** (eine Prüfsumme, die der Server aus der Zeile errechnet; keine eigene Spalte):

| Anfrage | Antwort |
|---|---|
| `GET` | `{ blob, updatedAt, revision }`; `revision: null` heißt „noch kein Stand" |
| `PUT` mit `base` = aktuelle Revision (oder `null` beim leeren Konto) | `200 { updatedAt, revision }` |
| `PUT` mit veralteter `base` | `409`, nichts wird ersetzt |
| `PUT` ohne `base` (App-Fassung von vor dieser Regel) | `428`, nichts wird ersetzt |

Das Gerät merkt sich die zuletzt gesehene Revision. Bei `409` holt es den Kontostand, legt
zusammen und schiebt neu, höchstens dreimal; danach holt der nächste Push es nach.

**Warum nicht vor jedem Push zusammenlegen:** der Merge nimmt beim Tempo das Maximum. Ein in
den Einstellungen zurückgesetztes Tempo käme sonst mit nur einem Gerät nach jeder Sitzung
zurück.

Bekannte Grenzen: abgeglichen wird am Ende einer Trainings-Sitzung, nicht beim Öffnen der App
und nicht nach Words oder Send. Haben zwei Geräte dasselbe Zeichen geübt, gewinnt der Datensatz
mit mehr Versuchen; addiert wird nicht. Zwei Tabs im selben Browser teilen sich den Speicher
und können sich dort weiterhin überschreiben.

## Bauen und Ausliefern

`npm run build` macht in dieser Reihenfolge: Typprüfung der App und der Functions,
Farbwächter, Schriftwächter, Vite-Build (dabei werden Asset-Liste und Version in den Service
Worker eingetragen), Prüfung der Kopfdaten, Erzeugen der Learn-Seiten, deren Gegenprobe.

Ausgeliefert wird über **Cloudflare Pages** mit Git-Anbindung: jeder Push auf `main` baut und
veröffentlicht `dist/` auf morse-lab.com; jeder andere Branch bekommt eine Vorschau-Adresse.
Die Datenbank-Bindung steht in `wrangler.toml`.

`npm test` läuft **nicht** im Build. Tests sind bisher durch nichts erzwungen (Befund T1).

## Betrieb — was dokumentiert ist und was fehlt

| Thema | Stand |
|---|---|
| Deploy | Push auf `main`. Einzelheiten in `HANDOVER.md` §5 |
| Rollback | nicht beschrieben. Cloudflare Pages kann im Dashboard auf einen früheren Deploy zurückstellen; im Repo ist dieser Weg nicht festgehalten und nicht geprobt |
| Backup der Datenbank | nicht beschrieben und nicht eingerichtet, soweit das Repo zeigt |
| Wiederherstellung | nicht beschrieben |
| Migration | `0001` ist auf Produktion angewandt. Wie eine zweite Migration dorthin kommt, ist widersprüchlich beschrieben (Befund D3) |
| Lokal mit Server | `npx wrangler d1 migrations apply morse-lab --local`, dann `npm run build && npx wrangler pages dev dist`. **Immer mit `--local`.** |

Ein Runbook für Backup, Wiederherstellung und Rollback ist ein offener Punkt für den Owner.
