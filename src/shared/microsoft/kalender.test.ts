import { describe, expect, it } from 'vitest';
import { festerZugang } from './agentur';
import { graphTermin, istMeineAufgabe, terminAbgleich, terminAktion } from './kalender';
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
    const art = (alt: Aufgabe | undefined, neu: Aufgabe | undefined, ich = 'Tjark S.') => terminAktion(alt, neu, ich).art;
    expect(art(undefined, a())).toBe('anlegen');
    expect(art(undefined, a({ outlookErinnerung: false }))).toBe('nichts');
    expect(art(undefined, a({ faellig: null }))).toBe('nichts');
    const mit = a({ outlookTerminId: 'E1' });
    expect(art(mit, mit)).toBe('nichts');
    expect(art(mit, a({ outlookTerminId: 'E1', faellig: '2026-12-17' }))).toBe('aendern');
    expect(art(mit, a({ outlookTerminId: 'E1', text: 'Neu' }))).toBe('aendern');
    expect(terminAktion(mit, a({ outlookTerminId: 'E1', erledigt: true }), 'Tjark S.')).toEqual({ art: 'loeschen', id: 'E1' });
    expect(art(mit, a({ outlookTerminId: 'E1', outlookErinnerung: false }))).toBe('loeschen');
    expect(art(mit, undefined)).toBe('loeschen');
    // nach dem Eintragen der Id: nichts mehr zu tun
    expect(art(a(), a({ outlookTerminId: 'E1' }))).toBe('nichts');
  });
  it('nur die zuständige Person verwaltet den Termin', () => {
    expect(istMeineAufgabe({ zustaendig: 'Tjark S.' }, 'Tjark S.')).toBe(true);
    expect(istMeineAufgabe({ zustaendig: 'Anna K.', von: 'Tjark S.' }, 'Tjark S.')).toBe(false);
    expect(istMeineAufgabe({ von: 'Tjark S.' }, 'Tjark S.')).toBe(true);
    expect(istMeineAufgabe({}, 'Tjark S.')).toBe(true);
    const anna = a({ zustaendig: 'Anna K.' });
    expect(terminAktion(undefined, anna, 'Tjark S.').art).toBe('nichts');
    expect(terminAktion(undefined, anna, 'Anna K.').art).toBe('anlegen');
    // Zuständigkeit wechselt: Tjark löscht seinen Termin, Anna übernimmt (Anpassen → legt bei Bedarf neu an)
    const vorher = a({ zustaendig: 'Tjark S.', outlookTerminId: 'E1' });
    const nachher = a({ zustaendig: 'Anna K.', outlookTerminId: 'E1' });
    expect(terminAktion(vorher, nachher, 'Tjark S.')).toEqual({ art: 'loeschen', id: 'E1' });
    expect(terminAktion(vorher, nachher, 'Anna K.')).toEqual({ art: 'aendern', id: 'E1' });
  });
  it('Abgleich ganzer Listen', () => {
    const x = a({ id: 'x', outlookTerminId: 'E1' });
    const y = a({ id: 'y' });
    const s = terminAbgleich([x], [{ ...x, erledigt: true }, y], 'Tjark S.');
    expect(s.map((t) => [t.art, t.aufgabe.id, t.id, t.idEntfernen])).toEqual([
      ['loeschen', 'x', 'E1', true],
      ['anlegen', 'y', undefined, undefined],
    ]);
    expect(terminAbgleich([x], [], 'Tjark S.')).toEqual([{ art: 'loeschen', aufgabe: x, id: 'E1' }]);
    expect(terminAbgleich([x], [x], 'Tjark S.')).toEqual([]);
  });

});
