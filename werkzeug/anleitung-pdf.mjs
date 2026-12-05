// Druckfassung einer Anleitung (große Schrift, Bilder, Häkchen-Kästchen) als PDF.
// Aufruf: node werkzeug/anleitung-pdf.mjs montag/0-UEBERSICHT.md [Ziel.pdf]  (Heft für Montag: montag/*.md)
// Versteht nur das, was die Anleitungen nutzen: Überschriften, Absätze, Listen, „- [ ]“, Bilder, Tabellen, **fett**, `code`, Links.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PFAD || 'playwright');

const quelle = resolve(process.argv[2] ?? 'ANLEITUNG-AGENTUR.md');
const ziel = resolve(process.argv[3] ?? quelle.replace(/\.md$/, '.pdf'));
const basis = dirname(quelle);

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (t) =>
  esc(t)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/&lt;(https?:\/\/[^&]+)&gt;/g, '<a href="$1">$1</a>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

function html(md) {
  const aus = [];
  let liste = null; // 'ul' | 'check'
  let tabelle = null;
  const listeZu = () => {
    if (liste) aus.push('</ul>');
    liste = null;
  };
  const tabelleZu = () => {
    if (tabelle) aus.push(tabelle.join('') + '</tbody></table>');
    tabelle = null;
  };
  for (const zeile of md.split('\n')) {
    const z = zeile.trimEnd();
    if (z.startsWith('|')) {
      listeZu();
      const zellen = z.slice(1, -1).split('|').map((c) => c.trim());
      if (zellen.every((c) => /^-+$/.test(c))) continue;
      if (!tabelle) tabelle = ['<table><thead><tr>' + zellen.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>'];
      else tabelle.push('<tr>' + zellen.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>');
      continue;
    }
    tabelleZu();
    let m;
    if ((m = /^(#{1,3}) (.*)$/.exec(z))) {
      listeZu();
      const n = m[1].length;
      const teil = n === 2 && /^Teil [B-Z]/.test(m[2]); // Teil A direkt unter dem Titel
      aus.push(`<h${n}${teil ? ' class="teil"' : ''}>${inline(m[2])}</h${n}>`);
    } else if ((m = /^- \[ \] (.*)$/.exec(z))) {
      if (liste !== 'check') {
        listeZu();
        aus.push('<ul class="check">');
        liste = 'check';
      }
      aus.push(`<li><span class="kasten"></span><span>${inline(m[1])}</span></li>`);
    } else if ((m = /^- (.*)$/.exec(z))) {
      if (liste !== 'ul') {
        listeZu();
        aus.push('<ul>');
        liste = 'ul';
      }
      aus.push(`<li>${inline(m[1])}</li>`);
    } else if ((m = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(z))) {
      listeZu();
      aus.push(`<figure><img src="${pathToFileURL(resolve(basis, m[2])).href}" alt="${esc(m[1])}"><figcaption>${esc(m[1])}</figcaption></figure>`);
    } else if (z === '---') {
      listeZu();
    } else if (z === '') {
      listeZu();
    } else {
      listeZu();
      aus.push(`<p>${inline(z)}</p>`);
    }
  }
  listeZu();
  tabelleZu();
  return aus.join('\n');
}

const seite = `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
  @page { size: A4; margin: 16mm 16mm 18mm; }
  body { font: 13pt/1.45 -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif; color: #1d1d1f; }
  h1 { font-size: 24pt; margin: 0 0 6pt; letter-spacing: -0.02em; }
  h1 ~ h1 { break-before: page; } /* mehrere Listen in einer Datei: jede beginnt auf neuer Seite */
  h2 { font-size: 19pt; margin: 22pt 0 6pt; padding-bottom: 4pt; border-bottom: 2px solid #1d1d1f; }
  h2.teil { break-before: page; }
  h2 { break-after: avoid; }
  h3 { font-size: 15pt; margin: 16pt 0 4pt; color: #0a5ac2; break-after: avoid; }
  p { margin: 4pt 0; }
  ul { margin: 4pt 0 8pt; padding-left: 18pt; }
  ul.check { list-style: none; padding-left: 0; }
  ul.check li { display: flex; gap: 10pt; align-items: flex-start; margin: 6pt 0; break-inside: avoid; }
  .kasten { flex: none; width: 15pt; height: 15pt; border: 2px solid #1d1d1f; border-radius: 3pt; margin-top: 2pt; }
  code { font: 11pt ui-monospace, Consolas, monospace; background: #f2f2f4; padding: 0 3pt; border-radius: 3pt; }
  a { color: #0a5ac2; text-decoration: none; word-break: break-all; }
  figure { margin: 6pt 0 10pt 25pt; break-inside: avoid; }
  img { width: 70%; border: 1px solid #d2d2d7; border-radius: 6pt; }
  figcaption { font-size: 10pt; color: #6e6e73; }
  table { border-collapse: collapse; width: 100%; font-size: 11pt; margin-top: 6pt; }
  th, td { border: 1px solid #d2d2d7; padding: 5pt 7pt; text-align: left; vertical-align: top; }
  th { background: #f2f2f4; }
  tr { break-inside: avoid; }
</style></head><body>${html(readFileSync(quelle, 'utf8'))}</body></html>`;

const tmp = resolve(basis, '.anleitung-druck.html');
writeFileSync(tmp, seite);
const browser = await chromium.launch();
try {
  const p = await browser.newPage();
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await p.pdf({
    path: ziel,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:9pt;color:#6e6e73;width:100%;text-align:center">Vertragsübersicht · Einrichtung in der Agentur · Seite <span class="pageNumber"></span> von <span class="totalPages"></span></div>',
    margin: { top: '16mm', bottom: '18mm', left: '16mm', right: '16mm' },
  });
} finally {
  await browser.close();
  rmSync(tmp, { force: true });
}
console.log('PDF geschrieben:', ziel);
