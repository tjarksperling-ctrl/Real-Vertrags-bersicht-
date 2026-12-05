/**
 * Invarianten-Tests (Prüfwerkzeug): Tausende zufällige Fassungen gegen die Fachregeln aus CLAUDE.md.
 *
 * Die Referenzrechnung `erwartet()` ist bewusst unabhängig von `summen.ts` geschrieben – direkt aus
 * dem Regeltext. Weicht die App ab, ist entweder die App falsch oder die Regel missverstanden;
 * beides muss geklärt werden, bevor etwas als fertig gilt.
 *
 * Fester Seed → reproduzierbar. Bei einem Fehlschlag steht der Seed in der Meldung.
 */
import { fassungSumme } from './summen';
import { vergleicheBetraege, vergleicheFassungen } from './vorteile';
import { kopiereFassung } from '../fassung/kopieren';
import { Editor, type VertragFeld, type FeldWert } from '../editor/befehle';
import { neuesDokument } from '../editor/dokument';
import { neueUebersicht } from '../modell/fabrik';
import { BEREICH_TYPEN, LEISTUNGSARTEN, ZAHLWEISEN } from '../modell/typen';
import type { Betrag, BereichTyp, Fassung, Uebersicht, Untergruppe, VertragJeTyp, Zahlweise } from '../modell/typen';

// ---------------------------------------------------------------- Zufall (deterministisch)

function zufall(seed: number) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const ganz = (min: number, max: number) => min + Math.floor(r() * (max - min + 1));
  const aus = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!;
  /** Betrag in Cent: oft „krumm“ (Rundungsfälle), manchmal leer, manchmal 0. */
  const betrag = (negativErlaubt = false): Betrag => {
    const x = r();
    if (x < 0.15) return null;
    if (x < 0.2) return 0;
    const b = r() < 0.3 ? ganz(1, 99) : ganz(1, 5_000_00);
    return negativErlaubt && r() < 0.2 ? -b : b;
  };
  return { r, ganz, aus, betrag };
}
type Zufall = ReturnType<typeof zufall>;

let nId = 0;
const id = () => `z${++nId}`;

function zufallsVertrag<T extends BereichTyp>(z: Zufall, typ: T): VertragJeTyp[T] {
  const basis = { id: id(), name: `V${nId}`, bemerkung: z.r() < 0.2 ? 'Zeile 1\nZeile 2' : '' };
  const zw = z.aus(ZAHLWEISEN);
  const v: { [K in BereichTyp]: () => VertragJeTyp[K] } = {
    VERS: () => ({ ...basis, beitrag: z.betrag(), zahlweise: zw }),
    SPAR: () => ({ ...basis, sparrate: z.betrag(), zahlweise: zw, einmalbetrag: z.betrag(), guthaben: z.betrag(), wertentwicklung: z.betrag(true) }),
    DARL: () => ({ ...basis, rate: z.betrag(), zahlweise: zw, restschuld: z.betrag(), zinsbindungBis: null }),
    AV: () => ({ ...basis, beitrag: z.betrag(), einmalbeitrag: z.betrag(), zahlweise: zw, leistung: { betrag: z.betrag(), art: z.aus(LEISTUNGSARTEN) }, laufzeitBis: null }),
  };
  return v[typ]();
}

function zufallsFassung(z: Zufall): Fassung {
  const bereich = <T extends BereichTyp>(typ: T) => ({
    aktiv: z.r() < 0.8,
    untergruppen: Array.from({ length: z.ganz(0, 4) }, (): Untergruppe<T> => ({
      id: id(),
      name: `UG${nId}`,
      symbol: 'shield',
      vertraege: Array.from({ length: z.ganz(0, 5) }, () => zufallsVertrag(z, typ)),
    })),
  });
  return { bereiche: { VERS: bereich('VERS'), SPAR: bereich('SPAR'), DARL: bereich('DARL'), AV: bereich('AV') } };
}

// ---------------------------------------------------------------- Referenzrechnung aus dem Regeltext

const PRO_JAHR: Record<Zahlweise, number> = { monatlich: 12, vierteljaehrlich: 4, halbjaehrlich: 2, jaehrlich: 1, einmalig: 0 };
const w = (b: Betrag | undefined) => b ?? 0; // „leeres Feld = null (zählt 0)“
/** „kaufmännisch gerundet“: ab ,5 vom Nullpunkt weg. */
const kaufmaennisch = (x: number) => Math.sign(x) * Math.floor(Math.abs(x) + 0.5) || 0;

function hauptbetrag(typ: BereichTyp, v: VertragJeTyp[BereichTyp]): Betrag {
  if (typ === 'SPAR') return (v as VertragJeTyp['SPAR']).sparrate;
  if (typ === 'DARL') return (v as VertragJeTyp['DARL']).rate;
  return (v as VertragJeTyp['VERS' | 'AV']).beitrag;
}

function erwartet(f: Fassung) {
  let gesamtMonat = 0;
  const bereiche = {} as Record<BereichTyp, { monat: number; einmal: number; gesamtvermoegen: number; restschuld: number; ug: { monat: number; einmal: number }[] }>;
  for (const typ of BEREICH_TYPEN) {
    const b = f.bereiche[typ];
    const ug = b.untergruppen.map((u) => {
      let jahr = 0;
      let einmal = 0;
      for (const v of u.vertraege as VertragJeTyp[BereichTyp][]) {
        const hb = w(hauptbetrag(typ, v));
        jahr += hb * PRO_JAHR[v.zahlweise]; // „Einmalig“ nie in Monatssummen
        if (v.zahlweise === 'einmalig') einmal += hb;
        if (typ === 'SPAR') einmal += w((v as VertragJeTyp['SPAR']).einmalbetrag);
        if (typ === 'AV') einmal += w((v as VertragJeTyp['AV']).einmalbeitrag);
      }
      return { monat: kaufmaennisch(jahr / 12), einmal }; // „einmal je Untergruppe gerundet (Jahr/12)“
    });
    const alle = b.untergruppen.flatMap((u) => u.vertraege as VertragJeTyp[BereichTyp][]);
    const monat = ug.reduce((s, x) => s + x.monat, 0); // „Bereich = Σ UG-Summen“
    bereiche[typ] = {
      monat,
      einmal: ug.reduce((s, x) => s + x.einmal, 0),
      gesamtvermoegen: typ === 'SPAR' ? alle.reduce((s, v) => s + w((v as VertragJeTyp['SPAR']).guthaben) + w((v as VertragJeTyp['SPAR']).wertentwicklung), 0) : 0,
      restschuld: typ === 'DARL' ? alle.reduce((s, v) => s + w((v as VertragJeTyp['DARL']).restschuld), 0) : 0,
      ug,
    };
    if (b.aktiv) gesamtMonat += monat; // „Gesamt = Σ aktive Bereiche“
  }
  return { bereiche, gesamtMonat };
}

const DURCHLAEUFE = 1500;
const SEEDS = [20261205, 7, 424242];

function jeFassung(fn: (f: Fassung, z: Zufall, seed: number, i: number) => void) {
  for (const seed of SEEDS) {
    const z = zufall(seed);
    for (let i = 0; i < DURCHLAEUFE / SEEDS.length; i++) fn(zufallsFassung(z), z, seed, i);
  }
}

// ---------------------------------------------------------------- Summen

describe('Invarianten: Summen nach Fachregeln (Zufallsfassungen)', () => {
  it('App-Summen = unabhängige Referenzrechnung (UG, Bereich, Einmal, Vermögen, Restschuld, Gesamt)', () => {
    jeFassung((f, _z, seed, i) => {
      const ist = fassungSumme(f);
      const soll = erwartet(f);
      const ort = `Seed ${seed}, Durchlauf ${i}`;
      expect(ist.gesamtMonat, ort).toBe(soll.gesamtMonat);
      for (const typ of BEREICH_TYPEN) {
        const a = ist.bereiche[typ];
        const e = soll.bereiche[typ];
        expect([a.monat, a.einmal, a.gesamtvermoegen, a.restschuld], `${ort} ${typ}`).toEqual([e.monat, e.einmal, e.gesamtvermoegen, e.restschuld]);
        expect(a.untergruppen.map((u) => [u.monat, u.einmal]), `${ort} ${typ} UG`).toEqual(e.ug.map((u) => [u.monat, u.einmal]));
      }
    });
  });

  it('alle Summen sind ganze Cent (keine Kommazahlen)', () => {
    jeFassung((f) => {
      const s = fassungSumme(f);
      const zahlen = [s.gesamtMonat, ...BEREICH_TYPEN.flatMap((t) => [s.bereiche[t].monat, s.bereiche[t].einmal, s.bereiche[t].gesamtvermoegen, s.bereiche[t].restschuld])];
      for (const x of zahlen) expect(Number.isSafeInteger(x)).toBe(true);
    });
  });

  it('„Einmalig“ fließt nie in Monatssummen: Einmalbeträge ändern → Monat bleibt', () => {
    jeFassung((f, z) => {
      const vorher = fassungSumme(f);
      const g = structuredClone(f);
      for (const typ of BEREICH_TYPEN) {
        for (const u of g.bereiche[typ].untergruppen) {
          for (const v of u.vertraege as unknown as Record<string, unknown>[]) {
            if (v.zahlweise === 'einmalig') v[typ === 'SPAR' ? 'sparrate' : typ === 'DARL' ? 'rate' : 'beitrag'] = z.ganz(0, 9_999_99);
            if ('einmalbetrag' in v) v.einmalbetrag = z.ganz(0, 9_999_99);
            if ('einmalbeitrag' in v) v.einmalbeitrag = z.ganz(0, 9_999_99);
          }
        }
      }
      const nachher = fassungSumme(g);
      expect(nachher.gesamtMonat).toBe(vorher.gesamtMonat);
      for (const typ of BEREICH_TYPEN) expect(nachher.bereiche[typ].monat).toBe(vorher.bereiche[typ].monat);
    });
  });

  it('leeres Feld (null) zählt wie 0', () => {
    jeFassung((f) => {
      const g = JSON.parse(JSON.stringify(f), (k, v) => (v === null && k !== 'zinsbindungBis' && k !== 'laufzeitBis' ? 0 : v)) as Fassung;
      expect(fassungSumme(g)).toEqual(fassungSumme(f));
    });
  });

  it('Bereich abwählen: Gesamt sinkt genau um dessen Monatssumme, der Bereich selbst rechnet weiter', () => {
    jeFassung((f, z) => {
      const typ = z.aus(BEREICH_TYPEN);
      const an = structuredClone(f);
      an.bereiche[typ].aktiv = true;
      const aus = structuredClone(f);
      aus.bereiche[typ].aktiv = false;
      const sAn = fassungSumme(an);
      const sAus = fassungSumme(aus);
      expect(sAn.gesamtMonat - sAus.gesamtMonat).toBe(sAn.bereiche[typ].monat);
      expect(sAus.bereiche[typ].monat).toBe(sAn.bereiche[typ].monat);
    });
  });

  it('Reihenfolge (Drag & Drop) ändert keine Summe', () => {
    jeFassung((f, z) => {
      const g = structuredClone(f);
      const mischen = <T>(l: T[]) => { for (let i = l.length - 1; i > 0; i--) { const j = z.ganz(0, i); [l[i], l[j]] = [l[j]!, l[i]!]; } };
      for (const typ of BEREICH_TYPEN) {
        mischen(g.bereiche[typ].untergruppen as unknown[]);
        for (const u of g.bereiche[typ].untergruppen) mischen(u.vertraege as unknown[]);
      }
      const a = fassungSumme(f);
      const b = fassungSumme(g);
      expect(b.gesamtMonat).toBe(a.gesamtMonat);
      for (const typ of BEREICH_TYPEN) expect([b.bereiche[typ].monat, b.bereiche[typ].einmal]).toEqual([a.bereiche[typ].monat, a.bereiche[typ].einmal]);
    });
  });

  it('„sichtbar stimmig“: je Untergruppe weicht Monat × 12 höchstens 6 Cent vom exakten Jahresbetrag ab', () => {
    jeFassung((f) => {
      for (const typ of BEREICH_TYPEN) {
        const s = fassungSumme(f).bereiche[typ];
        f.bereiche[typ].untergruppen.forEach((u, i) => {
          const jahr = (u.vertraege as VertragJeTyp[BereichTyp][]).reduce((x, v) => x + w(hauptbetrag(typ, v)) * PRO_JAHR[v.zahlweise], 0);
          expect(Math.abs(s.untergruppen[i]!.monat * 12 - jahr)).toBeLessThanOrEqual(6);
        });
      }
    });
  });

  it('Rechnen verändert die Eingabe nicht', () => {
    jeFassung((f) => {
      const kopie = structuredClone(f);
      fassungSumme(f);
      vergleicheFassungen(f, f);
      expect(f).toEqual(kopie);
    });
  });

  it('Kopie (Neu aus Aktuell) hat dieselben Summen und merkt sich jede Quelle', () => {
    jeFassung((f) => {
      const k = kopiereFassung(f);
      expect(fassungSumme(k)).toEqual(fassungSumme(f));
      for (const typ of BEREICH_TYPEN) {
        f.bereiche[typ].untergruppen.forEach((u, i) => {
          const ku = k.bereiche[typ].untergruppen[i]!;
          expect(ku.quelleId).toBe(u.id);
          expect(ku.id).not.toBe(u.id);
          (u.vertraege as VertragJeTyp[BereichTyp][]).forEach((v, j) => expect(ku.vertraege[j]!.quelleId).toBe(v.id));
        });
      }
    });
  });
});

// ---------------------------------------------------------------- Vorteile

describe('Invarianten: Vorteile / Ersparnis', () => {
  it('Jahr = Monat × 12, Art und Betrag passen zum Vorzeichen', () => {
    const z = zufall(99);
    for (let i = 0; i < 3000; i++) {
      const a = z.ganz(0, 2_000_000);
      const n = z.r() < 0.1 ? a : z.ganz(0, 2_000_000);
      const v = vergleicheBetraege(a, n);
      expect(v.differenzMonat).toBe(n - a);
      expect(v.differenzJahr).toBe(v.differenzMonat * 12);
      expect(v.art).toBe(n < a ? 'ersparnis' : n > a ? 'mehrbeitrag' : 'gleich');
      expect(v.betragMonat).toBe(Math.abs(n - a));
      expect(v.betragJahr).toBe(Math.abs(n - a) * 12);
    }
  });

  it('Vergleich zweier Fassungen nutzt Gesamt/Monat der aktiven Bereiche', () => {
    const z = zufall(5);
    for (let i = 0; i < 500; i++) {
      const a = zufallsFassung(z);
      const n = zufallsFassung(z);
      expect(vergleicheFassungen(a, n).differenzMonat).toBe(erwartet(n).gesamtMonat - erwartet(a).gesamtMonat);
    }
  });
});

// ---------------------------------------------------------------- Sync Aktuell → Neu (Editor)

/** Inhalt ohne Ids – damit „Neu“ als Spiegel von „Aktuell“ vergleichbar ist. */
function ohneIds(f: Fassung): unknown {
  return JSON.parse(JSON.stringify(f), (k, v) => (k === 'id' || k === 'quelleId' ? undefined : v));
}

const FELDER: Record<BereichTyp, VertragFeld[]> = {
  VERS: ['name', 'bemerkung', 'beitrag', 'zahlweise'],
  SPAR: ['name', 'sparrate', 'zahlweise', 'einmalbetrag', 'guthaben', 'wertentwicklung'],
  DARL: ['name', 'rate', 'zahlweise', 'restschuld', 'zinsbindungBis'],
  AV: ['name', 'beitrag', 'einmalbeitrag', 'zahlweise', 'leistung.betrag', 'leistung.art', 'laufzeitBis'],
};

function feldWert(z: Zufall, feld: VertragFeld): FeldWert {
  if (feld === 'zahlweise') return z.aus(ZAHLWEISEN);
  if (feld === 'leistung.art') return z.aus(LEISTUNGSARTEN);
  if (feld === 'name' || feld === 'bemerkung') return `T${z.ganz(1, 999)}`;
  if (feld === 'zinsbindungBis') return z.r() < 0.3 ? null : `20${z.ganz(27, 45)}-0${z.ganz(1, 9)}`;
  if (feld === 'laufzeitBis') return z.r() < 0.3 ? null : `20${z.ganz(27, 60)}-01-01`;
  return z.betrag(feld === 'wertentwicklung');
}

/** Eine zufällige Bearbeitung in „aktuell“ – wie ein Nutzer sie in der Oberfläche auslöst. */
function zufallsSchritt(e: Editor, z: Zufall): string {
  const u = e.lesen();
  const typ = z.aus(BEREICH_TYPEN);
  const ugs = u.aktuell.bereiche[typ].untergruppen as Untergruppe[];
  const ug = ugs.length ? z.aus(ugs) : null;
  const vs = ugs.flatMap((x) => x.vertraege.map((v) => ({ ug: x, v })));
  const fund = vs.length ? z.aus(vs) : null;
  const wahl = z.ganz(0, 9);
  if (wahl === 0 || !ug) { e.untergruppeAnlegen('aktuell', typ, `N${z.ganz(1, 99)}`, 'home', z.ganz(0, ugs.length)); return `UG anlegen ${typ}`; }
  if (wahl === 1) { e.untergruppeAendern('aktuell', ug.id, { name: `R${z.ganz(1, 99)}` }); return 'UG umbenennen'; }
  if (wahl === 2 && z.r() < 0.4) { e.untergruppeLoeschen('aktuell', ug.id); return 'UG löschen'; }
  if (wahl === 3) { e.untergruppeVerschieben('aktuell', ug.id, z.ganz(0, ugs.length - 1)); return 'UG verschieben'; }
  if (wahl === 4) { e.bereichAktiv('aktuell', typ, z.r() < 0.5); return 'Bereich an/aus'; }
  if (wahl <= 6 || !fund) {
    const feld = z.aus(FELDER[typ]);
    e.vertragAnlegen('aktuell', ug.id, z.ganz(0, ug.vertraege.length), { [feld]: feldWert(z, feld) });
    return `Vertrag anlegen ${typ}`;
  }
  if (wahl === 7) { const feld = z.aus(FELDER[typ]); e.vertragAendern('aktuell', fund.v.id, feld, feldWert(z, feld)); return `Feld ${feld}`; }
  if (wahl === 8 && z.r() < 0.5) { e.vertragLoeschen('aktuell', fund.v.id); return 'Vertrag löschen'; }
  const ziel = z.aus(ugs);
  e.vertragVerschieben('aktuell', fund.v.id, ziel.id, z.ganz(0, ziel.vertraege.length));
  return 'Vertrag verschieben';
}

function editorMit(z: Zufall): Editor {
  const u: Uebersicht = neueUebersicht('k1', zufallsFassung(z));
  return new Editor(neuesDokument(u), { zeit: () => '2026-12-05T10:00:00.000Z' });
}

describe('Invarianten: Sync „In Neu übernehmen“ (zufällige Bearbeitungsfolgen)', () => {
  it('Sync an: „Neu“ bleibt exakter Spiegel von „Aktuell“ (Inhalt, Reihenfolge, Summen, Quell-Bezug)', () => {
    const z = zufall(31);
    for (let lauf = 0; lauf < 120; lauf++) {
      const e = editorMit(z);
      const schritte: string[] = [];
      for (let s = 0; s < 25; s++) {
        schritte.push(zufallsSchritt(e, z));
        const u = e.lesen();
        const ort = `Lauf ${lauf}, Schritte: ${schritte.join(' → ')}`;
        expect(ohneIds(u.neu), ort).toEqual(ohneIds(u.aktuell));
        expect(fassungSumme(u.neu).gesamtMonat, ort).toBe(fassungSumme(u.aktuell).gesamtMonat);
        for (const typ of BEREICH_TYPEN) {
          u.aktuell.bereiche[typ].untergruppen.forEach((ug, i) => {
            const nu = u.neu.bereiche[typ].untergruppen[i]!;
            expect(nu.quelleId, ort).toBe(ug.id);
            (ug.vertraege as VertragJeTyp[BereichTyp][]).forEach((v, j) => expect(nu.vertraege[j]!.quelleId, ort).toBe(v.id));
          });
        }
      }
    }
  });

  it('Sync aus: Änderungen in „Aktuell“ verändern „Neu“ nicht – auch nicht nach dem Wiedereinschalten rückwirkend', () => {
    const z = zufall(32);
    for (let lauf = 0; lauf < 120; lauf++) {
      const e = editorMit(z);
      e.syncSetzen(false);
      const neuVorher = e.lesen().neu;
      for (let s = 0; s < 20; s++) zufallsSchritt(e, z);
      expect(e.lesen().neu).toEqual(neuVorher);
      e.syncSetzen(true);
      expect(e.lesen().neu, 'Wiedereinschalten darf nichts nachholen').toEqual(neuVorher);
    }
  });

  it('in „Neu“ Gelöschtes wird nie wieder angelegt', () => {
    const z = zufall(33);
    for (let lauf = 0; lauf < 150; lauf++) {
      const e = editorMit(z);
      const neu = e.lesen().neu;
      const vertraege = BEREICH_TYPEN.flatMap((t) => (neu.bereiche[t].untergruppen as Untergruppe[]).flatMap((u) => u.vertraege));
      const ugs = BEREICH_TYPEN.flatMap((t) => neu.bereiche[t].untergruppen as Untergruppe[]);
      const geloescht = new Set<string>();
      if (vertraege.length) { const v = z.aus(vertraege); e.vertragLoeschen('neu', v.id); geloescht.add(v.quelleId!); }
      if (ugs.length && z.r() < 0.5) { const u = z.aus(ugs); e.untergruppeLoeschen('neu', u.id); geloescht.add(u.quelleId!); u.vertraege.forEach((v) => geloescht.add(v.quelleId!)); }
      for (let s = 0; s < 25; s++) zufallsSchritt(e, z);
      const quellen = JSON.stringify(e.lesen().neu);
      for (const q of geloescht) expect(quellen.includes(`"quelleId":"${q}"`), `Lauf ${lauf}: ${q} wieder da`).toBe(false);
    }
  });

  it('in „Neu“ selbst geänderte Werte bleiben, wenn „Aktuell“ sich später ändert', () => {
    const z = zufall(34);
    let geprueft = 0;
    for (let lauf = 0; lauf < 300; lauf++) {
      const e = editorMit(z);
      const u = e.lesen();
      const typ = z.aus(BEREICH_TYPEN);
      const paare = (u.aktuell.bereiche[typ].untergruppen as Untergruppe[]).flatMap((ug, i) =>
        (ug.vertraege as VertragJeTyp[BereichTyp][]).map((v, j) => ({ a: v, n: (u.neu.bereiche[typ].untergruppen[i]!.vertraege as VertragJeTyp[BereichTyp][])[j]! })));
      if (!paare.length) continue;
      const { a, n } = z.aus(paare);
      const feld = z.aus(FELDER[typ].filter((f) => f !== 'zahlweise' && f !== 'leistung.art'));
      const eigen = feld === 'name' ? 'Eigener Name' : feld.endsWith('Bis') ? '2099-12' : 123_45;
      e.vertragAendern('neu', n.id, feld, eigen);
      e.vertragAendern('aktuell', a.id, feld, feld === 'name' ? 'Anders' : feld.endsWith('Bis') ? '2088-01' : 999_99);
      const nachher = e.lesen().neu.bereiche[typ].untergruppen.flatMap((x) => x.vertraege as unknown as Record<string, unknown>[]).find((v) => v.id === n.id)!;
      const ist = feld === 'leistung.betrag' ? (nachher.leistung as Record<string, unknown>).betrag : nachher[feld];
      expect(ist).toBe(eigen);
      geprueft++;
    }
    expect(geprueft).toBeGreaterThan(100);
  });
});
