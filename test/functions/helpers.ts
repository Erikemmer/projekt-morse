/**
 * Was jeder Handler-Test braucht: eine Umgebung, eine Anfrage, eine Sitzung.
 */

import type { Env } from '../../functions/_lib/env';
import { promoteToUser } from '../../functions/_lib/sessions';
import { createTestDb, type TestDb } from './d1';

export const ORIGIN = 'https://morse-lab.com';

export interface TestEnv {
  readonly db: TestDb;
  readonly env: Env;
}

export function createTestEnv(): TestEnv {
  const db = createTestDb();
  return { db, env: { DB: db } as unknown as Env };
}

/** `ml_session=<wert>` aus einem Set-Cookie -- so, wie ein Browser es zurueckschickt. */
export function cookieOf(headers: Headers): string {
  return (headers.get('set-cookie') ?? '').split(';')[0];
}

interface RequestInput {
  readonly method?: string;
  readonly cookie?: string;
  /** Wird als JSON gesendet; `rawBody` fuer absichtlich kaputte Ruempfe. */
  readonly body?: unknown;
  readonly rawBody?: string;
}

export function apiRequest(path: string, input: RequestInput = {}): Request {
  const headers = new Headers();
  if (input.cookie !== undefined) headers.set('cookie', input.cookie);

  const body = input.rawBody ?? (input.body === undefined ? undefined : JSON.stringify(input.body));
  return new Request(`${ORIGIN}${path}`, { method: input.method ?? 'POST', headers, body });
}

/** So rufen Pages die Handler auf -- hier nur mit den zwei Feldern, die sie lesen. */
export function context(request: Request, env: Env) {
  return { request, env } as never;
}

/** Legt ein Konto mit angemeldeter Sitzung an und gibt deren Cookie zurueck. */
export async function signedInUser(test: TestEnv, userId: string, now: number): Promise<string> {
  await test.env.DB.prepare('INSERT INTO users (id, created_at) VALUES (?, ?)').bind(userId, now).run();
  return cookieOf(await promoteToUser(test.env, 'no-flow', userId, now));
}
