import { describe, expect, it } from 'vitest';
import { copilotAuftrag, demoAntwort, frageBereinigen, kontextThemen, MAX_FRAGE } from './copilot';
import { diagnoseText, fehlerAnhaengen, fehlerBereinigen, mailKuerzen, pfadKuerzen } from './diagnose';

describe('Copilot-Fragen', () => {
  it('entfernt persönliche Daten aus der Frage und kürzt', () => {
    const f = frageBereinigen('Wie sende ich an max.muster@web.de, IBAN DE89 3704 0044 0532 0130 00, Tel 0171 1234567, Betrag 1.234,56 €?');
    expect(f).not.toMatch(/web\.de|DE89|0171|1\.234/);
    expect(f).toContain('[E-Mail]');
    expect(f).toContain('[IBAN]');
    expect(f).toContain('[Telefon]');
    expect(f).toContain('[Betrag]');
    expect(frageBereinigen('Rente 1.200 € und 85 Euro, 300 EUR')).toBe('Rente [Betrag] und [Betrag], [Betrag]');
    expect(frageBereinigen('Schritt 3 von 12')).toBe('Schritt 3 von 12');
    expect(frageBereinigen('a'.repeat(1000))).toHaveLength(MAX_FRAGE);
  });
  it('Auftrag enthält nur Hilfetexte, Regeln und die bereinigte Frage', () => {
    const a = copilotAuftrag({ frage: 'Wie sende ich das PDF per Mail an kunde@example.de?', schritt: 'ordner' });
    expect(a.text).toContain('Hilfethema „Per Outlook senden“');
    expect(a.text).toContain('Keine Websuche');
    expect(a.text).toContain('Einrichtung, Schritt „ordner“');
    expect(a.text).not.toContain('kunde@example.de');
    expect(a.themen.length).toBeLessThanOrEqual(4);
  });
  it('Kontext: geöffnetes Thema und Einführungsschritt zuerst', () => {
    expect(kontextThemen({ frage: 'xyz', thema: 'pdf', tour: 'aufgaben' }).map((t) => t.id)).toEqual(['pdf', 'aufgaben']);
  });
  it('Demo-Antwort aus der Hilfe, sonst ehrlicher Hinweis', () => {
    expect(demoAntwort({ frage: 'Kalender Erinnerung' }).themen).toEqual(['aufgaben']);
    expect(demoAntwort({ frage: 'qqq' }).themen).toEqual([]);
  });
});

describe('Diagnose', () => {
  it('kürzt E-Mail und Pfade', () => {
    expect(mailKuerzen('t.sperling@agentur.de')).toBe('t…@agentur.de');
    expect(pfadKuerzen('C:\\Users\\tsperling\\Agentur\\X')).toBe('~\\Agentur\\X');
    expect(pfadKuerzen('/Users/tjark/OneDrive')).toBe('~/OneDrive');
  });
  it('Fehler ohne Kundennamen, Dateinamen und Beträge', () => {
    const t = fehlerBereinigen('Senden an berger@web.de für Familie Berger fehlgeschlagen: Police_Berger.pdf, 1.234,56 €', ['Familie Berger', 'Al']);
    expect(t).not.toMatch(/Familie Berger|Police_Berger|1\.234|berger@web/);
    expect(t).toContain('[Kunde]');
    expect(t).toContain('[Datei].pdf');
    const n = fehlerBereinigen('Übersicht von Mustermann fehlt, Beitrag 1.200 €', ['Max Mustermann']);
    expect(n).toBe('Übersicht von [Kunde] fehlt, Beitrag [Betrag]');
  });
  it('Text enthält Version, Anmeldung, Ordner und letzte Fehler', () => {
    const t = diagnoseText(
      {
        version: '0.3.0',
        plattform: 'win32',
        zeit: '2026-12-07T09:00:00.000Z',
        microsoft: { eingerichtet: true, fest: true, angemeldet: true, mail: 't.sperling@agentur.de', copilot: false },
        ablage: { art: 'sharepoint', gemeinsam: true, online: true, wartend: 0, ordner: 'C:\\Users\\ts\\Agentur' },
        fehler: [{ zeit: '2026-12-07T08:59:00.000Z', bereich: 'outlook', text: 'Fehler 403 für Lea Nowak' }],
      },
      ['Lea Nowak'],
    );
    expect(t).toContain('Version: 0.3.0');
    expect(t).toContain('eingebaut');
    expect(t).toContain('Copilot-Lizenz: nein');
    expect(t).toContain('~\\Agentur');
    expect(t).toContain('[outlook] Fehler 403 für [Kunde]');
    expect(t).not.toContain('t.sperling@');
  });
  it('Ringpuffer ohne direkte Wiederholung', () => {
    const f = { zeit: 'x', bereich: 'a', text: 't' };
    let l = fehlerAnhaengen([], f);
    l = fehlerAnhaengen(l, f);
    expect(l).toHaveLength(1);
    for (let i = 0; i < 30; i++) l = fehlerAnhaengen(l, { ...f, text: String(i) }, 20);
    expect(l).toHaveLength(20);
  });
});
