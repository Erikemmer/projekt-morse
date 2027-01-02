import { beforeEach, describe, expect, it } from 'vitest';

import { onRequestDelete } from '../../functions/api/account';
import { onRequestPost as logout } from '../../functions/api/auth/logout';
import { readUserId } from '../../functions/_lib/sessions';
import { apiRequest, context, createTestEnv, signedInUser, type TestEnv } from './helpers';

const TABLES = ['users', 'credentials', 'sessions', 'progress'] as const;

let test: TestEnv;
beforeEach(() => {
  test = createTestEnv();
});

/** Ein Konto mit je einer Zeile in allen vier Tabellen. */
async function fullAccount(userId: string): Promise<string> {
  const cookie = await signedInUser(test, userId, Date.now());
  test.db.exec(
    `INSERT INTO credentials (credential_id, user_id, public_key, created_at)
       VALUES ('cred-${userId}', '${userId}', 'AQID', 1);
     INSERT INTO progress (user_id, blob, updated_at) VALUES ('${userId}', '{}', 1);`,
  );
  return cookie;
}

function rowsOf(userId: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const table of TABLES) {
    const key = table === 'users' ? 'id' : 'user_id';
    counts[table] = test.db.rows(table).filter((row) => row[key] === userId).length;
  }
  return counts;
}

describe('DELETE /api/account', () => {
  it('answers 401 without a session and deletes nothing', async () => {
    await fullAccount('user-a');
    const request = apiRequest('/api/account', { method: 'DELETE' });

    const response = await onRequestDelete(context(request, test.env));

    expect(response.status).toBe(401);
    expect(rowsOf('user-a')).toEqual({ users: 1, credentials: 1, sessions: 1, progress: 1 });
  });

  it('removes the account from all four tables, on every device', async () => {
    const cookie = await fullAccount('user-a');
    // Eine zweite Sitzung desselben Kontos, wie von einem zweiten Geraet.
    test.db.exec(
      `INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES ('other-device', 'user-a', 1, 9e15)`,
    );
    const request = apiRequest('/api/account', { method: 'DELETE', cookie });

    const response = await onRequestDelete(context(request, test.env));

    expect(response.status).toBe(204);
    expect(rowsOf('user-a')).toEqual({ users: 0, credentials: 0, sessions: 0, progress: 0 });
    expect(response.headers.get('set-cookie')).toBe(
      'ml_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0',
    );
  });

  it('leaves another account untouched', async () => {
    const cookieA = await fullAccount('user-a');
    const cookieB = await fullAccount('user-b');

    await onRequestDelete(context(apiRequest('/api/account', { method: 'DELETE', cookie: cookieA }), test.env));

    expect(rowsOf('user-b')).toEqual({ users: 1, credentials: 1, sessions: 1, progress: 1 });
    expect(await readUserId(apiRequest('/api/x', { cookie: cookieB }), test.env, Date.now())).toBe('user-b');
  });
});

describe('POST /api/auth/logout', () => {
  it('ends this session only, and keeps the account', async () => {
    const cookie = await fullAccount('user-a');
    const cookieB = await fullAccount('user-b');

    const response = await logout(context(apiRequest('/api/auth/logout', { cookie }), test.env));

    expect(response.status).toBe(204);
    expect(response.headers.get('set-cookie')).toContain('ml_session=;');
    expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
    expect(rowsOf('user-a')).toEqual({ users: 1, credentials: 1, sessions: 0, progress: 1 });
    expect(rowsOf('user-b').sessions).toBe(1);
    expect(await readUserId(apiRequest('/api/x', { cookie: cookieB }), test.env, Date.now())).toBe('user-b');
  });

  it('answers 204 even without a session', async () => {
    const response = await logout(context(apiRequest('/api/auth/logout'), test.env));
    expect(response.status).toBe(204);
    expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
  });
});
