import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { onRequestGet, onRequestPut } from '../../functions/api/progress';
import { apiRequest, context, createTestEnv, signedInUser, type TestEnv } from './helpers';

const NOW = 1_800_000_000_000;

let test: TestEnv;
let cookie: string;
beforeEach(async () => {
  vi.spyOn(Date, 'now').mockReturnValue(NOW);
  test = createTestEnv();
  cookie = await signedInUser(test, 'user-a', NOW);
});
afterEach(() => {
  vi.restoreAllMocks();
});

function get(sessionCookie?: string): Promise<Response> {
  const request = apiRequest('/api/progress', { method: 'GET', cookie: sessionCookie });
  return onRequestGet(context(request, test.env));
}

function put(input: { cookie?: string; body?: unknown; rawBody?: string }): Promise<Response> {
  const request = apiRequest('/api/progress', { method: 'PUT', ...input });
  return onRequestPut(context(request, test.env));
}

/** Die Revision, die das Konto gerade ausgibt. */
async function currentRevision(sessionCookie = cookie): Promise<string | null> {
  const body = (await (await get(sessionCookie)).json()) as { revision: string | null };
  return body.revision;
}

/** Schickt `updatedAt` als rohen JSON-Text, damit auch `1e999` ankommt. */
async function storedStampFor(updatedAtJson: string): Promise<number> {
  const base = JSON.stringify(await currentRevision());
  const response = await put({
    cookie,
    rawBody: `{"blob":{},"base":${base},"updatedAt":${updatedAtJson}}`,
  });
  expect(response.status).toBe(200);
  const { updatedAt } = (await response.json()) as { updatedAt: number };
  expect(test.db.rows('progress')[0].updated_at).toBe(updatedAt);
  return updatedAt;
}

describe('GET /api/progress', () => {
  it('answers 401 without a session', async () => {
    const response = await get();
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'no session' });
  });

  it('answers with an empty state for an account that has stored nothing', async () => {
    const response = await get(cookie);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ blob: null, updatedAt: 0, revision: null });
  });

  it('answers null instead of failing when the stored blob does not parse', async () => {
    test.db.exec(`INSERT INTO progress (user_id, blob, updated_at) VALUES ('user-a', '{broken', 5)`);
    expect(await (await get(cookie)).json()).toEqual({
      blob: null,
      updatedAt: 5,
      revision: expect.any(String),
    });
  });
});

describe('PUT /api/progress', () => {
  it('answers 401 without a session and stores nothing', async () => {
    const response = await put({ body: { blob: { a: 1 }, updatedAt: NOW } });
    expect(response.status).toBe(401);
    expect(test.db.rows('progress')).toHaveLength(0);
  });

  it.each([
    ['broken JSON', '{"blob":'],
    ['an empty body', ''],
    ['a string', '"hello"'],
    ['a number', '5'],
    ['null', 'null'],
  ])('answers 400 "malformed body" for %s', async (_label, rawBody) => {
    const response = await put({ cookie, rawBody });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'malformed body' });
  });

  it.each([
    ['an array as body', '[{"blob":{}}]'],
    ['no blob', '{"updatedAt":1}'],
    ['a null blob', '{"blob":null}'],
    ['a string blob', '{"blob":"x"}'],
    ['an array blob', '{"blob":[1,2,3]}'],
  ])('answers 400 "missing blob" for %s', async (_label, rawBody) => {
    const response = await put({ cookie, rawBody });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'missing blob' });
    expect(test.db.rows('progress')).toHaveLength(0);
  });

  it('answers 400 for a body above 64 KiB', async () => {
    const response = await put({ cookie, body: { blob: { pad: 'x'.repeat(64 * 1024) } } });
    expect(response.status).toBe(400);
  });

  it('returns on GET what was PUT, and the later PUT wins', async () => {
    const blob = { characters: { e: { seen: 3 } }, streak: 2 };
    const stored = await put({ cookie, body: { blob, updatedAt: NOW - 1000, base: null } });
    expect(stored.status).toBe(200);
    const { updatedAt, revision } = (await stored.json()) as { updatedAt: number; revision: string };
    expect(updatedAt).toBe(NOW - 1000);
    expect(await (await get(cookie)).json()).toEqual({ blob, updatedAt: NOW - 1000, revision });

    const second = await put({
      cookie,
      body: { blob: { streak: 3 }, updatedAt: NOW - 500, base: revision },
    });
    expect(second.status).toBe(200);
    expect(await (await get(cookie)).json()).toMatchObject({
      blob: { streak: 3 },
      updatedAt: NOW - 500,
    });
    expect(test.db.rows('progress')).toHaveLength(1);
  });

  it('keeps the accounts apart', async () => {
    const cookieB = await signedInUser(test, 'user-b', NOW);
    await put({ cookie, body: { blob: { owner: 'a' }, updatedAt: NOW - 2, base: null } });

    expect(await (await get(cookieB)).json()).toEqual({ blob: null, updatedAt: 0, revision: null });

    await put({ cookie: cookieB, body: { blob: { owner: 'b' }, updatedAt: NOW - 1, base: null } });
    expect(await (await get(cookie)).json()).toMatchObject({ blob: { owner: 'a' }, updatedAt: NOW - 2 });
    expect(await (await get(cookieB)).json()).toMatchObject({ blob: { owner: 'b' }, updatedAt: NOW - 1 });
  });
});

/*
 * Befund W5: der letzte Schreiber gewann, auch mit einem Wochen alten Stand.
 */
describe('PUT /api/progress -- only on top of the state the client has seen', () => {
  it('refuses a second device that has not seen the first one, and keeps the stored state', async () => {
    await put({ cookie, body: { blob: { from: 'phone' }, updatedAt: NOW - 1000, base: null } });
    const seen = await currentRevision();
    await put({ cookie, body: { blob: { from: 'phone', n: 2 }, updatedAt: NOW - 500, base: seen } });

    const stale = await put({ cookie, body: { blob: { from: 'laptop' }, updatedAt: NOW, base: seen } });

    expect(stale.status).toBe(409);
    expect(await (await get(cookie)).json()).toMatchObject({ blob: { from: 'phone', n: 2 } });
  });

  it('refuses "the account is empty" once something is stored', async () => {
    await put({ cookie, body: { blob: { n: 1 }, updatedAt: NOW, base: null } });
    expect((await put({ cookie, body: { blob: { n: 2 }, updatedAt: NOW, base: null } })).status).toBe(409);
    expect(await (await get(cookie)).json()).toMatchObject({ blob: { n: 1 } });
  });

  it('refuses a revision when nothing is stored', async () => {
    expect((await put({ cookie, body: { blob: {}, updatedAt: NOW, base: 'gone' } })).status).toBe(409);
    expect(test.db.rows('progress')).toHaveLength(0);
  });

  it('lets exactly one of two simultaneous writers through', async () => {
    await put({ cookie, body: { blob: { n: 1 }, updatedAt: NOW, base: null } });
    const base = await currentRevision();

    const both = await Promise.all([
      put({ cookie, body: { blob: { from: 'a' }, updatedAt: NOW, base } }),
      put({ cookie, body: { blob: { from: 'b' }, updatedAt: NOW, base } }),
    ]);

    expect(both.map((response) => response.status).sort()).toEqual([200, 409]);
  });

  // Eine App von vor dieser Regel nennt keine Grundlage. Ihr Stand bleibt auf
  // dem Geraet; ueberschreiben darf sie nichts.
  it.each([
    ['missing', {}],
    ['a number', { base: 5 }],
  ])('answers 428 when the base is %s', async (_label, extra) => {
    const response = await put({ cookie, body: { blob: {}, updatedAt: NOW, ...extra } });
    expect(response.status).toBe(428);
    expect(test.db.rows('progress')).toHaveLength(0);
  });
});

describe('PUT /api/progress -- the timestamp rule', () => {
  it('keeps a plausible client timestamp', async () => {
    expect(await storedStampFor(String(NOW - 86_400_000))).toBe(NOW - 86_400_000);
    expect(await storedStampFor('1')).toBe(1);
  });

  it('accepts up to 60 seconds of clock skew', async () => {
    expect(await storedStampFor(String(NOW + 60_000))).toBe(NOW + 60_000);
  });

  it('replaces a timestamp further in the future by server time', async () => {
    expect(await storedStampFor(String(NOW + 61_000))).toBe(NOW);
    expect(await storedStampFor(String(NOW + 60_001))).toBe(NOW);
  });

  it('floors a fractional timestamp', async () => {
    expect(await storedStampFor(`${NOW - 10}.9`)).toBe(NOW - 10);
  });

  // NaN selbst kann in JSON nicht stehen; `null` ist, was JSON.stringify(NaN)
  // schickt, und `1e999` wird beim Parsen zu Infinity.
  it.each(['0', '-5', 'null', '1e999', '-1e999', '"1800000000000"', 'true'])(
    'replaces the implausible value %s by server time',
    async (updatedAtJson) => {
      expect(await storedStampFor(updatedAtJson)).toBe(NOW);
    },
  );

  it('uses server time when the timestamp is missing', async () => {
    const response = await put({ cookie, body: { blob: {}, base: null } });
    expect(await response.json()).toMatchObject({ updatedAt: NOW });
  });
});
