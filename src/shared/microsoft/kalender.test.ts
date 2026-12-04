import { describe, expect, it } from 'vitest';
import { festerZugang } from './agentur';
import { graphTermin, terminAktion } from './kalender';
import type { Aufgabe } from '../modell/typen';

const a = (teil: Partial<Aufgabe> = {}): Aufgabe => ({ id: '1', text: 'Kfz-Angebot senden', faellig: '2026-12-10', erledigt: false, outlookErinnerung: true, ...teil });

describe('Fester Microsoft-Zugang', () => {
  it('leer → null, gültig → Werte', () => {
    expect(festerZugang('', '')).toBeNull();
    expect(festerZugang('abc', '00000000-0000-0000-0000-000000000000')).toBeNull();
    expect(festerZugang(' 11111111-2222-3333-4444-555555555555 ', '00000000-0000-0000-0000-000000000000')).toEqual({
      clientId: '11111111-2222-3333-4444-555555555555',
      tenantId: '00000000-0000-0000-0000-000000000000',
    });
  });
});

describe('Kalender-Erinnerung', () => {
  it('Termin am Fälligkeitstag 9:00–9:15 mit Erinnerung', () => {
    const t = graphTermin(a(), { kunde: 'Familie <Berger>', uebersicht: 'Jahresgespräch 2026' });
    expect(t).toMatchObject({
      subject: 'Aufgabe: Kfz-Angebot senden – Familie <Berger>',
      start: { dateTime: '2026-12-10T09:00:00', timeZone: 'Europe/Berlin' },
      end: { dateTime: '2026-12-10T09:15:00', timeZone: 'Europe/Berlin' },
      isReminderOn: true,
      showAs: 'free',
    });
    expect((t['body'] as { content: string }).content).toContain('Familie &lt;Berger&gt;');
  });
  it('ohne Datum: verständlicher Fehler', () => {
    expect(() => graphTermin(a({ faellig: null }))).toThrow(/Fälligkeitsdatum/);
  });
  it('Aktion je Änderung', () => {
    expect(terminAktion(undefined, a())).toBe('anlegen');
    expect(terminAktion(undefined, a({ outlookErinnerung: false }))).toBe('nichts');
    expect(terminAktion(undefined, a({ faellig: null }))).toBe('nichts');
    const mit = a({ outlookTerminId: 'E1' });
    expect(terminAktion(mit, mit)).toBe('nichts');
    expect(terminAktion(mit, a({ outlookTerminId: 'E1', faellig: '2026-12-17' }))).toBe('aendern');
    expect(terminAktion(mit, a({ outlookTerminId: 'E1', text: 'Neu' }))).toBe('aendern');
    expect(terminAktion(mit, a({ outlookTerminId: 'E1', erledigt: true }))).toBe('loeschen');
    expect(terminAktion(mit, a({ outlookTerminId: 'E1', outlookErinnerung: false }))).toBe('loeschen');
    expect(terminAktion(mit, undefined)).toBe('loeschen');
  });
});
