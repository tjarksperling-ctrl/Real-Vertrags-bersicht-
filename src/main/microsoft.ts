/**
 * Microsoft-Anmeldung und Graph (M5b): Outlook-Versand, später Copilot (KI-Import).
 * - Anmeldung über den Browser (MSAL, öffentlicher Client, Rückleitung auf http://localhost) – die App sieht kein Passwort.
 * - Anmeldedaten (Token) verschlüsselt mit dem Schlüsselbund des Betriebssystems (safeStorage) im Benutzerprofil.
 * - Zugang der Agentur (Anwendungs-ID + Verzeichnis-ID aus Entra ID): Umgebung → gemeinsamer Ordner → Benutzerprofil.
 * - VTUE_MS_DEMO=1: Vorführmodus ohne Netz (Screenshots/Tests).
 */
import { app, safeStorage, shell } from 'electron';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PublicClientApplication, type AccountInfo, type ICachePlugin, type TokenCacheContext } from '@azure/msal-node';
import type { MsKonto, MsZugang } from '../shared/api';
import { graphNachricht, MAX_ANHANG, type MailAuftrag } from '../shared/microsoft/mail';
import { festerZugang, GUID } from '../shared/microsoft/agentur';
import { graphTermin, type TerminKontext } from '../shared/microsoft/kalender';
import { datenAusMicrosoft, hatCopilotLizenz, type EinrichtungDaten, type LizenzDetail, type MsIch } from '../shared/hilfe/einrichtung';
import type { Aufgabe } from '../shared/modell/typen';
import { aktuelleAblage } from './ablage-ipc';
import { sicherSchreiben } from './ablage';
import { fehlerMerken } from './diagnose';

export const GRAPH = 'https://graph.microsoft.com';
export const SCOPES_OUTLOOK = ['User.Read', 'Mail.Send', 'Mail.ReadWrite', 'People.Read'];
/** Aufgaben → „Erinnerung im Outlook-Kalender“ (M6). */
export const SCOPES_KALENDER = ['Calendars.ReadWrite'];
/** Bei der Anmeldung (Einrichtung) gleich alle Rechte für Outlook und Kalender zustimmen lassen. */
export const SCOPES_ANMELDUNG = [...SCOPES_OUTLOOK, ...SCOPES_KALENDER];
/** Laut Microsoft braucht die Copilot-Chat-API alle diese Rechte; dazu OneDrive für die kurzzeitige Ablage der Unterlage. */
export const SCOPES_COPILOT = [
  'Files.ReadWrite',
  'Sites.Read.All',
  'Mail.Read',
  'People.Read.All',
  'OnlineMeetingTranscript.Read.All',
  'Chat.Read',
  'ChannelMessage.Read.All',
  'ExternalItem.Read.All',
];

const demo = () => process.env['VTUE_MS_DEMO'] === '1';

export class MsFehler extends Error {}

// ---------------------------------------------------------------- Zugang der Agentur

const zugangPfad = () => join(app.getPath('userData'), 'microsoft.json');

export async function zugangLesen(): Promise<MsZugang | null> {
  const env = { clientId: process.env['VTUE_MS_CLIENT'] ?? '', tenantId: process.env['VTUE_MS_TENANT'] ?? '' };
  if (GUID.test(env.clientId) && GUID.test(env.tenantId)) return env;
  const fest = festerZugang();
  if (fest) return fest;
  if (demo() && process.env['VTUE_MS_DEMO_ZUGANG'] === '0') {
    try {
      const j = JSON.parse(await readFile(zugangPfad(), 'utf8')) as MsZugang;
      if (GUID.test(j.clientId) && GUID.test(j.tenantId)) return j;
    } catch {
      /* Vorführung „Zugang fehlt“ */
    }
    return null;
  }
  if (demo()) return { clientId: '00000000-0000-0000-0000-000000000000', tenantId: '00000000-0000-0000-0000-000000000000' };
  const ag = (await aktuelleAblage().agenturLesen()) as { microsoft?: MsZugang } | null;
  if (ag?.microsoft && GUID.test(ag.microsoft.clientId) && GUID.test(ag.microsoft.tenantId)) return ag.microsoft;
  try {
    const j = JSON.parse(await readFile(zugangPfad(), 'utf8')) as MsZugang;
    if (GUID.test(j.clientId) && GUID.test(j.tenantId)) return j;
  } catch {
    /* noch nicht eingerichtet */
  }
  return null;
}

/** Anwendungs-ID + Verzeichnis-ID speichern (bei gemeinsamem Ordner für die ganze Agentur). */
export async function zugangSetzen(z: MsZugang): Promise<void> {
  const clientId = z.clientId.trim();
  const tenantId = z.tenantId.trim();
  if (!GUID.test(clientId) || !GUID.test(tenantId)) throw new MsFehler('Bitte beide IDs vollständig eintragen (Format 8-4-4-4-12 Zeichen).');
  await sicherSchreiben(zugangPfad(), JSON.stringify({ clientId, tenantId }, null, 2));
  const a = aktuelleAblage();
  if (a.gemeinsam) {
    const alt = ((await a.agenturLesen()) as Record<string, unknown> | null) ?? {};
    await a.agenturSchreiben({ ...alt, microsoft: { clientId, tenantId } });
  }
  pca = null;
}

// ---------------------------------------------------------------- Anmeldung

const cachePfad = () => join(app.getPath('userData'), 'ms-anmeldung.bin');

const cachePlugin: ICachePlugin = {
  async beforeCacheAccess(c: TokenCacheContext) {
    try {
      const b = await readFile(cachePfad());
      c.tokenCache.deserialize(safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(b) : '');
    } catch {
      /* noch keine Anmeldung */
    }
  },
  async afterCacheAccess(c: TokenCacheContext) {
    if (!c.cacheHasChanged || !safeStorage.isEncryptionAvailable()) return;
    await sicherSchreiben(cachePfad(), safeStorage.encryptString(c.tokenCache.serialize()));
  },
};

let pca: PublicClientApplication | null = null;
let pcaFuer = '';

async function client(): Promise<PublicClientApplication> {
  const z = await zugangLesen();
  if (!z) throw new MsFehler('Der Microsoft-Zugang der Agentur ist noch nicht eingerichtet (Einstellungen → Outlook).');
  const schluessel = `${z.clientId}/${z.tenantId}`;
  if (!pca || pcaFuer !== schluessel) {
    pca = new PublicClientApplication({
      auth: { clientId: z.clientId, authority: `https://login.microsoftonline.com/${z.tenantId}` },
      cache: { cachePlugin },
    });
    pcaFuer = schluessel;
  }
  return pca;
}

async function konto(): Promise<AccountInfo | null> {
  const l = await (await client()).getTokenCache().getAllAccounts();
  return l[0] ?? null;
}

const SEITE = (titel: string, text: string) =>
  `<!doctype html><meta charset="utf-8"><title>${titel}</title><body style="font-family:-apple-system,Segoe UI,sans-serif;display:grid;place-items:center;height:100vh;margin:0;background:#fbfbfd;color:#1d1d1f"><div style="text-align:center"><h2 style="font-weight:600">${titel}</h2><p style="color:#6e6e73">${text}</p></div>`;

/** Token für diese Rechte – still aus dem Speicher, sonst Anmeldung im Browser. */
export async function token(scopes: string[], interaktiv = true): Promise<string> {
  const c = await client();
  const k = await konto();
  if (k) {
    try {
      return (await c.acquireTokenSilent({ account: k, scopes })).accessToken;
    } catch {
      if (!interaktiv) throw new MsFehler('Bitte erneut bei Microsoft anmelden (Einstellungen → Outlook).');
    }
  } else if (!interaktiv) throw new MsFehler('Nicht bei Microsoft angemeldet (Einstellungen → Outlook).');
  const r = await c.acquireTokenInteractive({
    scopes,
    openBrowser: async (url) => void (await shell.openExternal(url)),
    successTemplate: SEITE('Angemeldet', 'Sie können dieses Fenster schließen und zur Vertragsübersicht zurückkehren.'),
    errorTemplate: SEITE('Anmeldung fehlgeschlagen', 'Bitte in der Vertragsübersicht erneut versuchen.'),
    ...(k ? { loginHint: k.username } : { prompt: 'select_account' }),
  });
  return r.accessToken;
}

let demoAngemeldet = process.env['VTUE_MS_DEMO_ANGEMELDET'] === '1';
const demoSeit = new Date('2026-10-14T09:12:00').toISOString();

export async function kontoInfo(): Promise<MsKonto> {
  const z = await zugangLesen();
  const fest = !!festerZugang();
  if (demo()) {
    if (!z) return { eingerichtet: false, angemeldet: false, fest };
    return demoAngemeldet
      ? { eingerichtet: true, angemeldet: true, fest, name: DEMO_ICH.displayName!, mail: DEMO_ICH.mail!, seit: demoSeit, copilot: lizenzCache }
      : { eingerichtet: true, angemeldet: false, fest };
  }
  if (!z) return { eingerichtet: false, angemeldet: false, fest };
  const k = await konto().catch(() => null);
  if (!k) return { eingerichtet: true, angemeldet: false, fest };
  const seit = (k.idTokenClaims?.['iat'] as number | undefined) ? new Date((k.idTokenClaims!['iat'] as number) * 1000).toISOString() : undefined;
  return { eingerichtet: true, angemeldet: true, fest, name: k.name ?? k.username, mail: k.username, copilot: lizenzCache, ...(seit ? { seit } : {}) };
}

export async function anmelden(): Promise<MsKonto> {
  if (demo()) {
    demoAngemeldet = true;
    return kontoInfo();
  }
  try {
    await token(SCOPES_ANMELDUNG);
  } catch (e) {
    fehlerMerken('anmeldung', e);
    throw e;
  }
  lizenzCache = null;
  return kontoInfo();
}

export async function abmelden(): Promise<void> {
  lizenzCache = null;
  if (demo()) {
    demoAngemeldet = false;
    return;
  }
  const c = await client();
  for (const k of await c.getTokenCache().getAllAccounts()) await c.getTokenCache().removeAccount(k);
}

// ---------------------------------------------------------------- Graph

export async function graph<T>(methode: string, pfad: string, scopes: string[], body?: unknown, extra: RequestInit = {}): Promise<T> {
  const t = await token(scopes, false);
  const r = await fetch(pfad.startsWith('http') ? pfad : `${GRAPH}${pfad}`, {
    method: methode,
    ...extra,
    headers: {
      Authorization: `Bearer ${t}`,
      ...(body !== undefined && !(body instanceof Uint8Array) ? { 'Content-Type': 'application/json' } : {}),
      ...(extra.headers as Record<string, string> | undefined),
    },
    ...(body !== undefined ? { body: body instanceof Uint8Array ? Buffer.from(body) : JSON.stringify(body) } : {}),
  });
  if (!r.ok) {
    let text = '';
    try {
      const j = (await r.json()) as { error?: { message?: string; code?: string } };
      text = j.error?.message ?? j.error?.code ?? '';
    } catch {
      /* kein JSON */
    }
    if (r.status === 401 || r.status === 403) throw new MsFehler(`Microsoft verweigert den Zugriff (${r.status}). ${text} – Rechte in Entra ID und Administratorzustimmung prüfen.`);
    throw new MsFehler(`Microsoft meldet einen Fehler (${r.status}). ${text}`.trim());
  }
  if (r.status === 202 || r.status === 204) return undefined as T;
  return (await r.json()) as T;
}

// ---------------------------------------------------------------- Outlook

export interface MailErgebnis {
  ok: boolean;
  fehler?: string;
  /** Entwurf: in Outlook geöffnet. */
  geoeffnet?: boolean;
}

export async function mailSenden(m: MailAuftrag): Promise<MailErgebnis> {
  if (!m.an.length) return { ok: false, fehler: 'Bitte einen Empfänger eintragen.' };
  if (m.anhang && m.anhang.daten.length > MAX_ANHANG) return { ok: false, fehler: 'Das PDF ist größer als 3 MB und kann so nicht angehängt werden.' };
  if (demo()) return { ok: true, ...(m.entwurf ? { geoeffnet: true } : {}) };
  try {
    const nachricht = graphNachricht(m);
    if (m.entwurf) {
      const e = await graph<{ webLink?: string }>('POST', '/v1.0/me/messages', SCOPES_OUTLOOK, nachricht);
      if (e.webLink) await shell.openExternal(e.webLink);
      return { ok: true, geoeffnet: !!e.webLink };
    }
    await graph('POST', '/v1.0/me/sendMail', SCOPES_OUTLOOK, { message: nachricht, saveToSentItems: true });
    return { ok: true };
  } catch (e) {
    fehlerMerken('outlook', e);
    return { ok: false, fehler: e instanceof Error ? e.message : String(e) };
  }
}

/** Vorschläge für „An“ aus den Outlook-Kontakten (People-API). */
export async function kontakteSuchen(q: string): Promise<{ name: string; mail: string }[]> {
  const s = q.trim();
  if (s.length < 2) return [];
  if (demo())
    return [
      { name: 'Familie Berger', mail: 'berger.familie@example.de' },
      { name: 'Bernd Bergmann', mail: 'b.bergmann@example.de' },
    ].filter((k) => `${k.name} ${k.mail}`.toLowerCase().includes(s.toLowerCase()));
  try {
    const r = await graph<{ value: { displayName?: string; scoredEmailAddresses?: { address?: string }[] }[] }>(
      'GET',
      `/v1.0/me/people?$search=${encodeURIComponent(`"${s.replace(/"/g, '')}"`)}&$top=6&$select=displayName,scoredEmailAddresses`,
      SCOPES_OUTLOOK,
    );
    return r.value
      .map((p) => ({ name: p.displayName ?? '', mail: p.scoredEmailAddresses?.[0]?.address ?? '' }))
      .filter((p) => p.mail);
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------- M6: Einrichtung, Lizenz, Kalender

/** Vorführmodus: Person aus den Mockups; VTUE_MS_DEMO_COPILOT=0 → ohne Copilot-Lizenz (Sabine K.). */
const demoOhneCopilot = () => process.env['VTUE_MS_DEMO_COPILOT'] === '0';
const DEMO_ICH: MsIch = demoOhneCopilot()
  ? { displayName: 'Sabine Krüger', mail: 's.krueger@agentur-muster.de' }
  : { displayName: 'Tjark Sperling', mail: 't.sperling@agentur-muster.de' };

/** null = noch nicht geprüft. */
let lizenzCache: boolean | null = null;

/** Hat die angemeldete Person „Microsoft 365 Copilot“? (Graph /me/licenseDetails, Recht User.Read) */
export async function copilotLizenz(): Promise<{ lizenz: boolean | null; fehler?: string }> {
  if (demo()) {
    if (!demoAngemeldet) return { lizenz: null, fehler: 'Nicht bei Microsoft angemeldet.' };
    await new Promise((r) => setTimeout(r, 300));
    lizenzCache = !demoOhneCopilot();
    return { lizenz: lizenzCache };
  }
  try {
    const r = await graph<{ value: LizenzDetail[] }>('GET', '/v1.0/me/licenseDetails', SCOPES_OUTLOOK);
    lizenzCache = hatCopilotLizenz(r.value ?? []);
    return { lizenz: lizenzCache };
  } catch (e) {
    fehlerMerken('lizenz', e);
    return { lizenz: null, fehler: e instanceof Error ? e.message : String(e) };
  }
}

/** Name, E-Mail und Agentur aus Microsoft für „Ihre Daten“. */
export async function einrichtungsDaten(): Promise<EinrichtungDaten | null> {
  if (demo()) return demoAngemeldet ? datenAusMicrosoft(DEMO_ICH, { displayName: 'Agentur Muster GmbH' }) : null;
  try {
    const ich = await graph<MsIch>('GET', '/v1.0/me?$select=displayName,givenName,surname,mail,userPrincipalName,companyName', SCOPES_OUTLOOK);
    const org = await graph<{ value: { displayName?: string }[] }>('GET', '/v1.0/organization?$select=displayName', SCOPES_OUTLOOK).catch(() => ({ value: [] }));
    return datenAusMicrosoft(ich, org.value[0] ?? null);
  } catch (e) {
    fehlerMerken('anmeldung', e);
    return null;
  }
}

/** Kalendertermin für eine Aufgabe anlegen bzw. ändern. Liefert die Event-Id. */
export async function terminSetzen(a: Pick<Aufgabe, 'text' | 'faellig'>, k: TerminKontext, id?: string): Promise<{ id?: string; fehler?: string }> {
  try {
    const termin = graphTermin(a, k);
    if (demo()) return { id: id ?? `demo-${Date.now()}` };
    await token(SCOPES_KALENDER, true); // beim ersten Mal: Zustimmung für den Kalender
    if (id) {
      try {
        await graph('PATCH', `/v1.0/me/events/${encodeURIComponent(id)}`, SCOPES_KALENDER, termin);
        return { id };
      } catch (e) {
        // Nur wenn der Termin fehlt (in Outlook gelöscht oder aus dem Kalender einer anderen Person) neu anlegen –
        // bei anderen Fehlern (z. B. offline, zu viele Anfragen) nicht, sonst entstehen doppelte Termine.
        if (!/\((400|404)\)/.test(e instanceof Error ? e.message : '')) throw e;
      }
    }
    const e = await graph<{ id: string }>('POST', '/v1.0/me/events', SCOPES_KALENDER, termin);
    return { id: e.id };
  } catch (e) {
    fehlerMerken('kalender', e);
    return { fehler: e instanceof Error ? e.message : String(e) };
  }
}

export async function terminLoeschen(id: string): Promise<void> {
  if (demo()) return;
  try {
    await graph('DELETE', `/v1.0/me/events/${encodeURIComponent(id)}`, SCOPES_KALENDER);
  } catch (e) {
    // schon gelöscht (404) ist kein Fehler
    if (!/\(404\)/.test(e instanceof Error ? e.message : '')) fehlerMerken('kalender', e);
  }
}
