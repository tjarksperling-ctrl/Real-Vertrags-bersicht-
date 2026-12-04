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

/**
 * Der Termin liegt im Kalender der zuständigen Person (ohne Zuständige: wer die Aufgabe angelegt hat).
 * Nur deren App legt ihn an, ändert oder löscht ihn – so entstehen im Team keine doppelten Termine.
 */
export function istMeineAufgabe(a: Pick<Aufgabe, 'zustaendig' | 'von'>, ich: string): boolean {
  if (a.zustaendig) return a.zustaendig === ich;
  return !a.von || a.von === ich;
}

/** Was mit dem Kalendertermin passieren muss, wenn sich eine Aufgabe ändert (`neu` = undefined: gelöscht). */
export function terminAktion(alt: Aufgabe | undefined, neu: Aufgabe | undefined, ich: string): { art: TerminAktion; id?: string } {
  const meinAlt = !!alt && istMeineAufgabe(alt, ich);
  const meinNeu = !!neu && istMeineAufgabe(neu, ich);
  if (!meinAlt && !meinNeu) return { art: 'nichts' };
  const soll = !!neu && meinNeu && neu.outlookErinnerung && !!neu.faellig && !neu.erledigt;
  if (!soll) {
    // Zuständigkeit abgegeben: den eigenen (alten) Termin löschen; sonst den aktuellen
    const id = meinAlt ? (alt!.outlookTerminId ?? neu?.outlookTerminId) : neu?.outlookTerminId;
    return id ? { art: 'loeschen', id } : { art: 'nichts' };
  }
  const id = neu!.outlookTerminId;
  if (!id) return { art: 'anlegen' };
  // übernommen (bisher fremder Termin) oder Text/Datum geändert → anpassen (fehlt er, legt der Hauptprozess neu an)
  if (!alt || !meinAlt || alt.faellig !== neu!.faellig || alt.text !== neu!.text) return { art: 'aendern', id };
  return { art: 'nichts' };
}

export interface TerminSchritt {
  art: Exclude<TerminAktion, 'nichts'>;
  aufgabe: Aufgabe;
  /** Termin-Id für „aendern“/„loeschen“. */
  id?: string;
  /** Nach dem Löschen die gespeicherte Termin-Id an der Aufgabe entfernen (Aufgabe besteht noch und ist meine). */
  idEntfernen?: boolean;
}

/**
 * Abgleich zweier Stände der Aufgabenliste einer Übersicht (vorher/nachher, egal ob eigene oder fremde Änderung).
 * Ergebnis: die nötigen Kalender-Schritte für diese Person.
 */
export function terminAbgleich(alt: readonly Aufgabe[], neu: readonly Aufgabe[], ich: string): TerminSchritt[] {
  const vorher = new Map(alt.map((a) => [a.id, a]));
  const nachher = new Map(neu.map((a) => [a.id, a]));
  const l: TerminSchritt[] = [];
  for (const id of new Set([...vorher.keys(), ...nachher.keys()])) {
    const a = vorher.get(id);
    const n = nachher.get(id);
    const r = terminAktion(a, n, ich);
    if (r.art === 'nichts') continue;
    const s: TerminSchritt = { art: r.art, aufgabe: (n ?? a)! };
    if (r.id) s.id = r.id;
    if (r.art === 'loeschen' && n?.outlookTerminId && istMeineAufgabe(n, ich)) s.idEntfernen = true;
    l.push(s);
  }
  return l;
}
