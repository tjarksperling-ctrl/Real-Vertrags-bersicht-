/**
 * Einführung (M6 B): 12 Schritte mit Hervorhebung in der echten App. Reine Daten + Zustandslogik.
 * Ziel-Elemente tragen in der Oberfläche `data-tour="<ziel>"`.
 */

/** Wo die App stehen muss, damit das Ziel sichtbar ist. */
export type TourOrt = 'start' | 'kundenakte' | 'aktuell' | 'neu';

export interface TourSchritt {
  id: string;
  titel: string;
  text: string;
  ziel: string;
  ort: TourOrt;
  /** Hilfethema mit mehr Text. */
  thema?: string;
}

export const TOUR_SCHRITTE: TourSchritt[] = [
  { id: 'neuer-kunde', ort: 'start', ziel: 'neuer-kunde', thema: 'kunde-anlegen', titel: 'Neuen Kunden anlegen', text: 'Hier beginnt alles: Name eintragen und wählen, ob die erste Übersicht leer, mit Vorlage oder mit Unterlagen startet.' },
  { id: 'kundenakte', ort: 'kundenakte', ziel: 'akte-uebersichten', thema: 'kundenakte', titel: 'Die Kundenakte', text: 'Ein Klick auf einen Kunden zeigt alle seine Vertragsübersichten über die Jahre. „Neue Vertragsübersicht“ legt die nächste an.' },
  { id: 'aktuell-neu', ort: 'aktuell', ziel: 'ansicht', thema: 'aktuell-neu', titel: '„Aktuell“ und „Neu“', text: '„Aktuell“ zeigt, was der Kunde heute hat, „Neu“ Ihren Vorschlag. Änderungen sind blau markiert, die Ersparnis rechnet die App selbst.' },
  { id: 'bereiche', ort: 'aktuell', ziel: 'bereichsleiste', thema: 'bereiche', titel: 'Die vier Bereiche', text: 'Das Kästchen schaltet einen Bereich ab – er zählt dann nicht zum Gesamtbetrag und fehlt im PDF. Ein Klick auf den Namen zeigt nur diesen Bereich.' },
  { id: 'untergruppen', ort: 'aktuell', ziel: 'erste-ug', thema: 'untergruppen', titel: 'Untergruppen und Verträge', text: 'Einfach anklicken und tippen. Enter springt in die nächste Zeile, „+ Vertrag“ fügt hinzu, Strg Z macht rückgängig.' },
  { id: 'ziehen', ort: 'aktuell', ziel: 'griff', thema: 'untergruppen', titel: 'Sortieren per Drag & Drop', text: 'Am Griff ziehen, um Untergruppen und Verträge umzusortieren – Verträge auch in eine andere Untergruppe.' },
  { id: 'sync', ort: 'aktuell', ziel: 'sync', thema: 'sync', titel: '„In Neu übernehmen“', text: 'Ist der Schalter an, landet jede Änderung in „Aktuell“ auch in „Neu“. Aus: „Neu“ bleibt, wie es ist.' },
  { id: 'vorteile', ort: 'neu', ziel: 'vorteile', thema: 'vorteile', titel: 'Vorteile und Ersparnis', text: 'In „Neu“ stehen unten der Gesamtbetrag und die Vorteile. Die Ersparnis pro Monat und Jahr rechnet die App automatisch.' },
  { id: 'pdf', ort: 'aktuell', ziel: 'pdf', thema: 'pdf', titel: 'PDF erstellen und per Outlook senden', text: 'Hier entsteht das PDF – für „Aktuell“, „Neu“ oder beide. Mit „Per E-Mail senden“ geht es direkt über Ihr Outlook an den Kunden.' },
  { id: 'aufgaben', ort: 'aktuell', ziel: 'aufgaben', thema: 'aufgaben', titel: 'Aufgaben mit Erinnerung', text: 'Aufgaben gehören zur Übersicht. Mit „In Outlook-Kalender“ erinnert Sie Outlook am Fälligkeitstag um 9:00 Uhr.' },
  { id: 'desktop', ort: 'aktuell', ziel: 'desktop', thema: 'desktop', titel: 'Stand auf dem Desktop sichern', text: 'Friert den aktuellen Stand als Datei ein, auf Wunsch mit Passwort. Doppelklick öffnet ihn wieder.' },
  { id: 'ordner', ort: 'start', ziel: 'speicherstatus', thema: 'ordner', titel: 'Gemeinsamer Ordner', text: 'Unten links sehen Sie, ob alles gespeichert und synchronisiert ist. Alle im Team arbeiten in denselben Daten – auch offline.' },
];

export type TourStatus = 'neu' | 'laeuft' | 'pausiert' | 'beendet' | 'fertig';

export interface TourStand {
  status: TourStatus;
  /** Index in TOUR_SCHRITTE. */
  schritt: number;
  uebersprungen: string[];
  /** Nur ein einzelner Schritt („In der App zeigen“) – ändert den gespeicherten Fortschritt nicht. */
  einzeln?: boolean;
}

export const TOUR_NEU: TourStand = { status: 'neu', schritt: 0, uebersprungen: [] };

const grenze = (i: number) => Math.max(0, Math.min(TOUR_SCHRITTE.length - 1, i));

export function tourLesen(roh: unknown): TourStand {
  const r = roh as Partial<TourStand> | null | undefined;
  const status: TourStatus[] = ['neu', 'laeuft', 'pausiert', 'beendet', 'fertig'];
  if (!r || !status.includes(r.status as TourStatus)) return { ...TOUR_NEU };
  return {
    status: r.status as TourStatus,
    schritt: grenze(Number.isFinite(r.schritt) ? Number(r.schritt) : 0),
    uebersprungen: Array.isArray(r.uebersprungen) ? r.uebersprungen.filter((x): x is string => typeof x === 'string') : [],
  };
}

/** Starten: „neu“ beginnt vorn, pausiert setzt fort, `vonVorn` beginnt immer neu. */
export function tourStarten(s: TourStand, vonVorn = false): TourStand {
  if (vonVorn || s.status === 'fertig' || s.status === 'beendet' || s.status === 'neu') return { status: 'laeuft', schritt: 0, uebersprungen: [] };
  return { ...s, status: 'laeuft' };
}

/** Einzelnen Schritt zeigen (Hilfe → „In der App zeigen“). */
export function tourEinzeln(schrittId: string): TourStand | null {
  const i = TOUR_SCHRITTE.findIndex((t) => t.id === schrittId);
  return i < 0 ? null : { status: 'laeuft', schritt: i, uebersprungen: [], einzeln: true };
}

export function tourWeiter(s: TourStand): TourStand {
  if (s.einzeln) return { ...s, status: 'beendet' };
  if (s.schritt >= TOUR_SCHRITTE.length - 1) return { ...s, status: 'fertig' };
  return { ...s, schritt: s.schritt + 1 };
}

export function tourZurueck(s: TourStand): TourStand {
  if (s.einzeln) return s; // einzelner Schritt aus der Hilfe: kein Blättern (auch nicht per Pfeiltaste)
  return { ...s, schritt: grenze(s.schritt - 1) };
}

/** Schritt überspringen (z. B. Ziel gerade nicht sichtbar) – wird gemerkt. */
export function tourUeberspringen(s: TourStand): TourStand {
  const id = TOUR_SCHRITTE[s.schritt]!.id;
  const w = tourWeiter(s);
  return s.einzeln ? w : { ...w, uebersprungen: w.uebersprungen.includes(id) ? w.uebersprungen : [...w.uebersprungen, id] };
}

/** Einzelner Schritt aus der Hilfe lässt sich nicht pausieren (Esc) – er wird geschlossen. */
export const tourPausieren = (s: TourStand): TourStand => ({ ...s, status: s.einzeln ? 'beendet' : 'pausiert' });
export const tourBeenden = (s: TourStand): TourStand => ({ ...s, status: 'beendet' });

export function tourLaeuft(s: TourStand): boolean {
  return s.status === 'laeuft';
}

export function tourFortschritt(s: TourStand): { nr: number; gesamt: number; prozent: number } {
  const gesamt = TOUR_SCHRITTE.length;
  const nr = s.status === 'fertig' ? gesamt : s.schritt + 1;
  return { nr, gesamt, prozent: Math.round((nr / gesamt) * 100) };
}

/** Was gespeichert wird: ein einzelner Schritt aus der Hilfe ändert den Fortschritt nicht. */
export function tourSpeicherbar(alt: TourStand, neu: TourStand): TourStand {
  if (neu.einzeln) return alt;
  const { einzeln: _e, ...rest } = neu;
  return rest;
}

/** CSS-Selektor des Ziel-Elements. Zwei Ziele haben kein eigenes Attribut (erste Untergruppe, ihr Griff). */
export function tourSelektor(ziel: string): string {
  if (ziel === 'erste-ug') return '.bereich .ug.v1';
  if (ziel === 'griff') return '.ug.v1 .ug-kopf .grip';
  return `[data-tour="${ziel.replace(/[^a-z0-9-]/gi, '')}"]`;
}

/** Position der Sprechblase: unter dem Ziel, sonst darüber; waagerecht im Fenster gehalten. */
export function blasenPosition(
  ziel: { left: number; top: number; width: number; height: number },
  fenster: { width: number; height: number },
  blase: { width: number; height: number },
  abstand = 16,
): { left: number; top: number; oben: boolean } {
  const rand = 12;
  const left = Math.max(rand, Math.min(ziel.left, fenster.width - blase.width - rand));
  const unten = ziel.top + ziel.height + abstand;
  if (unten + blase.height <= fenster.height - rand) return { left, top: unten, oben: false };
  const oben = ziel.top - abstand - blase.height;
  if (oben >= rand) return { left, top: oben, oben: true };
  return { left, top: Math.max(rand, fenster.height - blase.height - rand), oben: false };
}
