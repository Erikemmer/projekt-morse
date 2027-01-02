import { verifyAuthenticationResponse } from '@simplewebauthn/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { onRequestPost } from '../../functions/api/auth/login/verify';
import { readUserId, startFlow } from '../../functions/_lib/sessions';
import { ORIGIN, apiRequest, context, cookieOf, createTestEnv, type TestEnv } from './helpers';

// Die Kryptografie gehoert der Bibliothek; geprueft wird hier, was der Handler
// um sie herum tut.
vi.mock('@simplewebauthn/server', () => ({ verifyAuthenticationResponse: vi.fn() }));
const verify = vi.mocked(verifyAuthenticationResponse);

function verifiedWithCounter(newCounter: number) {
  return { verified: true, authenticationInfo: { newCounter } } as never;
}

let test: TestEnv;
let flowCookie: string;
beforeEach(async () => {
  verify.mockReset();
  verify.mockResolvedValue(verifiedWithCounter(8));
  test = createTestEnv();
  test.db.exec(
    `INSERT INTO users (id, created_at) VALUES ('user-1', 1);
     INSERT INTO credentials (credential_id, user_id, public_key, counter, transports, created_at)
       VALUES ('cred-1', 'user-1', 'AQID', 7, 'internal,hybrid', 1);`,
  );
  flowCookie = cookieOf(await startFlow(test.env, 'login', 'challenge-1', null, Date.now()));
});

function post(input: { cookie?: string; body?: unknown; rawBody?: string }): Promise<Response> {
  const request = apiRequest('/api/auth/login/verify', input);
  return onRequestPost(context(request, test.env));
}

async function snapshot(response: Response) {
  return { status: response.status, headers: [...response.headers], body: await response.text() };
}

describe('POST /api/auth/login/verify', () => {
  it('signs in: session cookie set, flow consumed, counter stored', async () => {
    const response = await post({ cookie: flowCookie, body: { id: 'cred-1' } });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });

    const sessionCookie = cookieOf(response.headers);
    expect(sessionCookie).not.toBe(flowCookie);
    expect(response.headers.get('set-cookie')).toContain('Max-Age=7776000');
    expect(await readUserId(apiRequest('/api/x', { cookie: sessionCookie }), test.env, Date.now())).toBe('user-1');

    const sessions = test.db.rows('sessions');
    expect(sessions).toHaveLength(1);
    expect(sessions[0]).toMatchObject({ user_id: 'user-1', challenge: null });
    expect(test.db.rows('credentials')[0].counter).toBe(8);
  });

  it('hands the stored credential and the issued challenge to the verifier', async () => {
    await post({ cookie: flowCookie, body: { id: 'cred-1' } });

    const options = verify.mock.calls[0][0];
    expect(options.expectedChallenge).toBe('challenge-1');
    expect(options.expectedOrigin).toBe(ORIGIN);
    expect(options.expectedRPID).toBe('morse-lab.com');
    expect(options.credential.id).toBe('cred-1');
    expect([...options.credential.publicKey]).toEqual([1, 2, 3]);
    expect(options.credential.counter).toBe(7);
    expect(options.credential.transports).toEqual(['internal', 'hybrid']);
  });

  it('cannot be replayed: the flow is gone after success', async () => {
    await post({ cookie: flowCookie, body: { id: 'cred-1' } });
    const replay = await post({ cookie: flowCookie, body: { id: 'cred-1' } });

    expect(replay.status).toBe(400);
    expect(await replay.json()).toEqual({ error: 'no pending login' });
    expect(verify).toHaveBeenCalledTimes(1);
  });

  it('answers identically for an unknown passkey and a failed signature', async () => {
    const unknown = await snapshot(await post({ cookie: flowCookie, body: { id: 'cred-unknown' } }));

    verify.mockRejectedValueOnce(new Error('signature mismatch'));
    const thrown = await snapshot(await post({ cookie: flowCookie, body: { id: 'cred-1' } }));

    verify.mockResolvedValueOnce({ verified: false } as never);
    const unverified = await snapshot(await post({ cookie: flowCookie, body: { id: 'cred-1' } }));

    expect(unknown).toEqual({
      status: 400,
      headers: expect.any(Array),
      body: JSON.stringify({ error: 'login not verified' }),
    });
    expect(unknown.headers.some(([name]) => name === 'set-cookie')).toBe(false);
    expect(thrown).toEqual(unknown);
    expect(unverified).toEqual(unknown);
  });

  it('changes nothing when the signature fails', async () => {
    verify.mockRejectedValueOnce(new Error('signature mismatch'));
    await post({ cookie: flowCookie, body: { id: 'cred-1' } });

    expect(test.db.rows('credentials')[0].counter).toBe(7);
    expect(test.db.rows('sessions').every((row) => row.user_id === null)).toBe(true);
  });

  it('answers 400 without a pending login', async () => {
    const response = await post({ body: { id: 'cred-1' } });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'no pending login' });
  });

  it('does not accept a registration flow', async () => {
    const cookie = cookieOf(await startFlow(test.env, 'register', 'challenge-2', 'user-2', Date.now()));
    const response = await post({ cookie, body: { id: 'cred-1' } });
    expect(await response.json()).toEqual({ error: 'no pending login' });
  });

  it('answers 400 for an unexpected host', async () => {
    const request = new Request('https://evil.example/api/auth/login/verify', { method: 'POST', body: '{}' });
    const response = await onRequestPost(context(request, test.env));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'unexpected host' });
  });

  // W17
  it.each([
    ['null', 'null'],
    ['a number', '5'],
    ['a string', '"cred-1"'],
    ['an array', '[]'],
    ['an object without id', '{}'],
    ['a non-string id', '{"id":5}'],
    ['broken JSON', '{"id":'],
  ])('answers 400 "malformed body" for %s, with a pending login', async (_label, rawBody) => {
    const response = await post({ cookie: flowCookie, rawBody });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'malformed body' });
    expect(verify).not.toHaveBeenCalled();
  });
});
