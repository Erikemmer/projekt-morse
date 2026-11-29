import { verifyRegistrationResponse } from '@simplewebauthn/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { onRequestPost } from '../../functions/api/auth/register/verify';
import { readUserId, startFlow } from '../../functions/_lib/sessions';
import { ORIGIN, apiRequest, context, cookieOf, createTestEnv, type TestEnv } from './helpers';

// Die Kryptografie gehoert der Bibliothek; geprueft wird hier, was der Handler
// um sie herum tut.
vi.mock('@simplewebauthn/server', () => ({ verifyRegistrationResponse: vi.fn() }));
const verify = vi.mocked(verifyRegistrationResponse);

function verifiedWith(credentialId: string) {
  const credential = {
    id: credentialId,
    publicKey: Uint8Array.from([1, 2, 3]),
    counter: 4,
    transports: ['internal', 'hybrid'],
  };
  return { verified: true, registrationInfo: { credential } } as never;
}

let test: TestEnv;
let flowCookie: string;
beforeEach(async () => {
  verify.mockReset();
  verify.mockResolvedValue(verifiedWith('cred-1'));
  test = createTestEnv();
  flowCookie = cookieOf(await startFlow(test.env, 'register', 'challenge-1', 'user-1', Date.now()));
});

function post(cookie?: string, rawBody = '{"id":"cred-1"}'): Promise<Response> {
  const request = apiRequest('/api/auth/register/verify', { cookie, rawBody });
  return onRequestPost(context(request, test.env));
}

function counts() {
  return {
    users: test.db.rows('users').length,
    credentials: test.db.rows('credentials').length,
    logins: test.db.rows('sessions').filter((row) => row.user_id !== null).length,
    flows: test.db.rows('sessions').filter((row) => row.user_id === null).length,
  };
}

describe('POST /api/auth/register/verify', () => {
  it('creates the account with its passkey and signs in', async () => {
    const response = await post(flowCookie);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(test.db.rows('users')).toMatchObject([{ id: 'user-1' }]);
    expect(test.db.rows('credentials')).toMatchObject([
      { credential_id: 'cred-1', user_id: 'user-1', public_key: 'AQID', counter: 4, transports: 'internal,hybrid' },
    ]);

    const sessionCookie = cookieOf(response.headers);
    expect(sessionCookie).not.toBe(flowCookie);
    expect(response.headers.get('set-cookie')).toContain('Max-Age=7776000');
    expect(await readUserId(apiRequest('/api/x', { cookie: sessionCookie }), test.env, Date.now())).toBe('user-1');
    expect(counts()).toEqual({ users: 1, credentials: 1, logins: 1, flows: 0 });
  });

  it('hands the issued challenge and the expected origin to the verifier', async () => {
    await post(flowCookie);

    const options = verify.mock.calls[0][0];
    expect(options.response).toEqual({ id: 'cred-1' });
    expect(options.expectedChallenge).toBe('challenge-1');
    expect(options.expectedOrigin).toBe(ORIGIN);
    expect(options.expectedRPID).toBe('morse-lab.com');
  });

  it('cannot be replayed: the flow is gone after success', async () => {
    await post(flowCookie);
    const replay = await post(flowCookie);

    expect(replay.status).toBe(400);
    expect(await replay.json()).toEqual({ error: 'no pending registration' });
    expect(counts()).toEqual({ users: 1, credentials: 1, logins: 1, flows: 0 });
  });

  it('answers identically for a thrown and an unverified check, and creates nothing', async () => {
    verify.mockRejectedValueOnce(new Error('bad attestation'));
    const thrown = await post(flowCookie);
    verify.mockResolvedValueOnce({ verified: false } as never);
    const unverified = await post(flowCookie);

    for (const response of [thrown, unverified]) {
      expect(response.status).toBe(400);
      expect(response.headers.get('set-cookie')).toBeNull();
      expect(await response.json()).toEqual({ error: 'registration not verified' });
    }
    expect(counts()).toEqual({ users: 0, credentials: 0, logins: 0, flows: 1 });
  });

  it('answers 400 without a pending registration, or with a login flow', async () => {
    const loginCookie = cookieOf(await startFlow(test.env, 'login', 'challenge-2', null, Date.now()));

    for (const response of [await post(), await post(loginCookie)]) {
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: 'no pending registration' });
    }
    expect(verify).not.toHaveBeenCalled();
  });

  it('answers 400 for broken JSON and for an unexpected host', async () => {
    const malformed = await post(flowCookie, '{"id":');
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ error: 'malformed body' });

    const request = new Request('https://evil.example/api/auth/register/verify', { method: 'POST', body: '{}' });
    const foreign = await onRequestPost(context(request, test.env));
    expect(await foreign.json()).toEqual({ error: 'unexpected host' });
  });

  // W18
  it('creates no account when the session cannot be created', async () => {
    test.db.exec(
      `CREATE TRIGGER session_store_down BEFORE INSERT ON sessions WHEN NEW.user_id IS NOT NULL
       BEGIN SELECT RAISE(ABORT, 'session store down'); END`,
    );

    await expect(post(flowCookie)).rejects.toThrow('session store down');

    // Der Flow lebt noch: derselbe Versuch kann wiederholt werden, statt ein
    // Konto zu hinterlassen, in das niemand hineinkommt.
    expect(counts()).toEqual({ users: 0, credentials: 0, logins: 0, flows: 1 });
  });

  // W18
  it('answers 409 when the same registration arrives twice, and keeps one account', async () => {
    // Die zweite Anfrage ueberholt die erste, waehrend diese noch prueft:
    // beide haben den Flow gelesen, bevor eine von beiden schreibt.
    let overtaking: Response | undefined;
    verify.mockImplementationOnce(async () => {
      overtaking = await post(flowCookie);
      return verifiedWith('cred-1');
    });

    const overtaken = await post(flowCookie);

    expect(overtaking?.status).toBe(200);
    expect(overtaken.status).toBe(409);
    expect(await overtaken.json()).toEqual({ error: 'registration already completed' });
    expect(overtaken.headers.get('set-cookie')).toBeNull();
    expect(counts()).toEqual({ users: 1, credentials: 1, logins: 1, flows: 0 });
  });

  // W18
  it('answers 409 when the passkey already belongs to an account', async () => {
    test.db.exec(
      `INSERT INTO users (id, created_at) VALUES ('user-0', 1);
       INSERT INTO credentials (credential_id, user_id, public_key, created_at) VALUES ('cred-1', 'user-0', 'AQID', 1);`,
    );

    const response = await post(flowCookie);

    expect(response.status).toBe(409);
    expect(test.db.rows('users')).toMatchObject([{ id: 'user-0' }]);
    expect(counts()).toEqual({ users: 1, credentials: 1, logins: 0, flows: 1 });
  });
});
