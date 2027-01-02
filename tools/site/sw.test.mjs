/**
 * Tests für den Service Worker (`public/sw.js`).
 *
 * Der Worker ist ein klassisches Skript ohne Exporte -- er meldet sich über
 * `self.addEventListener` an. Der Test lädt deshalb den Quelltext und führt
 * ihn mit drei Attrappen aus: `self` (fängt die Handler ein), `caches` (ein
 * CacheStorage aus Maps) und `fetch` (ein umschaltbares "Netz"). Geprüft wird
 * damit die echte Datei, nicht eine Kopie ihrer Regeln.
 *
 * Anlass ist W2 der Qualitätsrunde: eine Rechtsseite landete unter dem
 * Schlüssel der App-Shell, und die App startete offline als Impressum.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const SW_SOURCE = readFileSync(fileURLToPath(new URL('../../public/sw.js', import.meta.url)), 'utf8');
const ORIGIN = 'https://morse-lab.test';

/** Was das "Netz" je Pfad ausliefert, solange es erreichbar ist. */
const SITE = {
  '/': 'APP-SHELL',
  '/index.html': 'APP-SHELL',
  '/imprint/': 'IMPRINT',
  '/learn/koch-method/': 'KOCH',
  '/assets/app-abc.js': 'ASSET',
  '/manifest.webmanifest': 'MANIFEST',
  '/icons/icon-192.png': 'ICON',
  '/favicon.svg': 'FAVICON',
};

function keyOf(request) {
  return new URL(typeof request === 'string' ? request : request.url, ORIGIN).href;
}

function createCacheStorage() {
  const stores = new Map();
  const storage = {
    stores,
    /** Schreibvorgänge schlagen fehl, solange das gesetzt ist (volles Kontingent). */
    failPuts: false,
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const entries = stores.get(name);
      return {
        async match(request) {
          return entries.get(keyOf(request))?.clone();
        },
        async put(request, response) {
          if (storage.failPuts) throw new Error('QuotaExceededError');
          entries.set(keyOf(request), response);
        },
        async addAll(urls) {
          for (const url of urls) entries.set(keyOf(url), new Response(SITE[url] ?? `PRECACHE ${url}`));
        },
      };
    },
    async keys() {
      return [...stores.keys()];
    },
    async delete(name) {
      return stores.delete(name);
    },
  };
  return storage;
}

function loadWorker({ version = 'v1', assets = ['/assets/app-abc.js'] } = {}) {
  const handlers = {};
  const network = { online: true, requests: [] };
  const caches = createCacheStorage();
  const self = {
    __BUILD_VERSION: version,
    __BUILD_ASSETS: assets,
    location: { origin: ORIGIN },
    addEventListener: (type, handler) => {
      handlers[type] = handler;
    },
    skipWaiting: async () => undefined,
    clients: { claim: async () => undefined },
  };
  const fetch = async (request) => {
    const url = new URL(keyOf(request));
    network.requests.push(url.pathname);
    if (!network.online) throw new TypeError('Failed to fetch');
    const body = SITE[url.pathname];
    return body === undefined ? new Response('NOT FOUND', { status: 404 }) : new Response(body);
  };

  new Function('self', 'caches', 'fetch', SW_SOURCE)(self, caches, fetch);

  /** Ein Lebenszyklus-Ereignis auslösen und alles abwarten, was es anmeldet. */
  async function lifecycle(type) {
    const pending = [];
    handlers[type]({ waitUntil: (promise) => pending.push(promise) });
    await Promise.all(pending);
  }

  /**
   * Eine Anfrage durch den fetch-Handler schicken. `handled` sagt, ob der
   * Worker sie übernommen hat; `text` ist der Rumpf der Antwort. Alles, was
   * der Handler per `waitUntil` anmeldet, ist danach abgeschlossen.
   */
  async function request(path, { mode = 'no-cors', method = 'GET', origin = ORIGIN } = {}) {
    const pending = [];
    let answer;
    handlers.fetch({
      request: { url: `${origin}${path}`, method, mode },
      respondWith: (promise) => {
        answer = Promise.resolve(promise);
      },
      waitUntil: (promise) => pending.push(promise),
    });
    if (answer === undefined) return { handled: false };
    const response = await answer;
    await Promise.all(pending);
    // Auch ohne waitUntil: angestossene Schreibvorgänge zu Ende laufen lassen.
    await new Promise((resolve) => setTimeout(resolve, 0));
    return { handled: true, response, text: await response.text() };
  }

  const navigate = (path) => request(path, { mode: 'navigate' });

  return { caches, network, lifecycle, request, navigate };
}

describe('Service Worker: Navigation', () => {
  it('startet offline als App, auch wenn zuletzt das Impressum offen war (W2)', async () => {
    const sw = loadWorker();
    expect((await sw.navigate('/')).text).toBe('APP-SHELL');
    expect((await sw.navigate('/imprint/')).text).toBe('IMPRINT');

    sw.network.online = false;
    expect((await sw.navigate('/')).text).toBe('APP-SHELL');
  });

  it('liefert eine besuchte Rechtsseite offline unter ihrer eigenen Adresse', async () => {
    const sw = loadWorker();
    await sw.navigate('/');
    await sw.navigate('/imprint/');

    sw.network.online = false;
    expect((await sw.navigate('/imprint/')).text).toBe('IMPRINT');
  });

  it('holt die App-Shell zuerst aus dem Netz und cacht /index.html unter "/"', async () => {
    const sw = loadWorker();
    await sw.lifecycle('install');
    sw.network.requests.length = 0;

    expect((await sw.navigate('/index.html')).text).toBe('APP-SHELL');
    expect(sw.network.requests).toEqual(['/index.html']);

    sw.network.online = false;
    expect((await sw.navigate('/?source=pwa')).text).toBe('APP-SHELL');
  });

  it('fällt offline bei einer unbekannten Adresse auf die App-Shell zurück (wie bisher)', async () => {
    const sw = loadWorker();
    await sw.navigate('/');

    sw.network.online = false;
    expect((await sw.navigate('/gibt-es-nicht/')).text).toBe('APP-SHELL');
  });

  it('legt eine Fehlerseite des Servers nicht in den Cache', async () => {
    const sw = loadWorker();
    await sw.navigate('/');
    expect((await sw.navigate('/gibt-es-nicht/')).response.status).toBe(404);

    sw.network.online = false;
    expect((await sw.navigate('/gibt-es-nicht/')).text).toBe('APP-SHELL');
  });

  it('schlägt fehl, wenn offline gar nichts im Cache liegt', async () => {
    const sw = loadWorker();
    sw.network.online = false;
    await expect(sw.navigate('/')).rejects.toThrow(/offline/);
    await expect(sw.navigate('/imprint/')).rejects.toThrow(/offline/);
  });

  it('liefert eine Learn-Seite aus dem Cache und frischt sie im Hintergrund auf', async () => {
    const sw = loadWorker();
    expect((await sw.navigate('/learn/koch-method/')).text).toBe('KOCH');
    sw.network.requests.length = 0;

    expect((await sw.navigate('/learn/koch-method/')).text).toBe('KOCH');
    expect(sw.network.requests).toEqual(['/learn/koch-method/']);

    sw.network.online = false;
    expect((await sw.navigate('/learn/koch-method/')).text).toBe('KOCH');
    // Und die App-Shell hat davon nichts abbekommen.
    await expect(sw.navigate('/')).rejects.toThrow(/offline/);
  });
});

describe('Service Worker: was er nicht anfasst', () => {
  it('übernimmt /api/ nicht', async () => {
    const sw = loadWorker();
    expect((await sw.request('/api/progress')).handled).toBe(false);
    expect(sw.network.requests).toEqual([]);
  });

  it('übernimmt keine Anfrage, die nicht GET ist', async () => {
    const sw = loadWorker();
    expect((await sw.request('/', { method: 'POST', mode: 'navigate' })).handled).toBe(false);
    expect((await sw.request('/favicon.svg', { method: 'HEAD' })).handled).toBe(false);
  });

  it('übernimmt keine fremde Herkunft', async () => {
    const sw = loadWorker();
    expect((await sw.request('/x.js', { origin: 'https://example.com' })).handled).toBe(false);
  });
});

describe('Service Worker: Assets und übrige Dateien', () => {
  it('liefert /assets/ aus dem Cache, ohne das Netz zu fragen', async () => {
    const sw = loadWorker();
    expect((await sw.request('/assets/app-abc.js')).text).toBe('ASSET');
    expect(sw.network.requests).toEqual(['/assets/app-abc.js']);

    expect((await sw.request('/assets/app-abc.js')).text).toBe('ASSET');
    expect(sw.network.requests).toEqual(['/assets/app-abc.js']);

    sw.network.online = false;
    expect((await sw.request('/assets/app-abc.js')).text).toBe('ASSET');
  });

  it('hat nach dem Installieren Startseite und Build-Assets offline', async () => {
    const sw = loadWorker();
    await sw.lifecycle('install');

    sw.network.online = false;
    expect((await sw.navigate('/')).text).toBe('APP-SHELL');
    expect((await sw.request('/assets/app-abc.js')).text).toBe('ASSET');
  });

  it('liefert den Rest aus dem Cache und frischt im Hintergrund auf', async () => {
    const sw = loadWorker();
    expect((await sw.request('/favicon.svg')).text).toBe('FAVICON');

    sw.network.online = false;
    expect((await sw.request('/favicon.svg')).text).toBe('FAVICON');
  });

  it('antwortet auch dann, wenn der Cache nicht beschrieben werden kann', async () => {
    const sw = loadWorker();
    sw.caches.failPuts = true;
    const rejections = [];
    const onRejection = (reason) => rejections.push(reason);
    process.on('unhandledRejection', onRejection);
    try {
      expect((await sw.navigate('/')).text).toBe('APP-SHELL');
      expect((await sw.navigate('/imprint/')).text).toBe('IMPRINT');
      expect((await sw.request('/assets/app-abc.js')).text).toBe('ASSET');
      expect((await sw.request('/favicon.svg')).text).toBe('FAVICON');
      // unhandledRejection kommt erst nach einer Runde der Ereignisschleife.
      await new Promise((resolve) => setTimeout(resolve, 10));
    } finally {
      process.off('unhandledRejection', onRejection);
    }
    expect(rejections).toEqual([]);
  });
});

describe('Service Worker: Versionswechsel', () => {
  it('räumt beim Aktivieren die Caches anderer Versionen weg, fremde bleiben', async () => {
    const sw = loadWorker({ version: 'v2' });
    await sw.caches.open('projekt-morse-v1');
    await sw.caches.open('projekt-morse-v2');
    await sw.caches.open('etwas-anderes');

    await sw.lifecycle('activate');
    expect(await sw.caches.keys()).toEqual(['projekt-morse-v2', 'etwas-anderes']);
  });
});
