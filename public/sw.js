/*
 * Service Worker: macht die App offline nutzbar (PWA, Konzeptentscheidung).
 *
 * Bewusst von Hand geschrieben statt ueber Workbox & Co. -- er ist klein
 * genug, um ihn ganz zu verstehen, und das Repo bleibt ohne neue
 * Abhaengigkeit. Die Luecke, die ein Plugin sonst fuellt, schliesst der
 * Build selbst: vite.config.ts traegt beim Bauen die gehashten Asset-Pfade
 * und eine Versionsnummer in die zwei Marker unten ein. Ohne diese
 * Vorab-Liste laege der erste Seitenaufbau nie im Cache, denn er passiert,
 * bevor der Worker die Seite kontrolliert -- offline bliebe dann ein
 * leeres Geruest.
 *
 * Strategie:
 * - Navigation zur App-Shell ('/' und '/index.html'): Netz zuerst, Cache als
 *   Rueckfall. So kommt ein Deploy sofort an, und offline traegt der letzte
 *   bekannte Stand. Gecacht wird sie unter '/'.
 * - Jede andere Navigation (Learn-Bereich, Impressum, Datenschutz): ein
 *   eigenes Dokument unter seiner eigenen Adresse, stale-while-revalidate wie
 *   der Rest. Liegt offline nichts vor, traegt die App-Shell -- so war es
 *   fuer unbekannte Adressen schon immer.
 * - /assets/ (von Vite gehasht, also unveraenderlich): Cache zuerst. Ein
 *   neuer Build referenziert neue Dateinamen, alte Eintraege veralten nie
 *   inhaltlich -- sie werden nur beim Versionswechsel aufgeraeumt.
 * - Rest gleicher Herkunft (Icons, Manifest): Cache zuerst, im Hintergrund
 *   auffrischen (stale-while-revalidate).
 * - **Der Learn-Bereich** (/learn/, /de/lernen/): stale-while-revalidate wie
 *   der Rest, aber ausdruecklich *nicht* im Vorab-Cache (CONCEPT-LEARN §3).
 *   Zwei Gruende, und der zweite ist der wichtigere: die redaktionellen Seiten
 *   sind nicht Teil der Offline-App, und ihr HTML ist **nicht die App-Shell**.
 *   Unter '/' liegt deshalb nur, was wirklich von '/' kam -- eine Learn- oder
 *   Rechtsseite dort hiesse, dass die App offline als Artikel startet (so
 *   geschehen mit dem Impressum, Qualitaetsrunde W2).
 *
 * Fremde Herkuenfte fasst er nicht an -- es gibt keine (CLAUDE.md 2.5).
 *
 * Alle Cache-Treffer laufen mit ignoreVary: gecacht wird ausschliesslich
 * gleiche Herkunft, und der Schluessel ist der Pfad. Ohne das verfehlt ein
 * Modul-Skript (CORS-Modus, sendet Origin) einen Eintrag, den der Install
 * ohne Origin-Header geholt hat, sobald der Server 'Vary: Origin' setzt --
 * genau so gefunden mit dem Vite-Preview-Server.
 *
 * VERSION wird nicht von Hand gepflegt: der Build leitet sie aus den Namen
 * der gehashten Assets ab (vite.config.ts). Ein neuer Build mit anderen Assets
 * heisst neuer Cache, und activate raeumt die Caches der alten Versionen weg.
 * Eine Aenderung allein an dieser Datei aendert die Version also nicht.
 */

// Beide Marker ersetzt der Build (vite.config.ts). Unersetztes laesst den
// Worker weiter funktionieren -- nur ohne Vorab-Cache, wie im Dev-Server.
const VERSION = self.__BUILD_VERSION || 'dev';
const BUILD_ASSETS = self.__BUILD_ASSETS || [];

const CACHE = `projekt-morse-${VERSION}`;

/** Siehe Kopfkommentar: Vary ignorieren, der Pfad ist hier der Schluessel. */
const MATCH_OPTIONS = { ignoreVary: true };

/** Was schon beim Installieren hineingehoert: die Startseite, ihr Rahmen, ihre Assets.
 * Der Learn-Bereich gehoert bewusst nicht dazu (siehe Kopfkommentar). */
const PRECACHE = ['/', '/manifest.webmanifest', '/icons/icon-192.png', ...BUILD_ASSETS];

/** Der Schluessel, unter dem die App-Shell im Cache liegt. */
const APP_SHELL = '/';

/** Die Adressen, unter denen der Server die App-Shell ausliefert. */
const APP_SHELL_PATHS = ['/', '/index.html'];

/**
 * Ein Schreibvorgang in den Cache, der nie als unbehandelte Ablehnung endet:
 * ein volles Kontingent darf die Antwort nicht gefaehrden -- sie ist dann
 * eben nicht gecacht. Der Rueckgabewert geht an waitUntil, damit der Browser
 * den Worker nicht beendet, bevor der Eintrag geschrieben ist.
 */
function putQuietly(cache, key, response) {
  return cache.put(key, response).catch(() => undefined);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('projekt-morse-') && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /*
   * /api/ fasst der Worker gar nicht an. Diese Antworten haengen an einer
   * Sitzung -- eine davon im Cache waere ein fremder Lernstand, den der
   * naechste Aufruf ausliefert. Offline schlagen die Aufrufe damit fehl, und
   * genau so ist es gedacht: der Client rechnet damit und uebt weiter (der
   * Account ist ein Sync-Ziel, keine Voraussetzung).
   */
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    /*
     * Nur die App-Shell selbst laeuft durch networkFirstNavigation und landet
     * unter '/'. Alles andere -- Learn-Seiten, Impressum, Datenschutz -- sind
     * eigene Dokumente: sie nehmen denselben Weg wie die uebrigen statischen
     * Dateien, unter ihrer eigenen Adresse (CONCEPT-LEARN §3).
     */
    event.respondWith(
      APP_SHELL_PATHS.includes(url.pathname)
        ? networkFirstNavigation(event)
        : documentNavigation(event),
    );
    return;
  }

  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(event));
    return;
  }

  event.respondWith(staleWhileRevalidate(event));
});

async function networkFirstNavigation(event) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(event.request);
    // Hier kommt nur die App-Shell an ('/' oder '/index.html', siehe
    // fetch-Handler); gecacht wird sie unter dem einen Schluessel '/'.
    if (response.ok) event.waitUntil(putQuietly(cache, APP_SHELL, response.clone()));
    return response;
  } catch {
    const cached = await cache.match(APP_SHELL, MATCH_OPTIONS);
    if (cached) return cached;
    throw new Error('offline und noch nie geladen');
  }
}

/**
 * Navigation zu einem Dokument, das nicht die App-Shell ist.
 *
 * Ist weder ein Cache-Eintrag noch das Netz da, traegt die App-Shell: eine
 * unbekannte Adresse hat offline schon immer die App gezeigt, und das ist
 * besser als die Fehlerseite des Browsers. Umgekehrt gilt das nicht -- unter
 * '/' wird hier nie geschrieben.
 */
async function documentNavigation(event) {
  const response = await staleWhileRevalidate(event);
  if (response.type !== 'error') return response;
  const cache = await caches.open(CACHE);
  const shell = await cache.match(APP_SHELL, MATCH_OPTIONS);
  if (shell) return shell;
  throw new Error('offline und noch nie geladen');
}

async function cacheFirst(event) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(event.request, MATCH_OPTIONS);
  if (cached) return cached;
  const response = await fetch(event.request);
  if (response.ok) event.waitUntil(putQuietly(cache, event.request, response.clone()));
  return response;
}

async function staleWhileRevalidate(event) {
  const request = event.request;
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, MATCH_OPTIONS);
  const refresh = fetch(request)
    .then((response) => {
      if (response.ok) event.waitUntil(putQuietly(cache, request, response.clone()));
      return response;
    })
    .catch(() => undefined);
  // Die Auffrischung laeuft weiter, nachdem die Antwort aus dem Cache schon
  // unterwegs ist -- ohne waitUntil duerfte der Browser den Worker vorher
  // beenden.
  event.waitUntil(refresh);
  return cached ?? (await refresh) ?? Response.error();
}
