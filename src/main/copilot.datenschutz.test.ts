/**
 * Datenschutz-Nachweis (Prüfwerkzeug): Was verlässt beim Copilot-Aufruf tatsächlich den PC?
 * Alle Microsoft-Graph-Aufrufe und Uploads werden abgefangen und vollständig protokolliert.
 * Fachregeln (CLAUDE.md): Copilot-Hilfe bekommt nie Kundendaten; Unterlagen nur auswerten, nicht speichern;
 * kein Kundenname im Dateinamen; keine Websuche.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

interface Aufruf { methode: string; pfad: string; body: unknown; extra?: unknown }
const aufrufe: Aufruf[] = [];
let chatFehler: Error | null = null;
let permanentDeleteFehler = false;

vi.mock('electron', () => ({ app: { getPath: () => '/tmp' }, BrowserWindow: class {}, dialog: {} }));
vi.mock('./diagnose', () => ({ fehlerMerken: vi.fn() }));
vi.mock('./microsoft', () => {
  class MsFehler extends Error {}
  return {
    MsFehler,
    SCOPES_COPILOT: ['Copilot'],
    token: vi.fn(async () => 'token'),
    graph: vi.fn(async (methode: string, pfad: string, _scopes: string[], body?: unknown, extra?: unknown) => {
      aufrufe.push({ methode, pfad, body, extra });
      if (pfad.endsWith(':/content')) return { id: 'item-1', webUrl: 'https://onedrive.example/item-1' };
      if (pfad.endsWith(':/createUploadSession')) return { uploadUrl: 'https://upload.example/sitzung' };
      if (pfad.endsWith('/permanentDelete')) { if (permanentDeleteFehler) throw new Error('nicht erlaubt'); return undefined; }
      if (methode === 'DELETE') return undefined;
      if (pfad === '/beta/copilot/conversations') return { id: 'gespraech-1' };
      if (pfad.endsWith('/chat')) {
        if (chatFehler) throw chatFehler;
        const text = (body as { message: { text: string } }).message.text;
        return { messages: [{ text }, { text: '{"vertraege":[]}' }] };
      }
      throw new Error(`unerwarteter Aufruf ${methode} ${pfad}`);
    }),
  };
});

const { hilfeFragen, kiAuswerten } = await import('./copilot');

/** Alles, was gesendet wurde, als ein Text (Pfade, Inhalte, Kopfzeilen, Upload-Stücke). */
const gesendet = (extraTexte: string[] = []) =>
  JSON.stringify(aufrufe.map((a) => [a.methode, a.pfad, a.body instanceof Uint8Array ? '<Datei>' : a.body, a.extra])) + extraTexte.join('\n');

beforeEach(() => {
  aufrufe.length = 0;
  chatFehler = null;
  permanentDeleteFehler = false;
  delete process.env['VTUE_MS_DEMO'];
});
afterEach(() => vi.unstubAllGlobals());

describe('Datenschutz: Copilot-Hilfe', () => {
  it('sendet nur Hilfetexte und die bereinigte Frage – keine E-Mail, IBAN, Telefonnummer, Beträge, keine Zusatzfelder', async () => {
    const r = await hilfeFragen({
      frage: 'Frau Muster (anna.muster@example.de, DE89 3704 0044 0532 0130 00, 0171 2345678) zahlt 1.234,56 € – wie lege ich das an?',
      schritt: 'daten',
      // falls die Oberfläche je mehr mitschickt: darf nie gesendet werden
      ...({ kunde: 'Max Mustermann', uebersicht: { aktuell: 'Hausrat 145,20 €' } } as object),
    });
    expect(r.ok).toBe(true);
    const t = gesendet();
    for (const verboten of ['anna.muster@example.de', 'DE89', '0532', '0171', '2345678', '1.234,56', 'Max Mustermann', 'Hausrat 145,20']) {
      expect(t, `„${verboten}“ wurde an Copilot gesendet`).not.toContain(verboten);
    }
    expect(t).toContain('[E-Mail]');
    expect(t).toContain('[IBAN]');
  });

  it('ohne Datei und ohne Websuche', async () => {
    await hilfeFragen({ frage: 'Wie erstelle ich ein PDF?' });
    const chat = aufrufe.find((a) => a.pfad.endsWith('/chat'))!.body as { contextualResources: { files?: unknown; webContext: { isWebEnabled: boolean } } };
    expect(chat.contextualResources.files).toBeUndefined();
    expect(chat.contextualResources.webContext.isWebEnabled).toBe(false);
    expect(aufrufe.some((a) => a.pfad.includes('/drive/'))).toBe(false);
  });

  it('kürzt lange Fragen (keine eingefügten Dokumente)', async () => {
    await hilfeFragen({ frage: 'x '.repeat(5000) });
    const text = (aufrufe.find((a) => a.pfad.endsWith('/chat'))!.body as { message: { text: string } }).message.text;
    expect(text.split('--- Frage\n')[1]!.length).toBeLessThanOrEqual(400);
  });
});

describe('Datenschutz: KI-Import (Unterlagen)', () => {
  const datei = (groesse = 1000) => ({ name: 'Max Mustermann – Allianz Vertrag 4711-0815.pdf', daten: new Uint8Array(groesse).fill(7) });

  it('Dateiname mit Kundenname wird nie gesendet; Upload unter Zufallsnamen; keine Websuche', async () => {
    const r = await kiAuswerten(datei());
    expect(r.ok).toBe(true);
    const t = gesendet();
    for (const verboten of ['Mustermann', 'Allianz', '4711-0815']) expect(t).not.toContain(verboten);
    const upload = aufrufe.find((a) => a.pfad.endsWith(':/content'))!;
    expect(upload.pfad).toMatch(/\/[0-9a-f-]{36}\.pdf:\/content$/);
    const chat = aufrufe.find((a) => a.pfad.endsWith('/chat'))!.body as { contextualResources: { webContext: { isWebEnabled: boolean } } };
    expect(chat.contextualResources.webContext.isWebEnabled).toBe(false);
  });

  it('Unterlage wird danach endgültig gelöscht – auch wenn Copilot scheitert', async () => {
    await kiAuswerten(datei());
    expect(aufrufe.at(-1)!.pfad).toBe('/v1.0/me/drive/items/item-1/permanentDelete');
    aufrufe.length = 0;
    chatFehler = new Error('503 Service Unavailable');
    const r = await kiAuswerten(datei());
    expect(r.ok).toBe(false);
    expect(aufrufe.at(-1)!.pfad).toBe('/v1.0/me/drive/items/item-1/permanentDelete');
  });

  it('kann nicht endgültig gelöscht werden → wenigstens normal löschen', async () => {
    permanentDeleteFehler = true;
    await kiAuswerten(datei());
    expect(aufrufe.at(-1)).toMatchObject({ methode: 'DELETE', pfad: '/v1.0/me/drive/items/item-1' });
  });

  it('große Scans (Upload in Stücken): ebenfalls ohne Dateinamen, danach gelöscht', async () => {
    const stuecke: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
      stuecke.push(`${url} ${JSON.stringify(init.headers)}`);
      const ende = /bytes \d+-(\d+)\/(\d+)/.exec(String((init.headers as Record<string, string>)['Content-Range']))!;
      const fertig = Number(ende[1]) + 1 === Number(ende[2]);
      return { ok: true, status: fertig ? 201 : 202, json: async () => ({ id: 'item-gross', webUrl: 'https://onedrive.example/item-gross' }) };
    }));
    const r = await kiAuswerten(datei(9 * 1024 * 1024));
    expect(r.ok).toBe(true);
    expect(stuecke.length).toBeGreaterThan(1);
    expect(gesendet(stuecke)).not.toContain('Mustermann');
    expect(aufrufe.at(-1)!.pfad).toBe('/v1.0/me/drive/items/item-gross/permanentDelete');
  });

  it('zu große Dateien werden gar nicht erst gesendet', async () => {
    const r = await kiAuswerten(datei(26 * 1024 * 1024));
    expect(r.ok).toBe(false);
    expect(aufrufe).toHaveLength(0);
  });
});
