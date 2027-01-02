import { beforeEach, describe, expect, it } from 'vitest';

import {
  base64url,
  endSession,
  fromBase64url,
  promoteToUser,
  readFlow,
  readUserId,
  startFlow,
} from '../../functions/_lib/sessions';
import { apiRequest, cookieOf, createTestEnv, signedInUser, type TestEnv } from './helpers';

const NOW = 1_800_000_000_000;
const FLOW_TTL_MS = 5 * 60 * 1000;
const SESSION_TTL_MS = 90 * 24 * 60 * 60 * 1000;

let test: TestEnv;
beforeEach(() => {
  test = createTestEnv();
});

function withCookie(cookie: string): Request {
  return apiRequest('/api/x', { cookie });
}

describe('base64url', () => {
  it.each([
    [[], ''],
    [[0xfb], '-w'],
    [[0xfb, 0xff], '-_8'],
    [[0xfb, 0xff, 0xfe], '-__-'],
    [[1, 2, 3, 4], 'AQIDBA'],
  ])('encodes %j without padding and URL-safe', (bytes, text) => {
    expect(base64url(Uint8Array.from(bytes))).toBe(text);
    expect([...fromBase64url(text)]).toEqual(bytes);
  });

  it('round-trips every length up to 64 bytes', () => {
    for (let length = 0; length <= 64; length++) {
      const bytes = Uint8Array.from({ length }, (_, index) => (index * 37 + 251) % 256);
      expect([...fromBase64url(base64url(bytes))]).toEqual([...bytes]);
    }
  });
});

describe('startFlow', () => {
  it('sets a short-lived, script-proof cookie', async () => {
    const headers = await startFlow(test.env, 'login', 'challenge-1', null, NOW);
    const attributes = (headers.get('set-cookie') ?? '').split('; ');

    expect(attributes[0]).toMatch(/^ml_session=[A-Za-z0-9_-]{43}$/);
    expect(attributes.slice(1)).toEqual(['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/', 'Max-Age=300']);
  });

  it('stores a hash of the token, never the token', async () => {
    const headers = await startFlow(test.env, 'register', 'challenge-1', 'user-1', NOW);
    const token = cookieOf(headers).split('=')[1];

    const rows = test.db.rows('sessions');
    expect(rows).toHaveLength(1);
    expect(rows[0].id).not.toBe(token);
    expect(JSON.stringify(rows[0])).not.toContain(token);
    expect(rows[0]).toMatchObject({
      user_id: null,
      challenge: 'challenge-1',
      challenge_kind: 'register',
      new_user_id: 'user-1',
      created_at: NOW,
      expires_at: NOW + FLOW_TTL_MS,
    });
  });

  // S1
  it('clears expired flows and sessions, and leaves live ones alone', async () => {
    const expiredFlow = cookieOf(await startFlow(test.env, 'login', 'old', null, NOW));
    const liveSession = await signedInUser(test, 'user-live', NOW);
    await signedInUser(test, 'user-expired', NOW - SESSION_TTL_MS);
    expect(test.db.rows('sessions')).toHaveLength(3);

    const later = NOW + FLOW_TTL_MS;
    const freshFlow = cookieOf(await startFlow(test.env, 'login', 'new', null, later));

    const remaining = test.db.rows('sessions');
    expect(remaining.map((row) => row.user_id).sort()).toEqual([null, 'user-live']);
    expect(remaining.every((row) => (row.expires_at as number) > later)).toBe(true);
    expect(await readUserId(withCookie(liveSession), test.env, later)).toBe('user-live');
    expect(await readFlow(withCookie(freshFlow), test.env, 'login', later)).not.toBeNull();
    expect(await readFlow(withCookie(expiredFlow), test.env, 'login', NOW)).toBeNull();
  });
});

describe('readFlow', () => {
  it('returns the pending flow of the right kind', async () => {
    const cookie = cookieOf(await startFlow(test.env, 'register', 'challenge-1', 'user-1', NOW));
    const flow = await readFlow(withCookie(cookie), test.env, 'register', NOW + FLOW_TTL_MS - 1);
    expect(flow).toMatchObject({ challenge: 'challenge-1', new_user_id: 'user-1', user_id: null });
  });

  it('returns null without a cookie or with an unknown one', async () => {
    expect(await readFlow(apiRequest('/api/x'), test.env, 'login', NOW)).toBeNull();
    expect(await readFlow(withCookie('ml_session=unknown'), test.env, 'login', NOW)).toBeNull();
    expect(await readFlow(withCookie('ml_session='), test.env, 'login', NOW)).toBeNull();
  });

  it('finds the cookie among others', async () => {
    const cookie = cookieOf(await startFlow(test.env, 'login', 'challenge-1', null, NOW));
    const request = withCookie(`other=1; ${cookie}; last=2`);
    expect(await readFlow(request, test.env, 'login', NOW)).not.toBeNull();
  });

  it('treats an expired flow as absent and removes its row', async () => {
    const cookie = cookieOf(await startFlow(test.env, 'login', 'challenge-1', null, NOW));
    expect(await readFlow(withCookie(cookie), test.env, 'login', NOW + FLOW_TTL_MS)).toBeNull();
    expect(test.db.rows('sessions')).toHaveLength(0);
  });

  it('returns null for the wrong kind and keeps the row', async () => {
    const cookie = cookieOf(await startFlow(test.env, 'login', 'challenge-1', null, NOW));
    expect(await readFlow(withCookie(cookie), test.env, 'register', NOW)).toBeNull();
    expect(test.db.rows('sessions')).toHaveLength(1);
  });

  it('does not accept a signed-in session as a flow', async () => {
    const cookie = await signedInUser(test, 'user-1', NOW);
    expect(await readFlow(withCookie(cookie), test.env, 'login', NOW)).toBeNull();
    expect(await readFlow(withCookie(cookie), test.env, 'register', NOW)).toBeNull();
  });
});

describe('readUserId', () => {
  it('returns the user of a live session', async () => {
    const cookie = await signedInUser(test, 'user-1', NOW);
    expect(await readUserId(withCookie(cookie), test.env, NOW + SESSION_TTL_MS - 1)).toBe('user-1');
  });

  it('treats an expired session as absent and removes its row', async () => {
    const cookie = await signedInUser(test, 'user-1', NOW);
    expect(await readUserId(withCookie(cookie), test.env, NOW + SESSION_TTL_MS)).toBeNull();
    expect(test.db.rows('sessions')).toHaveLength(0);
  });

  it('does not accept a pending flow as a login', async () => {
    const cookie = cookieOf(await startFlow(test.env, 'register', 'challenge-1', 'user-1', NOW));
    expect(await readUserId(withCookie(cookie), test.env, NOW)).toBeNull();
  });

  it('returns null without a cookie', async () => {
    expect(await readUserId(apiRequest('/api/x'), test.env, NOW)).toBeNull();
  });
});

describe('promoteToUser', () => {
  it('replaces the flow row by a session with a new id and 90 days to live', async () => {
    test.db.exec(`INSERT INTO users (id, created_at) VALUES ('user-1', ${NOW})`);
    const flowCookie = cookieOf(await startFlow(test.env, 'login', 'challenge-1', null, NOW));
    const flowId = test.db.rows('sessions')[0].id as string;

    const headers = await promoteToUser(test.env, flowId, 'user-1', NOW);

    const rows = test.db.rows('sessions');
    expect(rows).toHaveLength(1);
    expect(rows[0].id).not.toBe(flowId);
    expect(rows[0]).toMatchObject({
      user_id: 'user-1',
      challenge: null,
      challenge_kind: null,
      new_user_id: null,
      expires_at: NOW + SESSION_TTL_MS,
    });
    expect(cookieOf(headers)).not.toBe(flowCookie);
    expect(headers.get('set-cookie')).toContain(`Max-Age=${SESSION_TTL_MS / 1000}`);
    expect(await readUserId(withCookie(cookieOf(headers)), test.env, NOW)).toBe('user-1');
    expect(await readUserId(withCookie(flowCookie), test.env, NOW)).toBeNull();
  });
});

describe('endSession', () => {
  it('removes the row and expires the cookie', async () => {
    const cookie = await signedInUser(test, 'user-1', NOW);
    const other = await signedInUser(test, 'user-2', NOW);

    const headers = await endSession(withCookie(cookie), test.env);

    expect(headers.get('set-cookie')).toBe('ml_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');
    expect(await readUserId(withCookie(cookie), test.env, NOW)).toBeNull();
    expect(await readUserId(withCookie(other), test.env, NOW)).toBe('user-2');
  });

  it('expires the cookie even without a session', async () => {
    const headers = await endSession(apiRequest('/api/x'), test.env);
    expect(headers.get('set-cookie')).toContain('Max-Age=0');
  });
});
