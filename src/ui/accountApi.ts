/**
 * Das Konto von der Client-Seite: Passkeys, Sitzung, Abgleich.
 *
 * Hier steht **kein Lernwissen**. Was beim Zusammenlegen zweier Staende
 * gewinnt, entscheidet `engine/sync.ts`; dieses Modul redet mit
 * `navigator.credentials`, mit `fetch` und mit dem localStorage -- also mit
 * allem, was die Engine nicht anfassen darf (CLAUDE.md 4).
 *
 * **Die Leitplanke ueber allem: local-first.** Jede Funktion hier darf
 * fehlschlagen, ohne dass die App etwas merkt. Deshalb gibt es keinen
 * Fehlerpfad, der wirft: die Rueckgabewerte sind Ergebnisse, keine Ausnahmen.
 * Ein Push, der nicht durchgeht, ist kein Ereignis -- der naechste holt auf.
 *
 * **Passkeys ueber die nativen APIs.** Kein Browser-Paket dazu (Vorgabe): die
 * eine Umwandlung, die man dafuer braucht, ist base64url zu ArrayBuffer und
 * zurueck, und die steht unten in zwanzig Zeilen. Die neueren Helfer
 * `PublicKeyCredential.parseCreationOptionsFromJSON()` und `.toJSON()` waeren
 * kuerzer, sind aber erst in ganz frischen Browsern da -- fuer eine App, die
 * ohne Konto vollstaendig laeuft, ist das der falsche Ort fuer eine
 * Versionshuerde.
 */

import { emptySnapshot, mergeSnapshots, type Snapshot } from '../engine/sync';
import { parseProgress, type Progress } from '../engine/stats';
import { loadProgress, loadProgressStamp, saveMergedProgress } from './progressStorage';

/**
 * Was lokal ueber das Konto bekannt ist.
 *
 * Bewusst **nicht** im Lernstand: der ist der Blob, der synchronisiert wird,
 * und Geraetezustand hat darin nichts zu suchen. Es steht hier auch bewusst
 * kein Token -- die Sitzung ist ein HttpOnly-Cookie, den kein Skript sieht.
 * `linked` sagt nur: "auf diesem Geraet wurde einmal angemeldet, es lohnt sich
 * zu fragen".
 */
export interface AccountRecord {
  readonly linked: boolean;
  /** Wann der letzte Abgleich geklappt hat, in Millisekunden. 0 = noch nie. */
  readonly lastSyncedAt: number;
  /**
   * Die Revision des Kontostandes, den dieses Geraet zuletzt gesehen hat. Fehlt
   * sie (nie abgeglichen, oder ein Merker von vor dieser Regel), wird vor dem
   * naechsten Push zusammengelegt.
   */
  readonly revision?: string;
}

const ACCOUNT_KEY = 'projekt-morse:account';

const SIGNED_OUT: AccountRecord = { linked: false, lastSyncedAt: 0 };

/** Angemeldet, aber der Kontostand wurde auf diesem Geraet noch nie gesehen. */
const NEVER_SYNCED: AccountRecord = { linked: true, lastSyncedAt: 0 };

export function loadAccount(): AccountRecord {
  try {
    const raw = window.localStorage.getItem(ACCOUNT_KEY);
    if (raw === null) return SIGNED_OUT;
    const parsed = JSON.parse(raw) as Partial<AccountRecord>;
    const lastSyncedAt =
      typeof parsed.lastSyncedAt === 'number' && Number.isFinite(parsed.lastSyncedAt)
        ? parsed.lastSyncedAt
        : 0;
    return { linked: parsed.linked === true, lastSyncedAt, revision: revisionIn(parsed) };
  } catch {
    return SIGNED_OUT;
  }
}

function saveAccount(record: AccountRecord): void {
  try {
    window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(record));
  } catch {
    // Ohne Speicher fragt die App nach dem Neuladen eben nicht mehr nach dem
    // Konto. Das ist ein Komfortverlust, kein Datenverlust.
  }
}

// --- Was nach aussen passieren kann -------------------------------------

/**
 * Das Ergebnis einer Konto-Aktion. Genau drei Faelle, weil die UI genau drei
 * unterscheiden muss: geklappt, abgebrochen (dann sagt sie nichts), oder
 * schiefgegangen (dann sagt sie *einen* ruhigen Satz).
 */
export type AccountOutcome =
  | { kind: 'ok' }
  /** Der Nutzer hat den Passkey-Dialog geschlossen. Keine Meldung. */
  | { kind: 'cancelled' }
  | { kind: 'error'; message: string };

/** Die Fehlerzeilen. An einem Ort, damit der Ton einheitlich bleibt (1.1 §11). */
const MESSAGES = {
  unsupported: 'Passkeys need a supported browser.',
  offline: 'No connection to the server. Your progress stays on this device.',
  rejected: 'That passkey did not work here. You can try again.',
  noAccount: 'No account found for that passkey.',
  unavailable: 'The server is not available right now. Your progress stays on this device.',
} as const;

/**
 * Die Zeile zu einem Fehlschlag. An einem Ort, damit kein Aufrufer aus einem
 * 500 versehentlich "dein Passkey hat nicht funktioniert" macht.
 */
function messageFor(failure: Failure): string {
  if (failure === 'unreachable') return MESSAGES.offline;
  if (failure === 'unavailable') return MESSAGES.unavailable;
  return MESSAGES.rejected;
}

// --- Sitzung ------------------------------------------------------------

/** Ob gerade eine Sitzung anliegt. `undefined` heisst: nicht erreichbar. */
export async function probeSession(): Promise<boolean | undefined> {
  const pulled = await pull();
  if (pulled === 'unreachable') return undefined;
  if (pulled === 'unauthorised') {
    // Der lokale Merker ist dann falsch -- und bliebe es bis zum naechsten
    // Push. Wer in der Zwischenzeit auf den Screen sieht, laese "Synced".
    saveAccount(SIGNED_OUT);
    return false;
  }
  return true;
}

// --- Registrieren und Anmelden ------------------------------------------

/**
 * Einen Passkey anlegen -- und damit das Konto.
 *
 * Danach laeuft derselbe Abgleich wie beim Login. Beim frischen Konto ist der
 * entfernte Stand leer, der Merge gibt also den lokalen zurueck -- ein Pfad
 * statt zwei, und der Fall "Konto angelegt, das schon einen Stand hatte"
 * (zweiter Passkey, spaeterer Ausbau) ist damit schon richtig.
 */
export async function createPasskey(): Promise<AccountOutcome & { progress?: Progress }> {
  if (!passkeysAvailable()) return { kind: 'error', message: MESSAGES.unsupported };

  const options = await postJson('/api/auth/register/options');
  if (failed(options)) return { kind: 'error', message: messageFor(options) };

  let attestation: PublicKeyCredential | null;
  try {
    attestation = (await navigator.credentials.create({
      publicKey: creationOptions(options as CreationOptionsJSON),
    })) as PublicKeyCredential | null;
  } catch (error) {
    return fromCredentialError(error);
  }
  if (attestation === null) return { kind: 'cancelled' };

  const verified = await postJson('/api/auth/register/verify', registrationJson(attestation));
  if (failed(verified)) return { kind: 'error', message: messageFor(verified) };

  return { kind: 'ok', progress: await syncAfterSignIn() };
}

/** Mit einem vorhandenen Passkey anmelden. */
export async function signInWithPasskey(): Promise<AccountOutcome & { progress?: Progress }> {
  if (!passkeysAvailable()) return { kind: 'error', message: MESSAGES.unsupported };

  const options = await postJson('/api/auth/login/options');
  if (failed(options)) return { kind: 'error', message: messageFor(options) };

  let assertion: PublicKeyCredential | null;
  try {
    assertion = (await navigator.credentials.get({
      publicKey: requestOptions(options as RequestOptionsJSON),
    })) as PublicKeyCredential | null;
  } catch (error) {
    return fromCredentialError(error);
  }
  if (assertion === null) return { kind: 'cancelled' };

  const verified = await postJson('/api/auth/login/verify', authenticationJson(assertion));
  if (failed(verified)) {
    // Ein Passkey, den der Server nicht kennt, ist der eine Fehlerfall, den ein
    // Nutzer hier wirklich unterscheiden kann -- und der Server antwortet auf
    // ihn absichtlich wie auf jede andere Ablehnung. Deshalb steht bei einer
    // Ablehnung "kein Konto"; bei kein Netz oder klemmendem Server aber nicht,
    // denn dann weiss niemand, ob es das Konto gibt.
    const message =
      verified === 'rejected' || verified === 'unauthorised'
        ? MESSAGES.noAccount
        : messageFor(verified);
    return { kind: 'error', message };
  }

  return { kind: 'ok', progress: await syncAfterSignIn() };
}

/** Abmelden. Der lokale Stand bleibt, wie er ist. */
export async function signOut(): Promise<void> {
  await postJson('/api/auth/logout');
  // Auch wenn der Aufruf nicht durchkam: lokal gilt "abgemeldet". Der Cookie
  // laeuft serverseitig ohnehin ab, und die App soll nicht behaupten, sie sei
  // noch verbunden.
  saveAccount(SIGNED_OUT);
}

/**
 * Konto und alle Daten auf dem Server loeschen.
 *
 * Gibt `false` zurueck, wenn **nicht belegt ist, dass geloescht wurde** -- kein
 * Netz oder ein klemmender Server (5xx). Dann darf die UI keinen Erfolg melden
 * und der lokale Merker nicht weg: sonst sieht jemand "abgemeldet" und glaubt,
 * seine Daten seien vom Server verschwunden, obwohl sie liegen bleiben. Das
 * waere die schaedlichste falsche Behauptung, die dieser Screen machen kann
 * (CLAUDE.md 2.6).
 *
 * Das gilt auch fuer eine abgelaufene Sitzung (401): der Server loescht nur
 * mit Sitzung, bei 401 liegen Schluessel und Lernstand also weiter dort.
 * Frueher galt das als "erledigt" -- abgemeldet ist aber nicht geloescht.
 */
export async function deleteAccount(): Promise<boolean> {
  const result = await request('/api/account', { method: 'DELETE' });
  if (failed(result)) return false;
  saveAccount(SIGNED_OUT);
  return true;
}

// --- Abgleich -----------------------------------------------------------

/**
 * Der Abgleich direkt nach dem Anmelden: ziehen, zusammenlegen, schreiben,
 * zurueckschieben.
 *
 * Gibt den zusammengelegten Stand zurueck, damit die laufende Sitzung ihn
 * uebernehmen kann. Kommt der Server nicht, bleibt der lokale Stand unberuehrt
 * -- angemeldet ist man dann trotzdem, nur noch nicht abgeglichen
 * (`lastSyncedAt: 0`), und `pushProgress` holt den Abgleich nach.
 */
async function syncAfterSignIn(): Promise<Progress> {
  const merged = await reconcile();
  if (merged === 'unreachable' || merged === 'unauthorised') {
    saveAccount(NEVER_SYNCED);
    return loadProgress();
  }
  return merged;
}

/**
 * Wie oft ein Abgleich neu ansetzt, wenn ihm ein anderes Geraet zuvorkommt.
 * Danach bleibt er aus und wird beim naechsten Push nachgeholt.
 */
const RECONCILE_ATTEMPTS = 3;

/**
 * Ziehen, zusammenlegen, lokal schreiben, zurueckschieben.
 *
 * Ohne den Kontostand passiert **nichts**: kein Schreiben, kein Push. Wer ihn
 * nicht gesehen hat, darf ihn nicht ersetzen (CLAUDE.md 4: Persistenz verliert
 * nichts) -- und der Server liesse es auch nicht zu.
 *
 * Schreibt ein anderes Geraet zwischen Ziehen und Schieben, lehnt der Server
 * ab, und die Runde beginnt mit dessen Stand von vorn.
 */
async function reconcile(): Promise<Progress | 'unreachable' | 'unauthorised'> {
  let merged: Progress | undefined;

  for (let attempt = 0; attempt < RECONCILE_ATTEMPTS; attempt += 1) {
    const pulled = await pull();
    if (pulled === 'unreachable' || pulled === 'unauthorised') {
      if (merged === undefined) return pulled;
      break;
    }

    // Erst jetzt lesen: waehrend des Abrufs kann weitergeuebt worden sein.
    // Zwischen hier und dem Schreiben liegt kein `await`.
    const local: Snapshot = { progress: loadProgress(), updatedAt: loadProgressStamp() };
    const remote: Snapshot =
      pulled.blob === null
        ? emptySnapshot()
        : { progress: parseProgress(pulled.blob), updatedAt: pulled.updatedAt };
    const snapshot = mergeSnapshots(local, remote);
    saveMergedProgress(snapshot);
    merged = snapshot.progress;

    // Der zusammengelegte Stand geht sofort zurueck: sonst waere der Server der
    // einzige Ort, an dem er *nicht* steht, und das naechste Geraet wuerde
    // wieder gegen den alten mergen.
    const pushed = await push(merged, pulled.revision);
    if (pushed === 'conflict') continue;
    if (failed(pushed)) break;
    saveSynced(pushed);
    return merged;
  }

  saveAccount(NEVER_SYNCED);
  return merged ?? 'unreachable';
}

/**
 * Den Stand hochschieben -- der Weg nach jedem Sitzungsende.
 *
 * "Best effort" heisst hier woertlich: kein `await` beim Aufrufer, kein
 * Ergebnis in der UI, kein Modal. Wer offline uebt, uebt offline; der naechste
 * Push holt auf.
 *
 * Der Push nennt die Revision, die dieses Geraet zuletzt gesehen hat. Stimmt
 * sie noch, war kein anderes Geraet dazwischen und es bleibt bei einem Aufruf.
 * Lehnt der Server ab, wird zusammengelegt.
 *
 * **Bewusst nicht vor jedem Push zusammenlegen:** der Merge nimmt beim Tempo
 * das Maximum (engine/sync.ts). Wer es in den Einstellungen zuruecksetzt,
 * bekaeme es sonst mit nur einem Geraet nach jeder Sitzung zurueck.
 *
 * Kennt dieses Geraet keine Revision (der Abruf nach dem Anmelden kam nicht
 * durch, oder der Merker stammt aus einer aelteren Fassung), wird der Abgleich
 * hier nachgeholt.
 *
 * Ein Stand kommt nur zurueck, wenn zusammengelegt wurde; die laufende Sitzung
 * muss ihn dann uebernehmen. Vorausgesetzt ist, dass der Aufrufer `progress`
 * schon geschrieben hat; der Abgleich liest den lokalen Stand aus dem Speicher.
 */
export async function pushProgress(progress: Progress): Promise<Progress | undefined> {
  const account = loadAccount();
  if (!account.linked) return undefined;

  if (account.lastSyncedAt > 0 && account.revision !== undefined) {
    const result = await push(progress, account.revision);
    if (result === 'unauthorised') {
      saveAccount(SIGNED_OUT);
      return undefined;
    }
    if (!failed(result)) saveSynced(result);
    if (result !== 'conflict') return undefined;
  }

  const merged = await reconcile();
  if (merged === 'unauthorised') saveAccount(SIGNED_OUT);
  return typeof merged === 'string' ? undefined : merged;
}

/** Nach einem gelungenen Push: Zeit und Revision, die der Server vergeben hat. */
function saveSynced(pushed: unknown): void {
  saveAccount({ linked: true, lastSyncedAt: Date.now(), revision: revisionIn(pushed) });
}

function push(progress: Progress, base: string | null): Promise<RequestResult> {
  return request('/api/progress', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ blob: progress, updatedAt: loadProgressStamp() || Date.now(), base }),
  });
}

/** Die Revision aus einem Rumpf. Fehlt sie, gilt der Kontostand als ungesehen. */
function revisionIn(body: unknown): string | undefined {
  const revision = (body as { revision?: unknown } | null)?.revision;
  return typeof revision === 'string' ? revision : undefined;
}

interface PulledProgress {
  blob: unknown;
  updatedAt: number;
  /** `null`: das Konto hat noch keinen Stand. */
  revision: string | null;
}

async function pull(): Promise<PulledProgress | 'unreachable' | 'unauthorised'> {
  const result = await request('/api/progress', { method: 'GET' });
  if (result === 'unauthorised') return result;
  // Alles, was kein brauchbarer Rumpf ist, heisst hier "nicht erreichbar": ob
  // das Netz fehlte, der Server klemmte oder der Rumpf Muell war, aendert fuer
  // den Abgleich nichts -- es gibt keinen Stand zum Zusammenlegen.
  if (failed(result) || result === null) return 'unreachable';

  const body = result as { blob?: unknown; updatedAt?: unknown };
  return {
    blob: body.blob ?? null,
    updatedAt: typeof body.updatedAt === 'number' && Number.isFinite(body.updatedAt) ? body.updatedAt : 0,
    revision: revisionIn(result) ?? null,
  };
}

// --- fetch, einmal umwickelt -------------------------------------------

/**
 * Wie ein Aufruf schiefgehen kann. Fuenf Faelle, weil die Aufrufer fuenf
 * unterscheiden muessen -- und weil ein falsch zusammengefasster Fall eine
 * falsche Zeile auf dem Bildschirm ergibt (CLAUDE.md 2.6).
 */
type Failure =
  /** Kein Netz -- fetch selbst ist gescheitert. */
  | 'unreachable'
  /**
   * Der Server ist da, kann aber nicht antworten (5xx). Fuer den Nutzer
   * dasselbe Ergebnis wie "kein Netz", aber **nicht** dasselbe wie "abgelehnt":
   * genau dieser Fall tritt ein, solange die D1-Bindung auf Produktion fehlt
   * (HANDOVER §5e), und "dein Passkey hat nicht funktioniert" waere darauf eine
   * falsche Antwort.
   */
  | 'unavailable'
  /** Keine gueltige Sitzung (401). */
  | 'unauthorised'
  /** Der Stand auf dem Server ist ein anderer als der, auf dem man aufbaut (409). */
  | 'conflict'
  /** Der Server hat die Anfrage abgelehnt (4xx) -- oder der Rumpf war Muell. */
  | 'rejected';

type RequestResult = unknown | Failure;

const FAILURES: readonly Failure[] = ['unreachable', 'unavailable', 'unauthorised', 'conflict', 'rejected'];

/** Ob ein Ergebnis ein Fehlschlag ist -- statt an vier Stellen vier Vergleiche. */
function failed(result: RequestResult): result is Failure {
  return typeof result === 'string' && FAILURES.includes(result as Failure);
}

/**
 * Ein API-Aufruf, der nie wirft.
 *
 * Gibt entweder einen `Failure` zurueck oder den geparsten Rumpf -- bzw. `null`
 * bei 204. **Ein Rumpf ist hier nie ein String**, deshalb ist die
 * Unterscheidung ueber `failed()` eindeutig.
 */
async function request(path: string, init: RequestInit): Promise<RequestResult> {
  let response: Response;
  try {
    // `same-origin` ist der Standard; er steht hier, weil er hier die Sache
    // ist: ohne Cookie ist jeder dieser Aufrufe eine 401.
    response = await fetch(path, { ...init, credentials: 'same-origin' });
  } catch {
    return 'unreachable';
  }

  if (response.status === 401) return 'unauthorised';
  if (response.status === 409) return 'conflict';
  if (response.status === 204) return null;
  // 5xx vor dem allgemeinen Fall: das ist unser eigener Server, der klemmt,
  // keine abgelehnte Anfrage.
  if (response.status >= 500) return 'unavailable';
  if (!response.ok) return 'rejected';

  try {
    return await response.json();
  } catch {
    return 'rejected';
  }
}

function postJson(path: string, body?: unknown): Promise<RequestResult> {
  return request(path, {
    method: 'POST',
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

// --- Passkeys: Umwandlung und Fehler -----------------------------------

function passkeysAvailable(): boolean {
  return (
    typeof window.PublicKeyCredential === 'function' &&
    typeof navigator.credentials?.create === 'function'
  );
}

/**
 * Ein Fehlschlag von `navigator.credentials`.
 *
 * `NotAllowedError` und `AbortError` heissen fast immer "der Nutzer hat den
 * Dialog geschlossen" (oder er ist verfallen). Das ist keine Stoerung und
 * bekommt keine Zeile -- eine Fehlermeldung nach einem Abbruch waere ein
 * Vorwurf (1.1 §11).
 */
function fromCredentialError(error: unknown): AccountOutcome {
  const name = error instanceof Error ? error.name : '';
  if (name === 'NotAllowedError' || name === 'AbortError') return { kind: 'cancelled' };
  if (name === 'NotSupportedError' || name === 'SecurityError') {
    return { kind: 'error', message: MESSAGES.unsupported };
  }
  return { kind: 'error', message: MESSAGES.rejected };
}

function toBase64url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/*
 * Der Rueckgabetyp ist ausgeschrieben `Uint8Array<ArrayBuffer>`: die
 * WebAuthn-Typen der DOM-Bibliothek verlangen einen Puffer, der *nicht*
 * geteilt sein kann (`BufferSource`), und das kuerzere `Uint8Array` schliesst
 * SharedArrayBuffer mit ein.
 */
function fromBase64url(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/*
 * Die JSON-Form, in der der Server die Optionen schickt (WebAuthn Level 3
 * nennt sie so). Nur die Felder, die hier umgewandelt werden -- der Rest
 * wandert unveraendert durch.
 */
interface CreationOptionsJSON {
  challenge: string;
  user: { id: string; name: string; displayName: string };
  excludeCredentials?: { id: string; type: string; transports?: string[] }[];
}

interface RequestOptionsJSON {
  challenge: string;
  allowCredentials?: { id: string; type: string; transports?: string[] }[];
}

function creationOptions(json: CreationOptionsJSON): PublicKeyCredentialCreationOptions {
  return {
    ...(json as unknown as PublicKeyCredentialCreationOptions),
    challenge: fromBase64url(json.challenge),
    user: { ...json.user, id: fromBase64url(json.user.id) },
    excludeCredentials: (json.excludeCredentials ?? []).map((credential) => ({
      ...credential,
      id: fromBase64url(credential.id),
      type: 'public-key' as const,
      transports: credential.transports as AuthenticatorTransport[] | undefined,
    })),
  };
}

function requestOptions(json: RequestOptionsJSON): PublicKeyCredentialRequestOptions {
  return {
    ...(json as unknown as PublicKeyCredentialRequestOptions),
    challenge: fromBase64url(json.challenge),
    allowCredentials: (json.allowCredentials ?? []).map((credential) => ({
      ...credential,
      id: fromBase64url(credential.id),
      type: 'public-key' as const,
      transports: credential.transports as AuthenticatorTransport[] | undefined,
    })),
  };
}

/** Die Antwort des Authenticators in der Form, die der Server erwartet. */
function registrationJson(credential: PublicKeyCredential): unknown {
  const response = credential.response as AuthenticatorAttestationResponse;
  return {
    id: credential.id,
    rawId: toBase64url(credential.rawId),
    type: credential.type,
    clientExtensionResults: credential.getClientExtensionResults(),
    authenticatorAttachment: credential.authenticatorAttachment ?? undefined,
    response: {
      clientDataJSON: toBase64url(response.clientDataJSON),
      attestationObject: toBase64url(response.attestationObject),
      // getTransports() gibt es nicht ueberall; ohne sie bleibt die Spalte leer,
      // und der Login funktioniert trotzdem (sie ist nur ein Hinweis fuer den
      // Browser, wo er suchen soll).
      transports:
        typeof response.getTransports === 'function' ? response.getTransports() : undefined,
    },
  };
}

function authenticationJson(credential: PublicKeyCredential): unknown {
  const response = credential.response as AuthenticatorAssertionResponse;
  return {
    id: credential.id,
    rawId: toBase64url(credential.rawId),
    type: credential.type,
    clientExtensionResults: credential.getClientExtensionResults(),
    authenticatorAttachment: credential.authenticatorAttachment ?? undefined,
    response: {
      clientDataJSON: toBase64url(response.clientDataJSON),
      authenticatorData: toBase64url(response.authenticatorData),
      signature: toBase64url(response.signature),
      userHandle: response.userHandle === null ? undefined : toBase64url(response.userHandle),
    },
  };
}
