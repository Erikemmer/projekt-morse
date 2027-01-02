import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { emptyProgress, recordAttempt, type Progress } from '../engine/stats';
import { deleteAccount, loadAccount, probeSession, pushProgress } from './accountApi';
import { loadProgress, saveProgressNow } from './progressStorage';

/*
 * Der Konto-Pfad ohne Browser: localStorage als Map, fetch als Attrappe.
 * Geprueft wird, was der Client aus den Antworten des Servers *macht* -- der
 * Server selbst hat seine Tests unter functions/.
 */

const ACCOUNT_KEY = 'projekt-morse:account';

interface Call {
  readonly method: string;
  readonly path: string;
  readonly body: unknown;
}

type Reply = { status: number; body?: unknown } | 'network-error';

let calls: Call[];
let replies: Record<string, Reply>;

function reply(method: string, path: string, value: Reply): void {
  replies[`${method} ${path}`] = value;
}

function installBrowser(): void {
  const store = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    },
  });

  vi.stubGlobal('fetch', async (path: string, init: RequestInit = {}) => {
    const method = init.method ?? 'GET';
    calls.push({ method, path, body: init.body ? JSON.parse(String(init.body)) : undefined });

    const value = replies[`${method} ${path}`];
    if (value === undefined || value === 'network-error') throw new TypeError('offline');
    const body = value.body === undefined ? null : JSON.stringify(value.body);
    return new Response(value.status === 204 ? null : body, { status: value.status });
  });
}

function link(lastSyncedAt: number, revision?: string): void {
  window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ linked: true, lastSyncedAt, revision }));
}

/** Ein Stand, an dem man erkennt, von welchem Geraet er kommt. */
function practised(char: string, attempts: number): Progress {
  let progress = emptyProgress();
  for (let i = 0; i < attempts; i += 1) {
    progress = recordAttempt(progress, char, true, 1, '2026-11-29');
  }
  return progress;
}

function puts(): Call[] {
  return calls.filter((call) => call.method === 'PUT');
}

beforeEach(() => {
  calls = [];
  replies = {};
  installBrowser();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('pushProgress', () => {
  it('tut ohne Konto nichts und loest keinen Aufruf aus', async () => {
    await pushProgress(emptyProgress());
    expect(calls).toEqual([]);
  });

  it('schiebt den Stand hoch, wenn das Geraet schon abgeglichen ist', async () => {
    link(1_000, 'r1');
    reply('PUT', '/api/progress', { status: 200, body: { updatedAt: 5, revision: 'r2' } });

    const result = await pushProgress(practised('K', 3));

    expect(result).toBeUndefined();
    // Ein Aufruf, kein Abruf davor -- und er nennt den gesehenen Stand.
    expect(calls).toHaveLength(1);
    expect(puts()[0].body).toMatchObject({ base: 'r1' });
    expect(loadAccount().revision).toBe('r2');
    expect(loadAccount().lastSyncedAt).toBeGreaterThan(1_000);
  });

  it('meldet bei abgelaufener Sitzung ab', async () => {
    link(1_000, 'r1');
    reply('PUT', '/api/progress', { status: 401, body: { error: 'no session' } });

    await pushProgress(emptyProgress());

    expect(loadAccount().linked).toBe(false);
  });

  it('legt erst zusammen, wenn der Merker noch keine Revision kennt', async () => {
    link(1_000);
    reply('GET', '/api/progress', {
      status: 200,
      body: { blob: practised('M', 40), updatedAt: 1_000, revision: 'r1' },
    });
    reply('PUT', '/api/progress', { status: 200, body: { updatedAt: 5, revision: 'r2' } });

    const merged = await pushProgress(emptyProgress());

    expect(merged?.characters.M?.attempts).toBe(40);
    expect(puts()[0].body).toMatchObject({ base: 'r1' });
  });

  it('gibt nach drei Zusammenstoessen auf und holt den Abgleich spaeter nach', async () => {
    link(1_000, 'r1');
    reply('GET', '/api/progress', {
      status: 200,
      body: { blob: practised('M', 4), updatedAt: 1_000, revision: 'r9' },
    });
    reply('PUT', '/api/progress', { status: 409, body: { error: 'stale base' } });

    const merged = await pushProgress(practised('K', 2));

    expect(puts()).toHaveLength(4);
    expect(merged?.characters.M?.attempts).toBe(4);
    expect(loadAccount()).toEqual({ linked: true, lastSyncedAt: 0 });
  });

  /*
   * Befund K2 der Qualitaetsrunde: nach einem gescheiterten ersten Abruf galt
   * das Geraet als verbunden und schob seinen nicht zusammengelegten Stand
   * ueber den Kontostand.
   */
  describe('nach einer Anmeldung, die noch nie abgeglichen hat', () => {
    it('schiebt nichts hoch, solange der Kontostand nicht geholt werden kann', async () => {
      link(0);
      reply('GET', '/api/progress', 'network-error');
      reply('PUT', '/api/progress', { status: 200, body: { updatedAt: 5 } });

      const result = await pushProgress(practised('K', 2));

      expect(puts()).toEqual([]);
      expect(result).toBeUndefined();
      expect(loadAccount()).toEqual({ linked: true, lastSyncedAt: 0 });
    });

    it('legt erst mit dem Kontostand zusammen und schiebt dann das Ergebnis', async () => {
      const local = practised('K', 2);
      const remote = practised('M', 40);
      saveProgressNow(local);
      link(0);
      reply('GET', '/api/progress', { status: 200, body: { blob: remote, updatedAt: 1_000 } });
      reply('PUT', '/api/progress', { status: 200, body: { updatedAt: 5 } });

      const merged = await pushProgress(local);

      // Beide Geraete stecken im Ergebnis -- und genau das geht hoch.
      expect(merged?.characters.K?.attempts).toBe(2);
      expect(merged?.characters.M?.attempts).toBe(40);
      expect(puts()).toHaveLength(1);
      const pushed = puts()[0].body as { blob: Progress };
      expect(pushed.blob.characters.M?.attempts).toBe(40);
      expect(loadProgress().characters.M?.attempts).toBe(40);
      expect(loadAccount().lastSyncedAt).toBeGreaterThan(0);
    });

    it('meldet ab, wenn der Server beim Nachholen keine Sitzung kennt', async () => {
      link(0);
      reply('GET', '/api/progress', { status: 401, body: { error: 'no session' } });

      await pushProgress(emptyProgress());

      expect(puts()).toEqual([]);
      expect(loadAccount().linked).toBe(false);
    });
  });
});

describe('probeSession', () => {
  it('meldet eine laufende Sitzung', async () => {
    link(1_000);
    reply('GET', '/api/progress', { status: 200, body: { blob: null, updatedAt: 0 } });

    expect(await probeSession()).toBe(true);
    expect(loadAccount().linked).toBe(true);
  });

  it('weiss es nicht, wenn der Server nicht erreichbar ist', async () => {
    link(1_000);
    reply('GET', '/api/progress', 'network-error');

    expect(await probeSession()).toBeUndefined();
    expect(loadAccount().linked).toBe(true);
  });

  // Befund W4: die Anzeige blieb bei "Synced", obwohl die Sitzung weg war.
  it('raeumt den lokalen Merker ab, wenn der Server keine Sitzung kennt', async () => {
    link(1_000);
    reply('GET', '/api/progress', { status: 401, body: { error: 'no session' } });

    expect(await probeSession()).toBe(false);
    expect(loadAccount().linked).toBe(false);
  });
});

describe('deleteAccount', () => {
  it('meldet Erfolg, wenn der Server geloescht hat', async () => {
    link(1_000);
    reply('DELETE', '/api/account', { status: 204 });

    expect(await deleteAccount()).toBe(true);
    expect(loadAccount().linked).toBe(false);
  });

  it.each([
    ['kein Netz', 'network-error' as Reply],
    ['Server klemmt', { status: 500 } as Reply],
    ['abgelehnt', { status: 400, body: { error: 'x' } } as Reply],
    // Befund W3: bei 401 hat der Server nichts geloescht -- das ist kein Erfolg.
    ['Sitzung abgelaufen', { status: 401, body: { error: 'no session' } } as Reply],
  ])('meldet keinen Erfolg: %s', async (_name, value) => {
    link(1_000);
    reply('DELETE', '/api/account', value);

    expect(await deleteAccount()).toBe(false);
  });
});
