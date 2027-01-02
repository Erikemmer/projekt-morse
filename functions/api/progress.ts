/**
 * Die ganze Sync-API: GET und PUT auf /api/progress.
 *
 * Zwei Verben, ein Pfad, kein drittes. Der Server ist hier **kein Modell,
 * sondern ein Fach**: er speichert den Blob, den der Client schickt, und gibt
 * ihn zurueck. Er liest die Felder nicht, rechnet nichts und entscheidet
 * nichts. Die Merge-Semantik ist reine Client-Logik (`src/engine/sync.ts`) --
 * damit ist sie ohne Netz und ohne Datenbank testbar (CLAUDE.md 4), und ein
 * neues Feld im Lernstand braucht hier keine Zeile.
 *
 * Eines prueft er doch: ob der Client den gespeicherten Stand **gesehen hat**.
 * GET gibt zu jedem Stand eine `revision` aus, PUT nennt in `base` die, auf der
 * er aufbaut (`null` = "das Konto war leer"). Passt sie nicht mehr, hat ein
 * anderes Geraet dazwischen geschrieben: 409, nichts wird ersetzt, der Client
 * legt neu zusammen. Fehlt `base`, ist es eine App von vor dieser Regel: 428.
 * Sie behaelt ihren Stand lokal und holt sich beim naechsten Laden die neue
 * Fassung.
 *
 * **401 ist die Sitzungsauskunft.** Es gibt bewusst kein `/api/session`: die UI
 * fragt GET /api/progress und liest an 200 gegen 401 ab, ob sie angemeldet ist.
 * Ein Endpunkt weniger, der eine Sitzung pruefen kann.
 */

import type { Env } from '../_lib/env';
import { fail, json, readJson } from '../_lib/http';
import { readUserId, sha256 } from '../_lib/sessions';

/**
 * Ein Lernstand sind ein paar Dutzend Zahlen; gemessen liegt er unter 4 KiB.
 * 64 KiB ist Luft fuer Jahre -- und die Grenze, ab der ein Konto anfinge, ein
 * Dateispeicher zu sein.
 */
const MAX_BODY_BYTES = 64 * 1024;

interface ProgressRow {
  blob: string;
  updated_at: number;
}

/**
 * Das Kennzeichen eines gespeicherten Standes: seine Pruefsumme.
 *
 * Abgeleitet statt gespeichert -- so braucht es keine Spalte und keine
 * Migration. `updated_at` allein taugt nicht dafuer: es sagt, wann zuletzt
 * *gelernt* wurde, und zwei verschiedene Staende koennen dieselbe Zeit tragen.
 */
function revisionOf(row: ProgressRow): Promise<string> {
  return sha256(`${row.updated_at}:${row.blob}`);
}

function readRow(env: Env, userId: string): Promise<ProgressRow | null> {
  return env.DB.prepare('SELECT blob, updated_at FROM progress WHERE user_id = ?')
    .bind(userId)
    .first<ProgressRow>();
}

/**
 * Ersetzt den Stand nur, wenn noch der gespeichert ist, den `base` nennt.
 *
 * Der alte Stand steht in der WHERE-Klausel, nicht nur im Vergleich davor:
 * schreiben zwei Geraete im selben Moment, aendert genau eines eine Zeile.
 */
async function replaceIfCurrent(
  env: Env,
  userId: string,
  base: string | null,
  next: ProgressRow,
): Promise<boolean> {
  if (base === null) {
    const inserted = await env.DB.prepare(
      `INSERT INTO progress (user_id, blob, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO NOTHING`,
    )
      .bind(userId, next.blob, next.updated_at)
      .run();
    return inserted.meta.changes > 0;
  }

  const stored = await readRow(env, userId);
  if (stored === null || (await revisionOf(stored)) !== base) return false;

  const updated = await env.DB.prepare(
    `UPDATE progress SET blob = ?, updated_at = ?
     WHERE user_id = ? AND blob = ? AND updated_at = ?`,
  )
    .bind(next.blob, next.updated_at, userId, stored.blob, stored.updated_at)
    .run();
  return updated.meta.changes > 0;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const userId = await readUserId(request, env, Date.now());
  if (userId === null) return fail(401, 'no session');

  const row = await readRow(env, userId);

  /*
   * Ein Konto ohne Stand ist der Normalfall direkt nach dem Anlegen. Es
   * antwortet mit `null` und `updatedAt: 0` statt mit 404: "es gibt dich, du
   * hast nur noch nichts gespeichert" ist eine andere Aussage als "gibt's
   * nicht", und der Merge kennt 0 schon als "aelter als alles" (sync.ts).
   */
  if (row === null) return json({ blob: null, updatedAt: 0, revision: null });

  // Der Blob geht als geparstes JSON hinaus, nicht als String im String. Was
  // hier nicht parsen wuerde, koennte nur der eigene PUT geschrieben haben --
  // dann ist `null` die ehrliche Antwort, kein 500.
  let blob: unknown = null;
  try {
    blob = JSON.parse(row.blob);
  } catch {
    blob = null;
  }

  return json({ blob, updatedAt: row.updated_at, revision: await revisionOf(row) });
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const now = Date.now();
  const userId = await readUserId(request, env, now);
  if (userId === null) return fail(401, 'no session');

  const body = await readJson(request, MAX_BODY_BYTES);
  if (typeof body !== 'object' || body === null) return fail(400, 'malformed body');

  const { blob, updatedAt, base } = body as { blob?: unknown; updatedAt?: unknown; base?: unknown };
  // Ein Lernstand ist ein Objekt mit Feldern; eine Liste ist keiner.
  if (typeof blob !== 'object' || blob === null || Array.isArray(blob)) {
    return fail(400, 'missing blob');
  }
  if (base !== null && typeof base !== 'string') return fail(428, 'missing base');

  /*
   * `updatedAt` kommt vom Client, weil der Merge auf der Uhr des Geraets
   * vergleicht (Vorgabe). Eine kaputte oder in der Zukunft stehende Uhr wuerde
   * den Stand aber dauerhaft festnageln -- jeder andere Stand waere fuer immer
   * "aelter". Deshalb: unplausible Werte werden durch die Serverzeit ersetzt,
   * nicht abgewiesen. 60 Sekunden Toleranz decken normalen Uhrenversatz ab.
   */
  const claimed = typeof updatedAt === 'number' && Number.isFinite(updatedAt) ? updatedAt : 0;
  const stamp = claimed > 0 && claimed <= now + 60_000 ? Math.floor(claimed) : now;

  const next: ProgressRow = { blob: JSON.stringify(blob), updated_at: stamp };
  if (!(await replaceIfCurrent(env, userId, base, next))) return fail(409, 'stale base');

  // Der gespeicherte Zeitstempel geht zurueck: der Client merkt sich *den*,
  // nicht seinen eigenen -- sonst waeren die beiden Uhren auseinander, sobald
  // die Korrektur oben gegriffen hat.
  return json({ updatedAt: stamp, revision: await revisionOf(next) });
};
