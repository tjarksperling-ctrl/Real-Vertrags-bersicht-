import { describe, expect, it } from 'vitest';
import {
  TOUR_NEU,
  TOUR_SCHRITTE,
  tourBeenden,
  tourSelektor,
  blasenPosition,
  tourEinzeln,
  tourFortschritt,
  tourLesen,
  tourPausieren,
  tourSpeicherbar,
  tourStarten,
  tourUeberspringen,
  tourWeiter,
  tourZurueck,
} from './einfuehrung';

describe('Einführung', () => {
  it('hat 12 Schritte mit eindeutigen Ids und Zielen', () => {
    expect(TOUR_SCHRITTE).toHaveLength(12);
    expect(new Set(TOUR_SCHRITTE.map((s) => s.id)).size).toBe(12);
  });
  it('Starten, Weiter, Zurück, Fertig', () => {
    let s = tourStarten(TOUR_NEU);
    expect(s).toMatchObject({ status: 'laeuft', schritt: 0 });
    s = tourZurueck(s);
    expect(s.schritt).toBe(0);
    for (let i = 0; i < 11; i++) s = tourWeiter(s);
    expect(s.schritt).toBe(11);
    expect(tourFortschritt(s)).toEqual({ nr: 12, gesamt: 12, prozent: 100 });
    s = tourWeiter(s);
    expect(s.status).toBe('fertig');
  });
  it('Pausieren merkt den Schritt, Fortsetzen macht dort weiter', () => {
    let s = tourWeiter(tourWeiter(tourStarten(TOUR_NEU)));
    s = tourPausieren(s);
    expect(s).toMatchObject({ status: 'pausiert', schritt: 2 });
    expect(tourStarten(s)).toMatchObject({ status: 'laeuft', schritt: 2 });
    expect(tourStarten(s, true)).toMatchObject({ status: 'laeuft', schritt: 0 });
  });
  it('Beenden und danach neu starten beginnt vorn', () => {
    const s = tourBeenden(tourWeiter(tourStarten(TOUR_NEU)));
    expect(s.status).toBe('beendet');
    expect(tourStarten(s).schritt).toBe(0);
  });
  it('Überspringen merkt den Schritt einmal', () => {
    let s = tourUeberspringen(tourStarten(TOUR_NEU));
    expect(s).toMatchObject({ schritt: 1, uebersprungen: ['neuer-kunde'] });
    s = tourUeberspringen(tourZurueck(s));
    expect(s.uebersprungen).toEqual(['neuer-kunde']);
  });
  it('Einzelner Schritt aus der Hilfe ändert den gespeicherten Fortschritt nicht', () => {
    const gespeichert = tourPausieren(tourWeiter(tourStarten(TOUR_NEU)));
    const e = tourEinzeln('pdf')!;
    expect(e).toMatchObject({ schritt: 8, einzeln: true });
    expect(tourWeiter(e).status).toBe('beendet');
    expect(tourSpeicherbar(gespeichert, e)).toBe(gespeichert);
    expect(tourEinzeln('gibtsnicht')).toBeNull();
    // Pfeiltaste links / Esc: kein Blättern, kein „pausiert“-Chip für einen Einzelschritt
    expect(tourZurueck(e)).toBe(e);
    expect(tourPausieren(e)).toMatchObject({ status: 'beendet', einzeln: true });
    expect(tourSpeicherbar(gespeichert, tourPausieren(e))).toBe(gespeichert);
    expect(tourSpeicherbar(gespeichert, tourWeiter(gespeichert))).not.toHaveProperty('einzeln');
  });
  it('tourLesen ist robust gegen kaputte Daten', () => {
    expect(tourLesen(null)).toEqual(TOUR_NEU);
    expect(tourLesen({ status: 'quatsch' })).toEqual(TOUR_NEU);
    expect(tourLesen({ status: 'pausiert', schritt: 99, uebersprungen: ['a', 3] })).toEqual({ status: 'pausiert', schritt: 11, uebersprungen: ['a'] });
  });
});

describe('tourSelektor und blasenPosition', () => {
  it('liefert Attribut-Selektoren und die beiden Sonderziele', () => {
    expect(tourSelektor('pdf')).toBe('[data-tour="pdf"]');
    expect(tourSelektor('erste-ug')).toBe('.bereich .ug.v1');
    expect(tourSelektor('griff')).toBe('.ug.v1 .ug-kopf .grip');
    expect(tourSelektor('a"]b')).toBe('[data-tour="ab"]');
  });
  it('setzt die Blase unter das Ziel, sonst darüber, und hält sie im Fenster', () => {
    const f = { width: 1000, height: 700 };
    const b = { width: 400, height: 200 };
    expect(blasenPosition({ left: 100, top: 50, width: 80, height: 30 }, f, b)).toEqual({ left: 100, top: 96, oben: false });
    expect(blasenPosition({ left: 900, top: 600, width: 80, height: 30 }, f, b)).toEqual({ left: 588, top: 384, oben: true });
    expect(blasenPosition({ left: 0, top: 100, width: 80, height: 560 }, f, b).top).toBe(488);
  });
});
