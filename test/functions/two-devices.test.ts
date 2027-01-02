/**
 * Zwei Geraete, ein Konto: der echte Client gegen die echten Handler.
 *
 * Befund W5: abgeglichen wurde nur beim Anmelden, danach gewann auf dem Server
 * der letzte Schreiber -- auch einer mit einem Wochen alten Stand.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { onRequestGet, onRequestPut } from '../../functions/api/progress';
import { emptyProgress, recordAttempt, type Progress } from '../../src/engine/stats';
import { loadAccount, pushProgress } from '../../src/ui/accountApi';
import { loadProgress, saveProgressNow } from '../../src/ui/progressStorage';
import { apiRequest, context, createTestEnv, signedInUser, type TestEnv } from './helpers';

interface Device {
  readonly cookie: string;
  readonly storage: Map<string, string>;
}

let test: TestEnv;
let active: Device;
let methods: string[];
/** Laeuft einmal, direkt nachdem der Server ein GET beantwortet hat. */
let afterNextGet: (() => Promise<void>) | undefined;

async function device(): Promise<Device> {
  const cookie = await signedInUserAgain();
  const storage = new Map([
    ['projekt-morse:account', JSON.stringify({ linked: true, lastSyncedAt: 0 })],
  ]);
  return { cookie, storage };
}

/** Beide Geraete haengen am selben Konto; `users` erlaubt die Zeile nur einmal. */
let sharedCookie: string | undefined;
async function signedInUserAgain(): Promise<string> {
  sharedCookie ??= await signedInUser(test, 'user-a', Date.now());
  return sharedCookie;
}

/** Uebt auf einem Geraet und beendet dort die Sitzung. */
async function finishSession(on: Device, char: string, answers: number): Promise<Progress> {
  active = on;
  let progress = loadProgress();
  for (let i = 0; i < answers; i += 1) {
    progress = recordAttempt(progress, char, true, 1, '2026-12-27');
  }
  saveProgressNow(progress);
  return (await pushProgress(progress)) ?? progress;
}

function attempts(progress: Progress): Record<string, number> {
  return Object.fromEntries(
    Object.entries(progress.characters)
      .filter(([, record]) => record.attempts > 0)
      .map(([char, record]) => [char, record.attempts]),
  );
}

function stored(): Progress {
  return JSON.parse(String(test.db.rows('progress')[0].blob)) as Progress;
}

beforeEach(() => {
  test = createTestEnv();
  sharedCookie = undefined;
  methods = [];
  afterNextGet = undefined;

  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => active.storage.get(key) ?? null,
      setItem: (key: string, value: string) => void active.storage.set(key, value),
    },
  });
  vi.stubGlobal('fetch', async (path: string, init: RequestInit = {}) => {
    const method = init.method ?? 'GET';
    methods.push(method);
    const request = apiRequest(path, {
      method,
      cookie: active.cookie,
      rawBody: init.body === undefined ? undefined : String(init.body),
    });
    if (method === 'PUT') return onRequestPut(context(request, test.env));

    const response = await onRequestGet(context(request, test.env));
    const hook = afterNextGet;
    afterNextGet = undefined;
    await hook?.();
    return response;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('zwei Geraete an einem Konto', () => {
  it('ueberschreibt mit einem alten Stand nichts, sondern legt zusammen', async () => {
    const phone = await device();
    const laptop = await device();
    await finishSession(laptop, 'K', 2);
    await finishSession(phone, 'M', 30);

    const merged = await finishSession(laptop, 'K', 3);

    expect(attempts(merged)).toEqual({ K: 5, M: 30 });
    expect(attempts(stored())).toEqual({ K: 5, M: 30 });
    expect(attempts(loadProgress())).toEqual({ K: 5, M: 30 });
  });

  it('kommt mit einem Aufruf aus, solange kein anderes Geraet schreibt', async () => {
    const phone = await device();
    await finishSession(phone, 'K', 2);
    methods = [];

    await finishSession(phone, 'K', 2);

    expect(methods).toEqual(['PUT']);
    expect(attempts(stored())).toEqual({ K: 4 });
  });

  it('laesst ein zurueckgesetztes Tempo mit nur einem Geraet zurueckgesetzt', async () => {
    const phone = await device();
    active = phone;
    saveProgressNow({ ...emptyProgress(), effectiveWpm: 16 });
    await finishSession(phone, 'K', 2);

    saveProgressNow({ ...loadProgress(), effectiveWpm: 10 });
    await finishSession(phone, 'K', 2);

    expect(loadProgress().effectiveWpm).toBe(10);
    expect(stored().effectiveWpm).toBe(10);
  });

  it('setzt neu an, wenn das andere Geraet mitten im Abgleich schreibt', async () => {
    const phone = await device();
    const laptop = await device();
    await finishSession(phone, 'M', 5);

    afterNextGet = async () => {
      await finishSession(phone, 'R', 7);
      active = laptop;
    };
    await finishSession(laptop, 'K', 3);

    expect(attempts(stored())).toEqual({ K: 3, M: 5, R: 7 });
    expect(loadAccount().lastSyncedAt).toBeGreaterThan(0);
  });
});
