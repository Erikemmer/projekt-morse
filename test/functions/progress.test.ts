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

/** Schickt `updatedAt` als rohen JSON-Text, damit auch `1e999` ankommt. */
async function storedStampFor(updatedAtJson: string): Promise<number> {
  const response = await put({ cookie, rawBody: `{"blob":{},"updatedAt":${updatedAtJson}}` });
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
    expect(await response.json()).toEqual({ blob: null, updatedAt: 0 });
  });

  it('answers null instead of failing when the stored blob does not parse', async () => {
    test.db.exec(`INSERT INTO progress (user_id, blob, updated_at) VALUES ('user-a', '{broken', 5)`);
    expect(await (await get(cookie)).json()).toEqual({ blob: null, updatedAt: 5 });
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
    const stored = await put({ cookie, body: { blob, updatedAt: NOW - 1000 } });
    expect(stored.status).toBe(200);
    expect(await stored.json()).toEqual({ updatedAt: NOW - 1000 });
    expect(await (await get(cookie)).json()).toEqual({ blob, updatedAt: NOW - 1000 });

    await put({ cookie, body: { blob: { streak: 3 }, updatedAt: NOW - 500 } });
    expect(await (await get(cookie)).json()).toEqual({ blob: { streak: 3 }, updatedAt: NOW - 500 });
    expect(test.db.rows('progress')).toHaveLength(1);
  });

  it('keeps the accounts apart', async () => {
    const cookieB = await signedInUser(test, 'user-b', NOW);
    await put({ cookie, body: { blob: { owner: 'a' }, updatedAt: NOW - 2 } });

    expect(await (await get(cookieB)).json()).toEqual({ blob: null, updatedAt: 0 });

    await put({ cookie: cookieB, body: { blob: { owner: 'b' }, updatedAt: NOW - 1 } });
    expect(await (await get(cookie)).json()).toEqual({ blob: { owner: 'a' }, updatedAt: NOW - 2 });
    expect(await (await get(cookieB)).json()).toEqual({ blob: { owner: 'b' }, updatedAt: NOW - 1 });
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
    const response = await put({ cookie, body: { blob: {} } });
    expect(await response.json()).toEqual({ updatedAt: NOW });
  });
});
