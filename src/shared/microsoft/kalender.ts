/**
 * Aufgaben → „Erinnerung im Outlook-Kalender“ (Bild 9 v1, M6 Aufgabe 4): Termin am Fälligkeitstag um 9:00 Uhr
 * (15 Minuten, Erinnerung zur Startzeit, als „frei“ markiert). Reine Logik: Graph-Termin und was zu tun ist.
 */
import type { Aufgabe } from '../modell/typen';

export const TERMIN_UHRZEIT = '09:00';
export const TERMIN_DAUER_MIN = 15;

export interface TerminKontext {
  kunde?: string;
  uebersicht?: string;
}

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Graph-Event (POST /me/events bzw. PATCH /me/events/{id}). */
export function graphTermin(a: Pick<Aufgabe, 'text' | 'faellig'>, k: TerminKontext = {}): Record<string, unknown> {
  if (!a.faellig) throw new Error('Für eine Erinnerung im Kalender braucht die Aufgabe ein Fälligkeitsdatum.');
  const [h, m] = TERMIN_UHRZEIT.split(':').map(Number) as [number, number];
  const ende = h * 60 + m + TERMIN_DAUER_MIN;
  const zeit = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}:00`;
  const betreff = `Aufgabe: ${a.text.trim()}${k.kunde ? ` – ${k.kunde}` : ''}`;
  const zeilen = ['Erinnerung aus der Vertragsübersicht.', k.kunde ? `Kunde: ${k.kunde}` : '', k.uebersicht ? `Übersicht: ${k.uebersicht}` : ''].filter(Boolean);
  return {
    subject: betreff.slice(0, 250),
    body: { contentType: 'HTML', content: zeilen.map((z) => `<p>${esc(z)}</p>`).join('') },
    start: { dateTime: `${a.faellig}T${zeit(h * 60 + m)}`, timeZone: 'Europe/Berlin' },
    end: { dateTime: `${a.faellig}T${zeit(ende)}`, timeZone: 'Europe/Berlin' },
    isReminderOn: true,
    reminderMinutesBeforeStart: 0,
    showAs: 'free',
    categories: ['Vertragsübersicht'],
  };
}

export type TerminAktion = 'anlegen' | 'aendern' | 'loeschen' | 'nichts';

/** Was mit dem Kalendertermin passieren muss, wenn sich eine Aufgabe ändert (`neu` = undefined: gelöscht). */
export function terminAktion(alt: Aufgabe | undefined, neu: Aufgabe | undefined): TerminAktion {
  const hatte = !!alt?.outlookTerminId;
  const soll = !!neu && neu.outlookErinnerung && !!neu.faellig && !neu.erledigt;
  if (!soll) return hatte ? 'loeschen' : 'nichts';
  if (!hatte) return 'anlegen';
  return alt!.faellig !== neu!.faellig || alt!.text !== neu!.text ? 'aendern' : 'nichts';
}
