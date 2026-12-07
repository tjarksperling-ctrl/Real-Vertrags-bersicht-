/** Suche in der Hilfe (M6 C): unscharf bei Umlauten und Groß-/Kleinschreibung, gewichtet nach Titel > Suchwort > Text. */
import { HILFE_THEMEN, type HilfeThema } from './themen';

/** „Übernehmen“ → „uebernehmen“, „Straße“ → „strasse“. */
export function normal(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[„“"'’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const STOPP = new Set('der die das den dem des ein eine einen einem einer und oder aber wie was wo wer wann warum ich du sie er es wir ihr mein meine mir mich man kann koennen muss soll ist sind bin hat habe haben wird werden zu zum zur im in an am auf aus mit von fuer bei nach vor ueber unter nicht noch auch nur dann wenn dass da hier dort so mal bitte gibt geht'.split(' '));
const woerter = (s: string) => normal(s).split(' ').filter((w) => w.length > 1);

export interface Treffer {
  thema: HilfeThema;
  punkte: number;
}

/** `einige`: für Fragen in eigenen Worten (Copilot) – Füllwörter zählen nicht, ein Treffer genügt. */
export function hilfeSuchen(q: string, themen: HilfeThema[] = HILFE_THEMEN, modus: 'alle' | 'einige' = 'alle'): Treffer[] {
  const such = modus === 'einige' ? woerter(q).filter((w) => !STOPP.has(w) && w.length > 2) : woerter(q);
  if (!such.length) return [];
  const l: Treffer[] = [];
  for (const t of themen) {
    const titel = normal(t.titel);
    const extra = normal([...(t.woerter ?? []), t.kurz].join(' '));
    const text = normal(t.text.join(' '));
    let punkte = 0;
    let alle = true;
    for (const w of such) {
      const p = (titel.includes(w) ? 10 : 0) + (extra.includes(w) ? 5 : 0) + (text.includes(w) ? 1 : 0);
      if (!p) alle = false;
      punkte += p;
    }
    if (modus === 'alle' ? alle : punkte > 0) l.push({ thema: t, punkte });
  }
  return l.sort((a, b) => b.punkte - a.punkte || a.thema.titel.localeCompare(b.thema.titel, 'de'));
}

/** Text in Teile mit Markierung der Suchwörter (für <mark>). Vergleich unscharf wie die Suche. */
export function markieren(text: string, q: string): { t: string; mark: boolean }[] {
  const such = woerter(q);
  if (!such.length || !text) return [{ t: text, mark: false }];
  // Zeichenweise auf die Normalform abbilden, damit Umlaute im Original markiert werden
  const zeichen = [...text];
  const map: number[] = [];
  let n = '';
  zeichen.forEach((c, i) => {
    const m = normal(c) || (/\s/.test(c) ? ' ' : '');
    for (const _ of m) map.push(i);
    n += m;
  });
  const an = new Array<boolean>(zeichen.length).fill(false);
  for (const w of such) {
    let von = n.indexOf(w);
    while (von >= 0) {
      for (let k = von; k < von + w.length; k++) an[map[k]!] = true;
      von = n.indexOf(w, von + w.length);
    }
  }
  const teile: { t: string; mark: boolean }[] = [];
  zeichen.forEach((c, i) => {
    const letzt = teile[teile.length - 1];
    if (letzt && letzt.mark === an[i]) letzt.t += c;
    else teile.push({ t: c, mark: an[i]! });
  });
  return teile;
}
