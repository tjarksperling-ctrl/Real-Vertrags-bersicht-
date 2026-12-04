#!/usr/bin/env node
/**
 * Abschlussprüfung – prüft Claudes Arbeit an der App automatisch auf Lücken und Fehler.
 *
 * Aufruf:  node werkzeug/pruefen.mjs [--schnell] [--seit <git-ref>] [--ohne-befehle] [--json]
 *   --schnell        ohne `npm run build` (Tests + Typprüfung laufen trotzdem)
 *   --ohne-befehle   keine npm-Befehle, nur statische Prüfungen (Sekunden statt Minuten)
 *   --seit <ref>     Änderungsprüfungen gegen diesen Stand (Standard: Merge-Base mit origin/main)
 *   --json           nur JSON auf stdout (für die Skill `/pruefen`)
 * Bericht: out/pruefung/bericht.md und out/pruefung/bericht.json (out/ ist in .gitignore).
 * Exit-Code: 0 = keine Fehler, 1 = mindestens ein Fehler (Warnungen zählen nicht).
 *
 * Ausnahmen: `// pruefen: ok <Grund>` in der Fundzeile oder direkt darüber (nur bei Textsuchen, Gruppe D).
 * Grundsatz: Jede Prüfung liefert Fundstellen (Datei:Zeile), damit nichts „gefühlt grün“ ist.
 * Keine Abhängigkeiten außer Node selbst.
 */
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const OPT = {
  schnell: args.includes('--schnell'),
  ohneBefehle: args.includes('--ohne-befehle'),
  json: args.includes('--json'),
  seit: args.includes('--seit') ? args[args.indexOf('--seit') + 1] : null,
};

// ---------- Hilfen ----------
const ergebnisse = [];
/** status: ok | warnung | fehler | uebersprungen */
function melden(gruppe, id, titel, status, details = [], hinweis = '') {
  ergebnisse.push({ gruppe, id, titel, status, details, hinweis });
}
const lesen = (p) => readFileSync(join(WURZEL, p), 'utf8');
const gibt = (p) => existsSync(join(WURZEL, p));
function sh(cmd) {
  try {
    return execSync(cmd, { cwd: WURZEL, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch {
    return null;
  }
}
function dateien(ordner, filter = () => true) {
  const voll = join(WURZEL, ordner);
  if (!existsSync(voll)) return [];
  const aus = [];
  for (const n of readdirSync(voll)) {
    if (n === 'node_modules' || n.startsWith('.')) continue;
    const p = join(voll, n);
    if (statSync(p).isDirectory()) aus.push(...dateien(relative(WURZEL, p), filter));
    else if (filter(n)) aus.push(relative(WURZEL, p).split('\\').join('/'));
  }
  return aus;
}
/** Alle Treffer eines Musters als „datei:zeile  text“. */
function suchen(liste, muster, ausnahme = () => false) {
  const treffer = [];
  for (const d of liste) {
    const zeilen = lesen(d).split('\n');
    zeilen.forEach((z, i) => {
      // begründete Ausnahme: `// pruefen: ok <Grund>` in der Zeile oder direkt darüber
      if (/pruefen: ok\s+\S/.test(z) || /pruefen: ok\s+\S/.test(zeilen[i - 1] ?? '')) return;
      if (muster.test(z) && !ausnahme(z, d)) treffer.push(`${d}:${i + 1}  ${z.trim().slice(0, 140)}`);
    });
  }
  return treffer;
}
function npm(skript) {
  const start = Date.now();
  const r = spawnSync('npm', ['run', skript], { cwd: WURZEL, encoding: 'utf8', shell: process.platform === 'win32' });
  const text = `${r.stdout ?? ''}\n${r.stderr ?? ''}`;
  return { ok: r.status === 0, text, sek: Math.round((Date.now() - start) / 1000) };
}
const letzteZeilen = (t, n = 25) => t.split('\n').filter((z) => z.trim()).slice(-n);

const SRC = dateien('src', (n) => /\.(ts|tsx)$/.test(n));
const CODE = SRC.filter((d) => !d.endsWith('.test.ts'));
const TESTS = SRC.filter((d) => d.endsWith('.test.ts'));
const HANDOFF = gibt('HANDOFF.md') ? lesen('HANDOFF.md') : '';

// ---------- A. Grundlagen: Tests, Typprüfung, Build ----------
let testAnzahl = null;
if (OPT.ohneBefehle) {
  melden('A Grundlagen', 'befehle', 'Tests, Typprüfung, Build', 'uebersprungen', [], 'mit --ohne-befehle aufgerufen');
} else {
  if (!gibt('node_modules')) {
    melden('A Grundlagen', 'install', 'Abhängigkeiten installiert', 'fehler', ['node_modules fehlt'], 'zuerst `npm ci` ausführen');
  }
  const t = npm('test');
  const m = t.text.match(/Tests\s+(?:(\d+) failed \| )?(\d+) passed(?: \| (\d+) skipped)? \((\d+)\)/);
  testAnzahl = m ? { bestanden: Number(m[2]), gesamt: Number(m[4]), fehlgeschlagen: Number(m[1] ?? 0), uebersprungen: Number(m[3] ?? 0) } : null;
  melden('A Grundlagen', 'test', `npm test${testAnzahl ? ` (${testAnzahl.bestanden}/${testAnzahl.gesamt})` : ''}`, t.ok ? 'ok' : 'fehler', t.ok ? [] : letzteZeilen(t.text));
  if (testAnzahl?.uebersprungen) melden('A Grundlagen', 'test-skip', 'Übersprungene Tests', 'warnung', [`${testAnzahl.uebersprungen} Tests übersprungen`]);
  const ty = npm('typecheck');
  melden('A Grundlagen', 'typecheck', 'npm run typecheck', ty.ok ? 'ok' : 'fehler', ty.ok ? [] : letzteZeilen(ty.text));
  if (OPT.schnell) melden('A Grundlagen', 'build', 'npm run build', 'uebersprungen', [], 'mit --schnell aufgerufen');
  else {
    const b = npm('build');
    melden('A Grundlagen', 'build', 'npm run build', b.ok ? 'ok' : 'fehler', b.ok ? [] : letzteZeilen(b.text));
  }
}

// ---------- B. Git und Übergabe ----------
{
  const status = sh('git status --porcelain');
  if (status === null) melden('B Git & Übergabe', 'git', 'Git verfügbar', 'fehler', ['kein Git-Repository?']);
  else {
    const offen = status.split('\n').filter(Boolean).filter((z) => !z.includes('out/pruefung'));
    melden('B Git & Übergabe', 'sauber', 'Alles committet', offen.length ? 'fehler' : 'ok', offen.slice(0, 30), 'nicht committete Änderungen gehen beim Sitzungsende verloren');
    const zweig = sh('git rev-parse --abbrev-ref HEAD');
    const vorne = sh('git rev-list --count @{u}..HEAD');
    if (vorne === null) melden('B Git & Übergabe', 'gepusht', `Gepusht (${zweig})`, 'warnung', ['kein Upstream-Branch gesetzt'], '`git push -u origin <branch>`');
    else melden('B Git & Übergabe', 'gepusht', `Gepusht (${zweig})`, vorne === '0' ? 'ok' : 'fehler', vorne === '0' ? [] : [`${vorne} Commit(s) nicht gepusht`]);
  }

  // Übergabeprotokoll am Ende von HANDOFF.md
  const abschnitte = [...HANDOFF.matchAll(/^## (.+)$/gm)].map((m) => ({ titel: m[1], pos: m.index }));
  const letztesProto = [...abschnitte].reverse().find((a) => /Übergabeprotokoll/.test(a.titel));
  const letzter = abschnitte.at(-1);
  if (!letztesProto) melden('B Git & Übergabe', 'handoff', 'HANDOFF.md: Übergabeprotokoll', 'fehler', ['kein „## Übergabeprotokoll …“ gefunden']);
  else {
    const text = HANDOFF.slice(letztesProto.pos);
    const d = [];
    if (letzter && letzter !== letztesProto) d.push(`Nach dem letzten Übergabeprotokoll folgt noch „${letzter.titel}“ – Protokoll veraltet?`);
    if (!/Prompt für den nächsten Chat/i.test(text)) d.push('Kein „Prompt für den nächsten Chat“ im letzten Übergabeprotokoll');
    melden('B Git & Übergabe', 'handoff', `HANDOFF.md: letztes Protokoll „${letztesProto.titel}“`, d.length ? 'warnung' : 'ok', d);

    // Behauptungen im Protokoll gegen die Wirklichkeit
    const beh = [];
    const tm = [...text.matchAll(/(\d+)\/(\d+)/g)].find((m) => /test/i.test(text.slice(Math.max(0, m.index - 40), m.index)));
    if (tm && testAnzahl && Number(tm[2]) !== testAnzahl.gesamt) beh.push(`Protokoll nennt ${tm[1]}/${tm[2]} Tests, tatsächlich ${testAnzahl.bestanden}/${testAnzahl.gesamt}`);
    const version = JSON.parse(lesen('package.json')).version;
    const vm = text.match(/Version[^\n]{0,40}?(\d+\.\d+\.\d+)/);
    if (vm && vm[1] !== version) beh.push(`Protokoll nennt Version ${vm[1]}, package.json hat ${version}`);
    for (const m of text.matchAll(/`([\w./-]+\.(?:ts|tsx|md|mjs|yml|css|html|png|jpg|pdf))`/g)) {
      const p = m[1];
      if (p.includes('/') && !p.includes('*') && !p.includes('<') && !gibt(p)) beh.push(`Datei im Protokoll genannt, existiert nicht: ${p}`);
    }
    melden('B Git & Übergabe', 'behauptungen', 'Protokoll-Angaben stimmen mit dem Code überein', beh.length ? 'warnung' : 'ok', beh,
      'Was im Protokoll steht, muss wahr sein – sonst arbeitet die nächste Sitzung mit falschen Annahmen');
  }

  // Vorläufige Entscheidungen lückenlos nummeriert
  const nummern = [];
  for (const block of HANDOFF.matchAll(/### Vorläufige Entscheidungen[^\n]*\n([\s\S]*?)(?=\n## |\n### |$)/g)) {
    for (const m of block[1].matchAll(/^(\d+)\. /gm)) nummern.push(Number(m[1]));
  }
  if (nummern.length) {
    const d = [];
    nummern.forEach((n, i) => { if (i > 0 && n !== nummern[i - 1] + 1) d.push(`Nummer ${nummern[i - 1]} → ${n}`); });
    melden('B Git & Übergabe', 'entscheidungen', `Vorläufige Entscheidungen 1–${Math.max(...nummern)} lückenlos`, d.length ? 'warnung' : 'ok', d);
  }
}

// ---------- C. Verdrahtung (Lücken zwischen Teilen der App) ----------
{
  const preload = gibt('src/preload/index.ts') ? lesen('src/preload/index.ts') : '';
  const mainCode = CODE.filter((d) => d.startsWith('src/main/')).map(lesen).join('\n');

  // C1 jeder invoke/send im Preload hat einen Empfänger im Hauptprozess
  const invoke = [...preload.matchAll(/ipcRenderer\.invoke\('([^']+)'/g)].map((m) => m[1]);
  const send = [...preload.matchAll(/ipcRenderer\.send\('([^']+)'/g)].map((m) => m[1]);
  const handle = new Set([...mainCode.matchAll(/ipcMain\.handle\(\s*'([^']+)'/g)].map((m) => m[1]));
  const on = new Set([...mainCode.matchAll(/ipcMain\.(?:on|once)\(\s*'([^']+)'/g)].map((m) => m[1]));
  const fehltH = [...new Set(invoke)].filter((k) => !handle.has(k)).map((k) => `invoke('${k}') ohne ipcMain.handle`);
  const fehltO = [...new Set(send)].filter((k) => !on.has(k)).map((k) => `send('${k}') ohne ipcMain.on`);
  const unbenutzt = [...handle].filter((k) => !invoke.includes(k)).map((k) => `ipcMain.handle('${k}') wird nie aufgerufen`);
  melden('C Verdrahtung', 'ipc', `IPC-Kanäle (${invoke.length + send.length}) haben Empfänger`, fehltH.length + fehltO.length ? 'fehler' : 'ok', [...fehltH, ...fehltO],
    'Fehlender Empfänger = Knopf ohne Funktion (Fehler erst zur Laufzeit)');
  if (unbenutzt.length) melden('C Verdrahtung', 'ipc-tot', 'Unbenutzte IPC-Empfänger', 'warnung', unbenutzt);

  // C2 jede Api-Methode wird von der Oberfläche auch benutzt
  const apiNamen = [...preload.matchAll(/^\s{2}(\w+):\s/gm)].map((m) => m[1]);
  const renderer = CODE.filter((d) => d.startsWith('src/renderer/')).map(lesen).join('\n');
  const nieBenutzt = apiNamen.filter((n) => !new RegExp(`api\\.${n}\\b`).test(renderer)).map((n) => `window.api.${n} wird in der Oberfläche nie aufgerufen`);
  melden('C Verdrahtung', 'api-benutzt', `Api-Funktionen (${apiNamen.length}) werden benutzt`, nieBenutzt.length ? 'warnung' : 'ok', nieBenutzt,
    'Unbenutzt = Funktion gebaut, aber nicht eingebunden (typische Lücke)');

  // C3 Einführungsziele existieren in der Oberfläche
  if (gibt('src/shared/hilfe/einfuehrung.ts')) {
    const quelle = lesen('src/shared/hilfe/einfuehrung.ts');
    const ziele = [...quelle.matchAll(/ziel:\s*'([^']+)'/g)].map((m) => m[1]);
    // Sonderziele ohne data-tour: `if (ziel === 'x') return '.css .selektor'` in tourSelektor()
    const selektoren = Object.fromEntries([...quelle.matchAll(/ziel === '([^']+)'\)\s*return '([^']+)'/g)].map((m) => [m[1], m[2]]));
    const rohRenderer = dateien('src/renderer', (n) => /\.(tsx?|css)$/.test(n)).map(lesen).join('\n');
    const fehlt = [];
    for (const z of ziele) {
      if (rohRenderer.includes(`data-tour="${z}"`)) continue;
      const sel = selektoren[z];
      if (!sel) { fehlt.push(`Ziel „${z}“: kein data-tour="${z}" in src/renderer und kein Selektor in tourSelektor()`); continue; }
      const klassen = [...sel.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
      const ohne = klassen.filter((k) => !new RegExp(`(className=[^>]*\\b${k}\\b|\\.${k}\\b)`).test(rohRenderer));
      if (ohne.length) fehlt.push(`Ziel „${z}“ → '${sel}': Klasse(n) ${ohne.join(', ')} kommen in src/renderer nicht vor`);
    }
    melden('C Verdrahtung', 'tour', `Einführungsziele (${ziele.length}) vorhanden`, fehlt.length ? 'fehler' : 'ok', fehlt, 'Fehlendes Ziel = Einführungsschritt zeigt ins Leere');
  }

  // C4 Hilfe-Bilder existieren
  if (gibt('src/shared/hilfe/themen.ts')) {
    const bilder = [...lesen('src/shared/hilfe/themen.ts').matchAll(/bild:\s*'([^']+)'/g)].map((m) => m[1]);
    const fehlt = bilder.filter((b) => !gibt(`src/renderer/public/hilfe/${b}`)).map((b) => `src/renderer/public/hilfe/${b} fehlt`);
    melden('C Verdrahtung', 'hilfe-bilder', `Hilfe-Bilder (${bilder.length}) vorhanden`, fehlt.length ? 'warnung' : 'ok', fehlt, '`npm run screenshots hilfe` erzeugt sie');
  }

  // C5 Mockup-Index verlinkt nur existierende Seiten; jede Mockup-Seite ist verlinkt
  if (gibt('mockups/index.html')) {
    const links = [...lesen('mockups/index.html').matchAll(/href="([^"#:]+)"/g)].map((m) => m[1]);
    const tot = links.filter((l) => !gibt(`mockups/${l}`)).map((l) => `Link ins Leere: ${l}`);
    const seiten = readdirSync(join(WURZEL, 'mockups')).filter((n) => n.endsWith('.html') && n !== 'index.html');
    const nichtVerlinkt = seiten.filter((s) => !links.includes(s)).map((s) => `nicht im Index: ${s}`);
    melden('C Verdrahtung', 'mockups', 'Mockup-Index vollständig', tot.length ? 'fehler' : nichtVerlinkt.length ? 'warnung' : 'ok', [...tot, ...nichtVerlinkt],
      'Nicht verlinkte Seiten können Unterseiten/Varianten sein – kurz prüfen');
  }

  // C6 Stil-Kopie identisch mit Mockup-Stil (laut CLAUDE.md „Kopie, nicht von Hand ändern“)
  if (gibt('mockups/style.css') && gibt('src/renderer/src/stil/mockup.css')) {
    const ohneKopf = (t) => t.replace(/^\/\*[\s\S]*?\*\/\s*/, '').trim();
    const gleich = ohneKopf(lesen('mockups/style.css')) === ohneKopf(lesen('src/renderer/src/stil/mockup.css'));
    melden('C Verdrahtung', 'stil-kopie', 'mockup.css = Kopie von mockups/style.css', gleich ? 'ok' : 'fehler', gleich ? [] : ['Inhalte weichen ab (`diff mockups/style.css src/renderer/src/stil/mockup.css`)']);
  }
}

// ---------- D. Fachregeln und Sauberkeit ----------
{
  // D1 Reine Logik hat Tests
  const shared = CODE.filter((d) => d.startsWith('src/shared/') && !/\/(index|typen|ids|api)\.ts$/.test(d) && !d.includes('/testdaten/'));
  const ohneTest = shared.filter((d) => {
    const ordner = dirname(d);
    const name = basename(d, '.ts');
    const testImOrdner = TESTS.filter((t) => dirname(t) === ordner);
    return !testImOrdner.some((t) => basename(t) === `${name}.test.ts` || lesen(t).includes(`./${name}'`) || lesen(t).includes(`./${name}"`));
  });
  melden('D Fachregeln & Sauberkeit', 'tests-vorhanden', `Logik in src/shared hat Tests (${shared.length - ohneTest.length}/${shared.length})`, ohneTest.length ? 'warnung' : 'ok',
    ohneTest.map((d) => `${d}: kein Test importiert diese Datei`), 'CLAUDE.md: Tests für Logik in src/shared');

  // D2 Rechenlogik nur in src/shared (keine Rundung/Kommazahl-Formatierung in Oberfläche/PDF/Hauptprozess)
  const ausserhalb = CODE.filter((d) => !d.startsWith('src/shared/'));
  const rechnen = suchen(ausserhalb, /Math\.round|toFixed\(|parseFloat\(|\/\s*12\b|\*\s*12\b|\/\s*100\b/,
    (z) => /\b(px|ms|sek|breite|hoehe|höhe|width|height|scale|zoom|prozent|left|top|x|y)\b/i.test(z));
  melden('D Fachregeln & Sauberkeit', 'rechenlogik', 'Rechenlogik nur in src/shared', rechnen.length ? 'warnung' : 'ok', rechnen,
    'CLAUDE.md: „Rechenlogik nur dort, nie in UI/PDF duplizieren“ – jede Fundstelle kurz begründen oder nach src/shared verschieben');

  // D3 Kundendaten nie an Copilot/KI (Hilfe-Fragen) – nur heuristisch
  const kiDateien = CODE.filter((d) => /copilot|\/ki\//i.test(d));
  const kunde = suchen(kiDateien, /kunde\w*\.name|kundenname|kundeName/i, (z) => /entfern|ohne|bereinig|kein|nie |nicht/i.test(z));
  melden('D Fachregeln & Sauberkeit', 'datenschutz-ki', 'Kein Kundenname in KI-/Copilot-Code', kunde.length ? 'warnung' : 'ok', kunde,
    'CLAUDE.md: „Name vor KI-Versand entfernen“, Copilot-Hilfe bekommt nie Kundendaten – Fundstellen von Hand prüfen');

  // D4 Vergessenes
  const only = suchen(TESTS, /\b(it|test|describe)\.(only|skip|todo)\(|\bxit\(|\bfit\(/);
  melden('D Fachregeln & Sauberkeit', 'test-only', 'Keine .only/.skip in Tests', only.length ? 'fehler' : 'ok', only);
  const todo = suchen(CODE, /\b(TODO|FIXME|XXX|HACK)\b/);
  melden('D Fachregeln & Sauberkeit', 'todo', 'Keine TODO/FIXME im Code', todo.length ? 'warnung' : 'ok', todo, 'Offenes gehört ins HANDOFF, nicht still in den Code');
  const debug = suchen(CODE, /\bdebugger\b|console\.(log|debug)\(/);
  melden('D Fachregeln & Sauberkeit', 'debug', 'Keine Debug-Ausgaben', debug.length ? 'warnung' : 'ok', debug);
  const anyTyp = suchen(CODE, /:\s*any\b|as any\b|@ts-ignore|@ts-expect-error|eslint-disable/);
  melden('D Fachregeln & Sauberkeit', 'typen', 'Keine Typ-Abkürzungen (any, ts-ignore)', anyTyp.length ? 'warnung' : 'ok', anyTyp);

  // D5 Geheimnisse
  const alle = dateien('.', (n) => /\.(ts|tsx|mjs|js|json|yml|yaml|md|env)$/.test(n)).filter((d) => !d.startsWith('out/') && d !== 'package-lock.json');
  const geheim = suchen(alle, /gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|client_secret\s*[:=]\s*['"][^'"]{8,}/);
  melden('D Fachregeln & Sauberkeit', 'geheimnisse', 'Keine Zugangsdaten im Repo', geheim.length ? 'fehler' : 'ok', geheim);

  // D6 Englische Texte in der Oberfläche (grobe Heuristik: sichtbarer JSX-Text)
  const tsx = CODE.filter((d) => d.endsWith('.tsx'));
  const englisch = suchen(tsx, />\s*(Save|Cancel|Delete|Close|Open|Settings|Loading|Error|Next|Back|Yes|No|Submit|Search|Help|Edit|Add|Remove)\s*</);
  melden('D Fachregeln & Sauberkeit', 'deutsch', 'UI-Texte auf Deutsch', englisch.length ? 'warnung' : 'ok', englisch, 'CLAUDE.md: UI-Texte auf Deutsch');
}

// ---------- E. Änderungen seit Basis ----------
{
  const basis = OPT.seit ?? sh('git merge-base HEAD origin/main') ?? null;
  // Drei Punkte = nur eigene Änderungen; klappt nicht bei flachem Klon → zwei Punkte als Notlösung
  const liste = basis ? (sh(`git diff --name-only ${basis}...HEAD`) ?? sh(`git diff --name-only ${basis} HEAD`)) : null;
  const geaendert = (liste ?? '').split('\n').filter(Boolean);
  if (!basis) melden('E Änderungen', 'basis', 'Vergleichsbasis', 'uebersprungen', [], '--seit <ref> angeben (z. B. Commit vor Sitzungsbeginn)');
  else if (liste === null) melden('E Änderungen', 'basis', `Vergleichsbasis ${basis}`, 'fehler', ['Basis nicht im lokalen Verlauf'], '`git fetch --depth=200 origin <branch>` und erneut prüfen');
  else {
    const logik = geaendert.filter((d) => d.startsWith('src/shared/') && d.endsWith('.ts') && !d.endsWith('.test.ts') && !/\/(index|typen|ids|api)\.ts$/.test(d));
    const ohneTestAenderung = logik.filter((d) => !geaendert.some((t) => t.endsWith('.test.ts') && dirname(t) === dirname(d)));
    melden('E Änderungen', 'logik-tests', `Geänderte Logik mit Test-Änderung (${logik.length - ohneTestAenderung.length}/${logik.length})`,
      ohneTestAenderung.length ? 'warnung' : 'ok', ohneTestAenderung.map((d) => `${d} geändert, kein Test im selben Ordner geändert`));
    const ui = geaendert.filter((d) => /^src\/renderer\/.*\.tsx$/.test(d));
    const bilder = geaendert.filter((d) => /\.(png|jpg)$/.test(d));
    melden('E Änderungen', 'screenshots', `Oberfläche geändert (${ui.length} Dateien) → neue Screenshots`, ui.length && !bilder.length ? 'warnung' : 'ok',
      ui.length && !bilder.length ? ['Oberfläche geändert, aber keine Bilder aktualisiert (`npm run screenshots`)'] : []);
    const handoffGeaendert = geaendert.includes('HANDOFF.md');
    melden('E Änderungen', 'handoff-aktuell', 'HANDOFF.md mitgeändert', geaendert.length && !handoffGeaendert ? 'warnung' : 'ok',
      geaendert.length && !handoffGeaendert ? ['Code geändert, HANDOFF.md nicht'] : []);
    // nur zur Information für die Skill: Liste der geänderten Dateien
    ergebnisse.geaendert = geaendert;
    ergebnisse.basis = basis;
  }
}

// ---------- Ausgabe ----------
const ZEICHEN = { ok: '✅', warnung: '⚠️', fehler: '❌', uebersprungen: '⏭️' };
const zaehl = (s) => ergebnisse.filter((e) => e.status === s).length;
const summe = { ok: zaehl('ok'), warnung: zaehl('warnung'), fehler: zaehl('fehler'), uebersprungen: zaehl('uebersprungen') };
const bericht = {
  zeit: new Date().toISOString(),
  branch: sh('git rev-parse --abbrev-ref HEAD'),
  commit: sh('git rev-parse --short HEAD'),
  basis: ergebnisse.basis ?? null,
  geaendert: ergebnisse.geaendert ?? [],
  summe,
  pruefungen: [...ergebnisse],
};

let md = `# Prüfbericht\n\n${bericht.zeit} · Branch \`${bericht.branch}\` @ \`${bericht.commit}\`\n\n`;
md += `**${summe.fehler} Fehler · ${summe.warnung} Warnungen · ${summe.ok} ok · ${summe.uebersprungen} übersprungen**\n`;
let gruppe = '';
for (const e of ergebnisse) {
  if (e.gruppe !== gruppe) { gruppe = e.gruppe; md += `\n## ${gruppe}\n\n`; }
  md += `- ${ZEICHEN[e.status]} **${e.titel}**${e.hinweis && e.status !== 'ok' ? ` – ${e.hinweis}` : ''}\n`;
  for (const d of e.details.slice(0, 40)) md += `  - \`${d.replace(/`/g, "'")}\`\n`;
  if (e.details.length > 40) md += `  - … und ${e.details.length - 40} weitere\n`;
}
mkdirSync(join(WURZEL, 'out/pruefung'), { recursive: true });
writeFileSync(join(WURZEL, 'out/pruefung/bericht.md'), md);
writeFileSync(join(WURZEL, 'out/pruefung/bericht.json'), JSON.stringify(bericht, null, 2));

if (OPT.json) process.stdout.write(JSON.stringify(bericht, null, 2) + '\n');
else {
  process.stdout.write(md);
  process.stdout.write(`\nBericht: out/pruefung/bericht.md\n`);
}
process.exit(summe.fehler ? 1 : 0);
