import { describe, expect, it } from 'vitest';
import { HILFE_GRUPPEN, HILFE_THEMEN, fettTeile, themaNach, themaText } from './themen';
import { TOUR_SCHRITTE } from './einfuehrung';
import { hilfeSuchen, markieren, normal } from './suche';

describe('Hilfethemen', () => {
  it('Ids eindeutig, Gruppen gültig, Verweise auf Einführungsschritte existieren', () => {
    const ids = HILFE_THEMEN.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of HILFE_THEMEN) {
      expect(HILFE_GRUPPEN).toContain(t.gruppe);
      expect(t.text.length).toBeGreaterThan(0);
      if (t.zeigen) expect(TOUR_SCHRITTE.some((s) => s.id === t.zeigen)).toBe(true);
      if (t.bild) expect(t.bild).toMatch(/^[a-z-]+\.jpg$/);
    }
  });
  it('jeder Einführungsschritt verweist auf ein vorhandenes Thema', () => {
    for (const s of TOUR_SCHRITTE) if (s.thema) expect(themaNach(s.thema)).toBeDefined();
  });
  it('fettTeile trennt **fett**', () => {
    expect(fettTeile('a **b** c')).toEqual([
      { t: 'a ', fett: false },
      { t: 'b', fett: true },
      { t: ' c', fett: false },
    ]);
    expect(fettTeile('ohne')).toEqual([{ t: 'ohne', fett: false }]);
  });
  it('themaText ohne Sternchen', () => {
    expect(themaText(themaNach('outlook')!)).not.toContain('**');
  });
});

describe('Suche', () => {
  it('normalisiert Umlaute und Satzzeichen', () => {
    expect(normal('„Übernehmen“ – Straße!')).toBe('uebernehmen strasse');
  });
  it('findet nach Titel vor Text und unscharf bei Umlauten', () => {
    const t = hilfeSuchen('senden');
    expect(t[0]!.thema.id).toBe('outlook');
    expect(hilfeSuchen('uebernehmen').map((x) => x.thema.id)).toContain('sync');
    expect(hilfeSuchen('Kalender Erinnerung')[0]!.thema.id).toBe('aufgaben');
  });
  it('alle Wörter müssen passen, leere Suche liefert nichts', () => {
    expect(hilfeSuchen('kalender xylophon')).toEqual([]);
    expect(hilfeSuchen('  ')).toEqual([]);
  });
  it('markieren findet auch Umlaut-Schreibweisen im Original', () => {
    expect(markieren('In Neu übernehmen', 'uebernehmen')).toEqual([
      { t: 'In Neu ', mark: false },
      { t: 'übernehmen', mark: true },
    ]);
    expect(markieren('PDF senden und Senden', 'senden').filter((x) => x.mark).length).toBe(2);
    expect(markieren('abc', '')).toEqual([{ t: 'abc', mark: false }]);
  });
});
