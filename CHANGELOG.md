# Changelog

Was sich für Nutzer und für Mitwirkende geändert hat, neueste Einträge zuerst. Die
ausführlichen Rundenprotokolle stehen in [`HANDOVER.md`](./HANDOVER.md); dieses Changelog
beginnt mit der Qualitätsrunde vom 29.11.2026.

## Unveröffentlicht — Abgleich zwischen Geräten 27.12.2026

Branch `feat/abgleich-mit-revision`, baut auf der Qualitätsrunde auf.

### Behoben — Datenverlust
- Zwei angemeldete Geräte überschrieben sich gegenseitig den Kontostand. Der Server nimmt
  einen Stand jetzt nur an, wenn das Gerät den gespeicherten gesehen hat; sonst legt die App
  beide zusammen und schiebt neu (Befund W5).
- Ein Abgleich stempelt den Stand nicht mehr als „gerade gelernt".
- Antworten, die während eines laufenden Abgleichs dazukommen, bleiben erhalten.

### Geändert
- `PUT /api/progress` verlangt das Feld `base` (`409` bei veraltetem Stand, `428` ohne). Eine
  noch offene alte App-Fassung gleicht erst nach dem Neuladen wieder ab; lokal geht nichts
  verloren. Keine Datenbank-Migration.

## Unveröffentlicht — Qualitätsrunde 29.11.2026

Branch `qualitaetsrunde-2026-11-29`. Befunde und offene Punkte:
[`docs/qualitaetsrunde.md`](./docs/qualitaetsrunde.md).

### Behoben — Datenverlust
- Wort- und Sende-Modus überschrieben den Lernstand mit einer alten Kopie; Training,
  Einstellungen oder ein Konto-Abgleich dazwischen gingen verloren.
- Scheiterte der erste Abruf nach dem Anmelden, überschrieb das Gerät am nächsten
  Sitzungsende den Kontostand, ohne ihn gesehen zu haben.
- Ein gespeicherter Stand wurde ganz verworfen, wenn nur ein Feld unbrauchbar war; eine
  doppelte Angabe im Zeichensatz kostete alle dazugewachsenen Zeichen.
- Der Fortschritt wird jetzt auch beim Schließen der App gesichert.
- Blieb die App über Nacht offen, wurde auf den Vortag verbucht.

### Behoben — Verhalten
- Ein Replay während des Tons schaltete sofort auf „Antworten" und verbuchte 0,0 s
  Reaktionszeit.
- Nach dem Öffnen von Impressum oder Datenschutz startete die App offline als diese Seite.
- „Konto löschen" meldete bei abgelaufener Sitzung Erfolg, obwohl nichts gelöscht war; der
  Account-Screen zeigte dann weiter „Synced".
- Enter auf „Menu", Links und „Skip" löste die Aktion des Modus aus statt des Elements.
- In der Speed round konnte dasselbe Zeichen zweimal direkt hintereinander kommen.
- Nach einem Streak-Bruch zählt der Weg zum nächsten Freeze von vorn; beim Zusammenlegen
  zweier Geräte kommt ein verbrauchter Freeze nicht zurück.
- Sende-Taste: Loslassen außerhalb der Taste ließ den Ton hängen.
- Player: die Lautstärke springt nicht mehr mitten im Wort, ein Abbruch blendet aus statt
  zu knacken, ein unterbrochener Audio-Kontext wird geweckt.
- „End session" stoppt den laufenden Ton.

### Behoben — Server
- Konto und Sitzung entstehen in einem Schritt; eine doppelte Registrierung legt kein
  zweites Konto an.
- Ein leerer Rumpf bei der Anmeldung ergibt eine saubere Ablehnung statt eines Serverfehlers.
- Abgelaufene Sitzungszeilen werden aufgeräumt.
- Erlaubt ist nur noch `projekt-morse.pages.dev`, nicht mehr jede Adresse auf `pages.dev`.
- `X-Content-Type-Options: nosniff` auf allen Antworten, dazu eine `Referrer-Policy` für
  die statischen Dateien.

### Tests und Werkzeuge
- 733 Tests statt 505. Neu: Server (106, gegen echtes SQLite), Player, Konto-Client,
  Service Worker, Farb- und Kontrastwächter.
- Der Farbwächter findet jetzt Farben in TypeScript-Dateien; der Kontrast-Check scheitert,
  wenn seine Farbkopie vom CSS abweicht.
- `verify:keyboard`: drei neue Fälle (28).
- `vite` 6.4.6, `source-map-js` 1.2.4.
- Entwurf eines CI-Workflows (`.github/workflows/ci.yml`), noch nicht gelaufen.
- Bundle: 244,8 kB statt 242,0 kB (gzip +0,8 kB).

### Doku
- Neu: `docs/architektur.md`, `docs/qualitaetsrunde.md`, dieses Changelog.
- README und CLAUDE.md beschreiben das optionale Konto, den Server und die Werkzeuge.
