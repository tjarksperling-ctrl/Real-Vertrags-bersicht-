#!/usr/bin/env node
/**
 * Abschlussprüfung (#überprüfen) – prüft Claudes Arbeit an der App automatisch auf Lücken und Fehler.
 * Teil 1 von 2: Dieses Skript prüft alles Mechanische. Teil 2 ist die Skill `.claude/skills/pruefen/SKILL.md`
 * (Auftrag ↔ Ergebnis, Fachregeln, Diff lesen, Screenshots ansehen, Bericht).
 *
 * Aufruf:  node werkzeug/pruefen.mjs [Optionen]
 *   --schnell          ohne `npm run build`
 *   --ohne-befehle     keine npm-Befehle, nur statische Prüfungen (Sekunden)
 *   --seit <ref>       Änderungsprüfungen (Gruppe E) gegen diesen Stand.
 *                      Standard: letzte Prüfmarke in HANDOFF.md (<!-- pruefung: bis=<commit> -->)
 *   --auftrag <text>   Überschrift (Teil davon) des Auftrags in HANDOFF.md → Matrix-Gerüst out/pruefung/matrix.md
 *                      Standard: der neueste „## Auftrag …“-Abschnitt bzw. „Weiter/Als Nächstes“ im letzten Protokoll
 *   --streng           Warnungen zählen wie Fehler (Exit-Code)
 *   --json             nur JSON auf stdout
 * Bericht: out/pruefung/bericht.md, bericht.json, matrix.md (out/ ist in .gitignore).
 * Exit-Code: 0 = keine Fehler, 1 = Fehler, 2 = Aufruf falsch.
 *
 * Ausnahmen (nur Textsuchen in Gruppe D): `// pruefen: ok <Grund>` in der Fundzeile oder direkt darüber.
 * Grundsatz: Jede Meldung nennt Fundstellen (Datei:Zeile), damit nichts „gefühlt grün“ ist.
 * Keine Abhängigkeiten außer Node ≥ 20. Selbsttest: `node --test werkzeug/`.
 */
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, dirname, basename, posix } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Dateien des Prüfwerkzeugs (zählen nicht als „nicht committet“, solange sie nur ausgeliehen sind). */
export const WERKZEUG_DATEIEN = [
  'werkzeug/pruefen.mjs',
  'werkzeug/pruefen.test.mjs',
  'werkzeug/PRUEFEN.md',
  '.claude/skills/pruefen/SKILL.md',
  '.claude/hooks/ueberpruefen.mjs',
  '.claude/settings.json',
  'src/shared/rechnen/invarianten.test.ts',
  'src/main/copilot.datenschutz.test.ts',
];
/** Schutz-Tests, die nie wegfallen dürfen. */
export const SCHUTZ_TESTS = {
  'src/shared/rechnen/invarianten.test.ts': 'Rechen- und Sync-Regeln (Zufallsfassungen)',
  'src/main/copilot.datenschutz.test.ts': 'Datenschutz beim Copilot-Versand',
};
const STATUS = ['ok', 'warnung', 'fehler', 'uebersprungen'];

export function optionenLesen(argv) {
  const opt = { schnell: false, ohneBefehle: false, json: false, streng: false, seit: null, auftrag: null, wurzel: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--schnell') opt.schnell = true;
    else if (a === '--ohne-befehle') opt.ohneBefehle = true;
    else if (a === '--json') opt.json = true;
    else if (a === '--streng') opt.streng = true;
    else if (a === '--seit' || a === '--auftrag' || a === '--wurzel') {
      const w = argv[++i];
      if (!w || w.startsWith('--')) throw new Error(`${a} braucht einen Wert`);
      opt[a.slice(2)] = w;
    } else throw new Error(`Unbekannte Option: ${a}`);
  }
  return opt;
}

// =====================================================================================
export function pruefen(optionen = {}) {
  const WURZEL = optionen.wurzel ?? join(dirname(fileURLToPath(import.meta.url)), '..');
  const OPT = { schnell: false, ohneBefehle: false, seit: null, auftrag: null, ...optionen };
  const ergebnisse = [];
  const extra = { geaendert: [], basis: null, basisQuelle: null, matrix: null, bilder: [] };

  // ---------- Hilfen ----------
  const melden = (gruppe, id, titel, status, details = [], hinweis = '') => {
    if (!STATUS.includes(status)) throw new Error(status);
    ergebnisse.push({ gruppe, id, titel, status, details, hinweis });
  };
  const pfad = (p) => join(WURZEL, p);
  const gibt = (p) => existsSync(pfad(p));
  const lesen = (p) => readFileSync(pfad(p), 'utf8');
  const sh = (cmd) => {
    try {
      return execSync(cmd, { cwd: WURZEL, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30_000 }).trim();
    } catch {
      return null;
    }
  };
  const dateien = (ordner, filter = () => true) => {
    if (!gibt(ordner)) return [];
    const aus = [];
    for (const n of readdirSync(pfad(ordner))) {
      if (n === 'node_modules' || n.startsWith('.') && ordner === '.') continue;
      if (n === '.git' || n === 'node_modules') continue;
      const rel = ordner === '.' ? n : `${ordner}/${n}`;
      if (statSync(pfad(rel)).isDirectory()) {
        if (ordner === '.' && (n === 'out' || n === 'dist' || n === 'coverage')) continue;
        aus.push(...dateien(rel, filter));
      } else if (filter(n)) aus.push(rel);
    }
    return aus;
  };
  const zwischenspeicher = new Map();
  const inhalt = (d) => {
    if (!zwischenspeicher.has(d)) zwischenspeicher.set(d, lesen(d));
    return zwischenspeicher.get(d);
  };
  /** Alle Treffer als „datei:zeile  text“; `pruefen: ok <Grund>` in der Zeile oder darüber nimmt sie aus. */
  const suchen = (liste, muster, ausnahme = () => false) => {
    const treffer = [];
    for (const d of liste) {
      const zeilen = inhalt(d).split('\n');
      zeilen.forEach((z, i) => {
        if (/pruefen: ok\s+\S/.test(z) || /pruefen: ok\s+\S/.test(zeilen[i - 1] ?? '')) return;
        if (muster.test(z) && !ausnahme(z, d)) treffer.push(`${d}:${i + 1}  ${z.trim().slice(0, 150)}`);
      });
    }
    return treffer;
  };
  const npm = (skript) => {
    const r = spawnSync('npm', ['run', skript], { cwd: WURZEL, encoding: 'utf8', shell: process.platform === 'win32', timeout: 15 * 60_000 });
    return { ok: r.status === 0, text: `${r.stdout ?? ''}\n${r.stderr ?? ''}` };
  };
  const letzteZeilen = (t, n = 25) => t.split('\n').filter((z) => z.trim()).slice(-n);

  const SRC = dateien('src', (n) => /\.(ts|tsx)$/.test(n) && !n.endsWith('.d.ts'));
  const CODE = SRC.filter((d) => !/\.test\.tsx?$/.test(d));
  const TESTS = SRC.filter((d) => /\.test\.tsx?$/.test(d));
  const HANDOFF = gibt('HANDOFF.md') ? lesen('HANDOFF.md') : '';
  const PAKET = gibt('package.json') ? JSON.parse(lesen('package.json')) : {};

  // =========================== A. Grundlagen ===========================
  let testAnzahl = null;
  if (OPT.ohneBefehle) {
    melden('A Grundlagen', 'befehle', 'Tests, Typprüfung, Build', 'uebersprungen', [], 'mit --ohne-befehle aufgerufen');
  } else if (!gibt('node_modules')) {
    melden('A Grundlagen', 'install', 'Abhängigkeiten installiert', 'fehler', ['node_modules fehlt'], '`npm ci` ausführen (in der Cloud: ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci)');
  } else {
    const t = npm('test');
    const m = t.text.match(/Tests\s+(?:(\d+) failed \| )?(\d+) passed(?: \| (\d+) skipped)?(?: \| (\d+) todo)? \((\d+)\)/);
    testAnzahl = m ? { fehlgeschlagen: Number(m[1] ?? 0), bestanden: Number(m[2]), uebersprungen: Number(m[3] ?? 0) + Number(m[4] ?? 0), gesamt: Number(m[5]) } : null;
    const rot = [...t.text.matchAll(/(?:FAIL|×)\s+(.+?)(?:\s+\d+ms)?$/gm)].map((x) => x[1].trim());
    melden('A Grundlagen', 'test', `npm test${testAnzahl ? ` (${testAnzahl.bestanden}/${testAnzahl.gesamt})` : ''}`, t.ok ? 'ok' : 'fehler',
      t.ok ? [] : [...new Set(rot)].slice(0, 20).concat(rot.length ? [] : letzteZeilen(t.text)));
    if (testAnzahl?.uebersprungen) melden('A Grundlagen', 'test-skip', 'Keine übersprungenen Tests', 'warnung', [`${testAnzahl.uebersprungen} Tests übersprungen/todo`]);
    const ty = npm('typecheck');
    melden('A Grundlagen', 'typecheck', 'npm run typecheck', ty.ok ? 'ok' : 'fehler', ty.ok ? [] : ty.text.split('\n').filter((z) => /error TS/.test(z)).slice(0, 25));
    if (OPT.schnell) melden('A Grundlagen', 'build', 'npm run build', 'uebersprungen', [], 'mit --schnell aufgerufen');
    else {
      const b = npm('build');
      melden('A Grundlagen', 'build', 'npm run build', b.ok ? 'ok' : 'fehler', b.ok ? [] : letzteZeilen(b.text));
    }
  }
  {
    const fehlt = Object.entries(SCHUTZ_TESTS).filter(([d]) => !gibt(d)).map(([d, was]) => `${d} fehlt (${was})`);
    melden('A Grundlagen', 'schutz-tests', `Schutz-Tests vorhanden (${Object.keys(SCHUTZ_TESTS).length - fehlt.length}/${Object.keys(SCHUTZ_TESTS).length})`, fehlt.length ? 'fehler' : 'ok', fehlt,
      'Diese Tests sichern Fachregeln und Datenschutz ab und dürfen nicht entfernt werden');
  }

  // =========================== B. Git & Übergabe ===========================
  const zweig = sh('git rev-parse --abbrev-ref HEAD');
  const kopf = sh('git rev-parse HEAD');
  {
    const status = sh('git status --porcelain');
    if (status === null) melden('B Git & Übergabe', 'git', 'Git-Repository', 'fehler', ['kein Git-Repository']);
    else {
      const offen = status.split('\n').filter(Boolean).filter((z) => {
        const datei = z.slice(3).replace(/^"|"$/g, '');
        if (datei.startsWith('out/')) return false;
        // ausgeliehene Werkzeug-Dateien (noch nicht im Arbeitsbranch) nicht anmahnen
        return !(z.startsWith('??') && WERKZEUG_DATEIEN.some((w) => w === datei || w.startsWith(datei)));
      });
      melden('B Git & Übergabe', 'sauber', 'Alles committet', offen.length ? 'fehler' : 'ok', offen.slice(0, 30), 'Nicht Committetes geht beim Sitzungsende verloren');

      // gepusht? Erst über die Upstream-Referenz, sonst direkt beim Server nachfragen (flache Cloud-Klone)
      const fern = zweig && zweig !== 'HEAD' ? sh(`git ls-remote --heads origin ${zweig}`) : null;
      const fernSha = fern?.split(/\s+/)[0] || null;
      if (!zweig || zweig === 'HEAD') melden('B Git & Übergabe', 'gepusht', 'Gepusht', 'uebersprungen', [], 'kein Branch ausgecheckt (losgelöster Stand)');
      else if (fern === null) melden('B Git & Übergabe', 'gepusht', `Gepusht (${zweig})`, 'warnung', ['Server nicht erreichbar – nicht prüfbar']);
      else if (!fernSha) melden('B Git & Übergabe', 'gepusht', `Gepusht (${zweig})`, 'fehler', ['Branch existiert auf dem Server nicht'], '`git push -u origin <branch>`');
      else if (fernSha === kopf) melden('B Git & Übergabe', 'gepusht', `Gepusht (${zweig})`, 'ok');
      else {
        const vorne = sh(`git merge-base --is-ancestor ${fernSha} HEAD && echo ja`);
        melden('B Git & Übergabe', 'gepusht', `Gepusht (${zweig})`, 'fehler',
          [vorne ? 'Lokale Commits sind nicht gepusht' : `Server-Stand ${fernSha.slice(0, 7)} ≠ lokal ${kopf?.slice(0, 7)} (fremde Commits? erst holen)`]);
      }
    }
  }

  const abschnitte = [...HANDOFF.matchAll(/^## (.+)$/gm)].map((m) => ({ titel: m[1].trim(), pos: m.index }));
  const abschnittText = (a) => {
    const i = abschnitte.indexOf(a);
    return HANDOFF.slice(a.pos, abschnitte[i + 1]?.pos ?? HANDOFF.length);
  };
  const letztesProto = [...abschnitte].reverse().find((a) => /Übergabeprotokoll/i.test(a.titel));
  if (!HANDOFF) melden('B Git & Übergabe', 'handoff', 'HANDOFF.md vorhanden', 'fehler', ['HANDOFF.md fehlt']);
  else if (!letztesProto) melden('B Git & Übergabe', 'handoff', 'HANDOFF.md: Übergabeprotokoll', 'fehler', ['kein „## Übergabeprotokoll …“ gefunden']);
  else {
    const text = HANDOFF.slice(letztesProto.pos);
    const d = [];
    const danach = abschnitte.slice(abschnitte.indexOf(letztesProto) + 1).filter((a) => !/^Prüfung/i.test(a.titel));
    if (danach.length) d.push(`Nach dem letzten Übergabeprotokoll folgt noch „${danach.at(-1).titel}“ – Protokoll veraltet?`);
    if (!/Prompt für (den|die) nächste/i.test(text)) d.push('Kein „Prompt für den nächsten Chat“ im letzten Übergabeprotokoll');
    melden('B Git & Übergabe', 'handoff', `HANDOFF.md: letztes Protokoll „${letztesProto.titel}“`, d.length ? 'warnung' : 'ok', d,
      'Die nächste Sitzung braucht ein aktuelles Protokoll mit Prompt');

    // Angaben im Protokoll gegen die Wirklichkeit
    const beh = [];
    const testZahlen = [...text.matchAll(/(\d+)\s*\/\s*(\d+)/g)].filter((m) => /test/i.test(text.slice(Math.max(0, m.index - 30), m.index)));
    const tm = testZahlen.at(-1);
    if (tm && testAnzahl && Number(tm[2]) !== testAnzahl.gesamt) beh.push(`Protokoll nennt ${tm[1]}/${tm[2]} Tests, tatsächlich ${testAnzahl.bestanden}/${testAnzahl.gesamt}`);
    const vm = [...text.matchAll(/Version(?:\s+in\s+`?package\.json`?)?[:\s]+(?:auf\s+)?`?v?(\d+\.\d+\.\d+)/gi)].at(-1);
    if (vm && PAKET.version && vm[1] !== PAKET.version) beh.push(`Protokoll nennt Version ${vm[1]}, package.json hat ${PAKET.version}`);
    for (const m of text.matchAll(/`([\w./-]+\.(?:ts|tsx|md|mjs|yml|css|html|png|jpg|pdf|json))`/g)) {
      const p = m[1];
      if (p.includes('/') && !/[*<]/.test(p) && !p.startsWith('http') && !gibt(p)) beh.push(`Im Protokoll genannt, existiert nicht: ${p}`);
    }
    for (const m of text.matchAll(/\b(?:Commit|commit)\s+`?([0-9a-f]{7,40})`?/g)) {
      if (sh(`git cat-file -e ${m[1]}^{commit} && echo ja`) === null && sh('git rev-parse --is-shallow-repository') === 'false') beh.push(`Commit ${m[1]} gibt es nicht`);
    }
    melden('B Git & Übergabe', 'behauptungen', 'Angaben im Protokoll stimmen', beh.length ? 'fehler' : 'ok', [...new Set(beh)],
      'Falsche Angaben führen die nächste Sitzung in die Irre – Protokoll korrigieren');
  }

  {
    // Reihen: „### Vorläufige Entscheidungen …“ beginnt eine Reihe, „… (Fortsetzung)“ setzt sie fort
    const reihen = [];
    for (const block of HANDOFF.matchAll(/^###? Vorläufige Entscheidungen([^\n]*)\n([\s\S]*?)(?=\n## |\n### |(?![\s\S]))/gm)) {
      const nummern = [...block[2].matchAll(/^(\d+)\. /gm)].map((m) => Number(m[1]));
      if (!nummern.length) continue;
      if (/Fortsetzung/i.test(block[1]) && reihen.length) reihen.at(-1).nummern.push(...nummern);
      else reihen.push({ titel: block[1].trim(), nummern });
    }
    const reihe = reihen.at(-1);
    if (reihe) {
      const d = [];
      const n = reihe.nummern;
      n.forEach((x, i) => { if (i > 0 && x !== n[i - 1] + 1) d.push(`nach Nr. ${n[i - 1]} folgt Nr. ${x}`); });
      if (n[0] !== 1) d.push(`beginnt mit Nr. ${n[0]}`);
      melden('B Git & Übergabe', 'entscheidungen', `Vorläufige Entscheidungen ${reihe.titel} 1–${Math.max(...n)} lückenlos`, d.length ? 'warnung' : 'ok', d,
        'Lücken oder doppelte Nummern machen die Freigabeliste unklar');
    }
  }

  // =========================== C. Verdrahtung ===========================
  const RENDERER = CODE.filter((d) => d.startsWith('src/renderer/'));
  const rendererText = RENDERER.map(inhalt).join('\n');
  const rendererAlles = dateien('src/renderer', (n) => /\.(tsx?|css|html)$/.test(n)).map(inhalt).join('\n');
  {
    const preload = gibt('src/preload/index.ts') ? inhalt('src/preload/index.ts') : '';
    const mainText = CODE.filter((d) => d.startsWith('src/main/')).map(inhalt).join('\n');
    const invoke = [...new Set([...preload.matchAll(/ipcRenderer\.invoke\(\s*'([^']+)'/g)].map((m) => m[1]))];
    const send = [...new Set([...preload.matchAll(/ipcRenderer\.send\(\s*'([^']+)'/g)].map((m) => m[1]))];
    const horchen = [...new Set([...preload.matchAll(/(?:ipcRenderer\.on|horchen(?:<[^>]*>)?)\(\s*'([^']+)'/g)].map((m) => m[1]))];
    const handle = new Set([...mainText.matchAll(/ipcMain\.handle\(\s*'([^']+)'/g)].map((m) => m[1]));
    const on = new Set([...mainText.matchAll(/ipcMain\.(?:on|once)\(\s*'([^']+)'/g)].map((m) => m[1]));
    const mainOhneEmpfang = mainText.replace(/ipcMain\.(?:handle|on|once)\(\s*'[^']+'/g, '');
    const fehlend = [
      ...invoke.filter((k) => !handle.has(k)).map((k) => `invoke('${k}') ohne ipcMain.handle`),
      ...send.filter((k) => !on.has(k)).map((k) => `send('${k}') ohne ipcMain.on`),
      // Ereignisse: Kanalname muss im Hauptprozess außerhalb von ipcMain.handle/on vorkommen (send direkt oder über Hilfsfunktion)
      ...horchen.filter((k) => !mainOhneEmpfang.includes(`'${k}'`)).map((k) => `Ereignis '${k}' wird abonniert, aber vom Hauptprozess nie gesendet`),
    ];
    melden('C Verdrahtung', 'ipc', `IPC-Kanäle (${invoke.length + send.length + horchen.length}) verbunden`, fehlend.length ? 'fehler' : 'ok', fehlend,
      'Fehlender Empfänger = Knopf ohne Funktion (Fehler erst beim Klick)');
    const tot = [...handle].filter((k) => !invoke.includes(k)).map((k) => `ipcMain.handle('${k}') wird nie aufgerufen`);
    if (tot.length) melden('C Verdrahtung', 'ipc-tot', 'Keine unbenutzten IPC-Empfänger', 'warnung', tot);

    // Api-Funktionen laut Typ `Api` (src/shared/api.ts) – werden sie in der Oberfläche benutzt?
    const apiTyp = gibt('src/shared/api.ts') ? (inhalt('src/shared/api.ts').match(/export interface Api \{([\s\S]*?)\n\}/)?.[1] ?? '') : '';
    const apiNamen = [...apiTyp.matchAll(/^\s{2}(\w+)\??\s*[(:<]/gm)].map((m) => m[1]);
    const nieBenutzt = apiNamen.filter((n) => !new RegExp(`\\bapi\\.${n}\\b|\\b${n}\\s*:\\s*window\\.api|\\{[^}]*\\b${n}\\b[^}]*\\}\\s*=\\s*window\\.api`).test(rendererText))
      .map((n) => `window.api.${n}() wird in der Oberfläche nie aufgerufen`);
    const nichtImPreload = apiNamen.filter((n) => !new RegExp(`^\\s{2}${n}\\s*:`, 'm').test(preload)).map((n) => `Api.${n} fehlt im Preload`);
    melden('C Verdrahtung', 'api', `Api-Funktionen (${apiNamen.length}) eingebunden`, nichtImPreload.length ? 'fehler' : nieBenutzt.length ? 'warnung' : 'ok', [...nichtImPreload, ...nieBenutzt],
      'Gebaut, aber nirgends aufgerufen = typische Lücke („fertig“, aber für Nutzer unerreichbar)');
  }

  // Erreichbarkeit: jede Code-Datei hängt an einem Einstiegspunkt (sonst gebaut, aber nicht eingebunden)
  {
    const EINSTIEG = ['src/main/index.ts', 'src/preload/index.ts', 'src/renderer/src/main.tsx'].filter(gibt);
    const aufloesen = (von, spez) => {
      if (!spez.startsWith('.')) return null;
      const basis = posix.normalize(posix.join(posix.dirname(von), spez));
      for (const k of [basis, `${basis}.ts`, `${basis}.tsx`, `${basis}/index.ts`, `${basis}/index.tsx`]) if (CODE.includes(k) || TESTS.includes(k)) return k;
      return null;
    };
    const importe = (d) => [...inhalt(d).matchAll(/(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g)]
      .map((m) => aufloesen(d, m[1] ?? m[2] ?? m[3])).filter(Boolean);
    const erreicht = new Set();
    const stapel = [...EINSTIEG];
    while (stapel.length) {
      const d = stapel.pop();
      if (erreicht.has(d)) continue;
      erreicht.add(d);
      stapel.push(...importe(d));
    }
    const vonTests = new Set(TESTS.flatMap(importe));
    const nurTests = CODE.filter((d) => !erreicht.has(d) && vonTests.has(d) && !d.includes('/testdaten/'));
    const ganzTot = CODE.filter((d) => !erreicht.has(d) && !vonTests.has(d) && !d.includes('/testdaten/'));
    if (EINSTIEG.length) {
      melden('C Verdrahtung', 'erreichbar', `Code-Dateien eingebunden (${erreicht.size}/${CODE.length})`, nurTests.length + ganzTot.length ? 'warnung' : 'ok',
        [...nurTests.map((d) => `${d}: nur von Tests benutzt, nicht von der App`), ...ganzTot.map((d) => `${d}: wird von nichts importiert`)],
        'Nicht eingebundene Dateien sind meist vergessene Anschlüsse');
    }
  }

  if (gibt('src/shared/hilfe/einfuehrung.ts')) {
    const q = inhalt('src/shared/hilfe/einfuehrung.ts');
    const ziele = [...q.matchAll(/\bziel:\s*'([^']+)'/g)].map((m) => m[1]);
    const selektoren = Object.fromEntries([...q.matchAll(/ziel === '([^']+)'\)\s*return '([^']+)'/g)].map((m) => [m[1], m[2]]));
    const fehlt = [];
    for (const z of ziele) {
      if (rendererAlles.includes(`data-tour="${z}"`)) continue;
      const sel = selektoren[z];
      if (!sel) { fehlt.push(`Ziel „${z}“: kein data-tour="${z}" und kein Selektor in tourSelektor()`); continue; }
      const ohne = [...sel.matchAll(/\.([\w-]+)/g)].map((m) => m[1]).filter((k) => !new RegExp(`className=[^\\n]*\\b${k}\\b|\\.${k}\\b`).test(rendererAlles));
      if (ohne.length) fehlt.push(`Ziel „${z}“ → '${sel}': Klasse(n) ${ohne.join(', ')} kommen in der Oberfläche nicht vor`);
    }
    const themenIds = gibt('src/shared/hilfe/themen.ts') ? [...inhalt('src/shared/hilfe/themen.ts').matchAll(/^\s{4}id:\s*'([^']+)'/gm)].map((m) => m[1]) : [];
    if (themenIds.length) for (const m of q.matchAll(/\bthema:\s*'([^']+)'/g)) if (!themenIds.includes(m[1])) fehlt.push(`Einführung verweist auf unbekanntes Hilfethema „${m[1]}“`);
    melden('C Verdrahtung', 'tour', `Einführung: Ziele (${ziele.length}) und Themen vorhanden`, fehlt.length ? 'fehler' : 'ok', fehlt, 'Fehlendes Ziel = Einführungsschritt zeigt ins Leere');
  }

  if (gibt('src/shared/hilfe/themen.ts')) {
    const bilder = [...inhalt('src/shared/hilfe/themen.ts').matchAll(/\bbild:\s*'([^']+)'/g)].map((m) => m[1]);
    const fehlt = bilder.filter((b) => !gibt(`src/renderer/public/hilfe/${b}`)).map((b) => `src/renderer/public/hilfe/${b} fehlt`);
    melden('C Verdrahtung', 'hilfe-bilder', `Hilfe-Bilder (${bilder.length}) vorhanden`, fehlt.length ? 'fehler' : 'ok', fehlt, '`npm run screenshots hilfe` erzeugt sie');
  }

  if (gibt('mockups/index.html')) {
    const seiten = readdirSync(pfad('mockups')).filter((n) => n.endsWith('.html'));
    const linksVon = (s) => [...inhalt(`mockups/${s}`).matchAll(/href="([^"#:]+)"/g)].map((m) => m[1]);
    const index = linksVon('index.html');
    const ueberall = new Set(seiten.flatMap(linksVon));
    const tot = index.filter((l) => !gibt(`mockups/${l}`)).map((l) => `Link ins Leere: ${l}`);
    // Varianten ohne Link sind ok, wenn HANDOFF.md sie nennt (dokumentiert)
    const verwaist = seiten.filter((s) => s !== 'index.html' && !ueberall.has(s) && !HANDOFF.includes(s)).map((s) => `weder verlinkt noch in HANDOFF.md erwähnt: ${s}`);
    melden('C Verdrahtung', 'mockups', `Mockups (${seiten.length - 1}) erreichbar`, tot.length ? 'fehler' : verwaist.length ? 'warnung' : 'ok', [...tot, ...verwaist]);
  }

  if (gibt('mockups/style.css') && gibt('src/renderer/src/stil/mockup.css')) {
    const ohneKopf = (t) => t.replace(/^\/\*[\s\S]*?\*\/\s*/, '').trim();
    const gleich = ohneKopf(inhalt('mockups/style.css')) === ohneKopf(inhalt('src/renderer/src/stil/mockup.css'));
    melden('C Verdrahtung', 'stil-kopie', 'mockup.css = Kopie von mockups/style.css', gleich ? 'ok' : 'fehler', gleich ? [] : ['Inhalte weichen ab (`diff mockups/style.css src/renderer/src/stil/mockup.css`)'],
      'CLAUDE.md: Stil ist eine Kopie – Änderungen in mockups/style.css und dann kopieren, eigenes in app.css');
  }

  // =========================== D. Fachregeln & Sauberkeit ===========================
  {
    const shared = CODE.filter((d) => d.startsWith('src/shared/') && !/\/(index|typen|ids|api)\.ts$/.test(d) && !d.includes('/testdaten/'));
    const testText = new Map(TESTS.map((t) => [t, inhalt(t)]));
    const ohneTest = shared.filter((d) => {
      const name = basename(d).replace(/\.tsx?$/, '');
      return ![...testText].some(([t, txt]) => dirname(t) === dirname(d) && (basename(t).startsWith(`${name}.`) || new RegExp(`from '\\./${name}'`).test(txt)))
        && ![...testText.values()].some((txt) => new RegExp(`from '[./]*(?:[\\w-]+/)*${name}'`).test(txt) && txt.includes(posix.basename(dirname(d))));
    });
    melden('D Fachregeln & Sauberkeit', 'tests-vorhanden', `Logik in src/shared hat Tests (${shared.length - ohneTest.length}/${shared.length})`, ohneTest.length ? 'warnung' : 'ok',
      ohneTest.map((d) => `${d}: kein Test importiert diese Datei`), 'CLAUDE.md: Tests für Logik in src/shared');
  }
  {
    // Rechenlogik nur in src/shared: Geld-Wörter + Rechnen in derselben Zeile außerhalb von src/shared
    const ausserhalb = CODE.filter((d) => !d.startsWith('src/shared/'));
    const geld = /\b(betrag|beitrag|summe|sparrate|rate|cent|euro|einmal\w*|guthaben|restschuld|ersparnis|differenz|monat\w*|jahr\w*|gesamt\w*)\b|€/i;
    const rechnen = /Math\.(round|floor|ceil|trunc)\(|toFixed\(|parseFloat\(|[*/]\s*(12|100)\b|\b(12|100)\s*[*/]/;
    const treffer = suchen(ausserhalb, rechnen, (z) => !geld.test(z) || /formatBetrag|leseBetrag/.test(z));
    melden('D Fachregeln & Sauberkeit', 'rechenlogik', 'Rechenlogik nur in src/shared', treffer.length ? 'warnung' : 'ok', treffer,
      'CLAUDE.md: Rechenlogik nie in UI/PDF duplizieren – nach src/shared/rechnen verschieben oder mit `// pruefen: ok <Grund>` begründen');
  }
  {
    const css = dateien('src/renderer', (n) => n.endsWith('.css'));
    const d = [];
    for (const datei of css) {
      for (const m of inhalt(datei).matchAll(/([^{}]+)\{([^}]*)\}/g)) {
        const sel = m[1].trim();
        if (!/(^|[\s.,>])[\w-]*\bbem\w*\b/i.test(sel) || !/\.[\w-]*bem/i.test(sel)) continue;
        if (/text-overflow\s*:\s*ellipsis|line-clamp|white-space\s*:\s*nowrap|max-height[^;]*;[^}]*overflow\s*:\s*hidden/i.test(m[2])) {
          d.push(`${datei}: „${sel.slice(0, 80)}“ schneidet ab (${m[2].trim().slice(0, 80)})`);
        }
      }
    }
    melden('D Fachregeln & Sauberkeit', 'bemerkung', 'Bemerkung nie abgeschnitten (CSS)', d.length ? 'fehler' : 'ok', d, 'CLAUDE.md: Bemerkung mehrzeilig, nie abgeschnitten (auch PDF)');
  }
  {
    const kiDateien = CODE.filter((d) => /copilot|\/ki\//i.test(d));
    const kunde = suchen(kiDateien, /kunde\w*\.name|kundenname|kundeName/i, (z) => /^\s*(\*|\/\/)|entfern|ohne|bereinig|kein|nie |nicht/i.test(z));
    const fremd = suchen(CODE.filter((d) => !d.endsWith('src/main/copilot.ts')), /\/copilot\/|\bcopilot\/conversations/i, (z) => /^\s*(\*|\/\/)/.test(z));
    melden('D Fachregeln & Sauberkeit', 'datenschutz-ki', 'Datenweg zu Copilot nur über geprüften Code', kunde.length + fremd.length ? 'warnung' : 'ok',
      [...kunde.map((t) => `Kundenname im KI-Code: ${t}`), ...fremd.map((t) => `Copilot-Aufruf außerhalb src/main/copilot.ts (nicht durch Datenschutz-Test abgedeckt): ${t}`)],
      'CLAUDE.md: Name vor KI-Versand entfernen; Copilot-Hilfe nie mit Kundendaten');
  }
  {
    const only = suchen(TESTS, /\b(it|test|describe)\.(only|skip|todo)\(|\b[xf](it|describe)\(/);
    melden('D Fachregeln & Sauberkeit', 'test-only', 'Keine .only/.skip in Tests', only.length ? 'fehler' : 'ok', only);
    const todo = suchen(CODE, /\b(TODO|FIXME|XXX|HACK)\b/);
    melden('D Fachregeln & Sauberkeit', 'todo', 'Keine TODO/FIXME im Code', todo.length ? 'warnung' : 'ok', todo, 'Offenes gehört ins HANDOFF, nicht still in den Code');
    const debug = suchen(CODE, /\bdebugger\b|console\.(log|debug)\(/);
    melden('D Fachregeln & Sauberkeit', 'debug', 'Keine Debug-Ausgaben', debug.length ? 'warnung' : 'ok', debug);
    const typen = suchen(CODE, /:\s*any\b|\bas any\b|<any>|@ts-ignore|@ts-nocheck/);
    melden('D Fachregeln & Sauberkeit', 'typen', 'Keine Typ-Abkürzungen (any, ts-ignore)', typen.length ? 'warnung' : 'ok', typen);
    const alle = dateien('.', (n) => /\.(ts|tsx|mjs|js|cjs|json|yml|yaml|md|env|txt)$/.test(n) || n.startsWith('.env')).filter((d) => d !== 'package-lock.json');
    const geheim = suchen(alle, /gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY|\bsk-(ant-)?[A-Za-z0-9_-]{30,}|AKIA[0-9A-Z]{16}|client_secret\s*[:=]\s*['"][^'"\s]{12,}|\b[A-Za-z0-9~._-]{3}8Q~[A-Za-z0-9~._-]{30,}/, (z, d) => d === 'werkzeug/pruefen.mjs' || d === 'werkzeug/pruefen.test.mjs');
    melden('D Fachregeln & Sauberkeit', 'geheimnisse', 'Keine Zugangsdaten im Repo', geheim.length ? 'fehler' : 'ok', geheim.map((t) => t.replace(/(.{20}).*/, '$1…')),
      'Sofort entfernen und den Schlüssel beim Anbieter sperren/erneuern');
    const tsx = CODE.filter((d) => d.endsWith('.tsx'));
    const WOERTER = 'Save|Cancel|Delete|Close|Open|Settings|Loading|Error|Next|Back|Yes|No|Submit|Search|Help|Edit|Add|Remove|Undo|Redo|Retry|Continue|Skip|Done|Finish|Sign in|Sign out|Log in|Log out|Upload|Download|Send|Print|Copy|Share|Untitled|New|Warning';
    const englisch = suchen(tsx, new RegExp(`>\\s*(${WOERTER})\\s*<|(?:title|placeholder|aria-label)="(${WOERTER})[ .…]*"|['"\`](${WOERTER})(\\.\\.\\.|…)?['"\`]\\s*[,)}]`));
    melden('D Fachregeln & Sauberkeit', 'deutsch', 'UI-Texte auf Deutsch', englisch.length ? 'warnung' : 'ok', englisch, 'CLAUDE.md: UI-Texte auf Deutsch');
  }

  // =========================== E. Änderungen seit Basis ===========================
  {
    let basis = OPT.seit;
    let quelle = '--seit';
    if (!basis) {
      const marke = [...HANDOFF.matchAll(/<!--\s*pruefung:\s*bis=([0-9a-f]{7,40})\s*-->/g)].at(-1);
      if (marke) { basis = marke[1]; quelle = 'Prüfmarke in HANDOFF.md'; }
    }
    if (!basis) {
      melden('E Änderungen', 'basis', 'Vergleichsbasis', 'uebersprungen', [], 'keine Prüfmarke in HANDOFF.md – mit --seit <commit> aufrufen (Commit vor Beginn der Arbeit)');
    } else if (sh(`git cat-file -e ${basis}^{commit} && echo ja`) === null) {
      melden('E Änderungen', 'basis', `Vergleichsbasis ${basis} (${quelle})`, 'fehler', ['Commit nicht im lokalen Verlauf'], '`git fetch --depth=300 origin <branch>` und erneut prüfen');
    } else {
      extra.basis = basis;
      extra.basisQuelle = quelle;
      const liste = sh(`git diff --name-only ${basis} HEAD`) ?? '';
      const geaendert = liste.split('\n').filter(Boolean);
      extra.geaendert = geaendert;
      const anzahl = sh(`git rev-list --count ${basis}..HEAD`);
      melden('E Änderungen', 'umfang', `Seit ${basis.slice(0, 7)} (${quelle}): ${anzahl} Commits, ${geaendert.length} Dateien`, 'ok');

      const logik = geaendert.filter((d) => /^src\/shared\/.*\.ts$/.test(d) && !d.endsWith('.test.ts') && !/\/(index|typen|ids|api)\.ts$/.test(d) && gibt(d));
      const ohne = logik.filter((d) => !geaendert.some((t) => /\.test\.ts$/.test(t) && dirname(t) === dirname(d)));
      melden('E Änderungen', 'logik-tests', `Geänderte Logik mit Test-Änderung (${logik.length - ohne.length}/${logik.length})`, ohne.length ? 'warnung' : 'ok',
        ohne.map((d) => `${d} geändert, kein Test im selben Ordner geändert`), 'Neue/geänderte Logik braucht neue/angepasste Tests');

      const ui = geaendert.filter((d) => /^src\/renderer\/.*\.(tsx|css)$/.test(d));
      const bilder = geaendert.filter((d) => /\.(png|jpg)$/.test(d) && gibt(d));
      extra.bilder = bilder;
      melden('E Änderungen', 'screenshots', `Oberfläche geändert (${ui.length}) → Bilder aktualisiert (${bilder.length})`, ui.length && !bilder.length ? 'warnung' : 'ok',
        ui.length && !bilder.length ? ['Oberfläche geändert, aber keine Bilder neu erzeugt (`npm run screenshots`)'] : [],
        'Jede geänderte Oberfläche wird angesehen, nicht nur gebaut');

      if (geaendert.some((d) => d.startsWith('src/')) && !geaendert.includes('HANDOFF.md')) {
        melden('E Änderungen', 'handoff-aktuell', 'HANDOFF.md mitgeändert', 'warnung', ['Code geändert, HANDOFF.md nicht']);
      } else melden('E Änderungen', 'handoff-aktuell', 'HANDOFF.md mitgeändert', 'ok');

      if (geaendert.includes('package.json')) {
        const alt = sh(`git show ${basis}:package.json`);
        if (alt) {
          const a = JSON.parse(alt);
          const neu = (k) => Object.keys(PAKET[k] ?? {}).filter((n) => !(n in (a[k] ?? {})));
          const neue = [...neu('dependencies'), ...neu('devDependencies')];
          melden('E Änderungen', 'abhaengigkeiten', 'Keine neuen Abhängigkeiten ohne Begründung', neue.length ? 'warnung' : 'ok', neue.map((n) => `neu: ${n}`),
            'CLAUDE.md: Abhängigkeiten nur mit echtem Mehrwert – Grund im HANDOFF nennen');
          if (a.version !== PAKET.version) melden('E Änderungen', 'version', `Version ${a.version} → ${PAKET.version}`, 'ok');
        }
      }
      const workflow = geaendert.filter((d) => d.startsWith('.github/'));
      if (workflow.length) melden('E Änderungen', 'workflow', 'Auslieferung geändert – Lauf auf GitHub geprüft?', 'warnung', workflow, 'Workflow-Änderungen erst nach grünem Lauf als fertig melden');
      const geloeschteTests = (sh(`git diff --name-only --diff-filter=D ${basis} HEAD`) ?? '').split('\n').filter((d) => /\.test\.tsx?$/.test(d));
      if (geloeschteTests.length) melden('E Änderungen', 'tests-geloescht', 'Keine Tests gelöscht', 'warnung', geloeschteTests, 'Gelöschte Tests begründen');
    }
  }

  // =========================== F. Auftrag → Matrix-Gerüst ===========================
  {
    let auftrag = null;
    if (OPT.auftrag) auftrag = [...abschnitte].reverse().find((a) => a.titel.toLowerCase().includes(OPT.auftrag.toLowerCase()));
    else auftrag = [...abschnitte].reverse().find((a) => /^Auftrag/i.test(a.titel));
    const punkte = [];
    const zerlegen = (text, quelle) => {
      let haupt = '';
      for (const z of text.split('\n')) {
        const n = z.match(/^(\d+)\.\s+(.*)/);
        const u = z.match(/^\s{2,}[-*]\s+(.*)/) ?? z.match(/^\s{2,}\d+\.\s+(.*)/);
        if (n) { haupt = n[1]; punkte.push({ nr: haupt, text: n[2], quelle }); }
        else if (u && haupt) punkte.push({ nr: `${haupt}.${punkte.filter((p) => p.nr.startsWith(`${haupt}.`)).length + 1}`, text: u[1], quelle });
      }
    };
    // Unterabschnitte wie „### Vorläufige Entscheidungen“ gehören nicht zum Auftrag
    if (auftrag) zerlegen(abschnittText(auftrag).split(/\n###\s+(?:Vorläufige Entscheidung|Prüfung|Fortschritt|Freigabe)/i)[0], auftrag.titel);
    if (letztesProto) {
      const t = abschnittText(letztesProto);
      const weiter = t.match(/\*\*(?:Weiter|Als Nächstes|Offen)[^*]*\*\*[^\n]*\n([\s\S]*?)(?=\n- \*\*|\n\*\*Prompt|$)/i);
      if (weiter) zerlegen(weiter[1].replace(/^\s{2}/gm, ''), `${letztesProto.titel} – offen/weiter`);
    }
    if (OPT.auftrag && !auftrag) melden('F Auftrag', 'auftrag', `Auftrag „${OPT.auftrag}“`, 'fehler', ['Überschrift in HANDOFF.md nicht gefunden']);
    else if (!punkte.length) melden('F Auftrag', 'auftrag', 'Auftragspunkte gefunden', 'uebersprungen', [], 'kein nummerierter Auftrag in HANDOFF.md – Auftrag aus dem Chat in die Matrix übernehmen');
    else {
      extra.matrix = punkte;
      melden('F Auftrag', 'auftrag', `Matrix-Gerüst: ${punkte.length} Punkte → out/pruefung/matrix.md`, 'ok', [], 'Status und Beleg je Punkt füllt die Skill /pruefen');
    }
  }

  // =========================== Bericht ===========================
  const zaehl = (s) => ergebnisse.filter((e) => e.status === s).length;
  const summe = Object.fromEntries(STATUS.map((s) => [s, zaehl(s)]));
  return {
    zeit: new Date().toISOString(),
    branch: zweig,
    commit: kopf?.slice(0, 7) ?? null,
    commitVoll: kopf,
    version: PAKET.version ?? null,
    tests: testAnzahl,
    basis: extra.basis,
    basisQuelle: extra.basisQuelle,
    geaendert: extra.geaendert,
    bilder: extra.bilder,
    matrix: extra.matrix,
    summe,
    pruefungen: ergebnisse,
  };
}

// =====================================================================================
const ZEICHEN = { ok: '✅', warnung: '⚠️', fehler: '❌', uebersprungen: '⏭️' };

export function alsMarkdown(b) {
  let md = `# Prüfbericht\n\n${b.zeit} · Branch \`${b.branch}\` @ \`${b.commit}\` · Version ${b.version ?? '?'}\n\n`;
  md += `**Ergebnis: ${b.summe.fehler} Fehler · ${b.summe.warnung} Warnungen · ${b.summe.ok} ok · ${b.summe.uebersprungen} übersprungen**\n`;
  let gruppe = '';
  for (const e of b.pruefungen) {
    if (e.gruppe !== gruppe) { gruppe = e.gruppe; md += `\n## ${gruppe}\n\n`; }
    md += `- ${ZEICHEN[e.status]} **${e.titel}**${e.hinweis && e.status !== 'ok' ? ` – ${e.hinweis}` : ''}\n`;
    for (const d of e.details.slice(0, 40)) md += `  - \`${String(d).replace(/`/g, "'")}\`\n`;
    if (e.details.length > 40) md += `  - … und ${e.details.length - 40} weitere\n`;
  }
  if (b.bilder?.length) md += `\n## Neue/geänderte Bilder (ansehen!)\n\n${b.bilder.map((x) => `- ${x}`).join('\n')}\n`;
  return md;
}

export function matrixMarkdown(b) {
  if (!b.matrix?.length) return null;
  const quellen = [...new Set(b.matrix.map((p) => p.quelle))];
  let md = `# Abdeckungsmatrix – ${b.branch} @ ${b.commit}\n\nStatus: ✅ erledigt · 🟡 teilweise · ❌ offen · ⏸ bewusst verschoben (mit HANDOFF-Verweis). Ohne Beleg kein ✅.\n`;
  md += 'Punkte aus dem Chat (Nachrichten des Nutzers) als Quelle „Chat“ ergänzen – sie fehlen hier, weil das Skript nur HANDOFF.md kennt.\n\n';
  md += quellen.map((q, i) => `- **Q${i + 1}:** HANDOFF.md „${q}“`).join('\n') + '\n\n';
  md += '| # | Q | Anforderung | Status | Beleg (Datei:Zeile, Test, Bild) | Lücke / Rest |\n|---|---|---|---|---|---|\n';
  for (const p of b.matrix) md += `| ${p.nr} | Q${quellen.indexOf(p.quelle) + 1} | ${p.text.replace(/\|/g, '\\|')} |  |  |  |\n`;
  return md;
}

function hauptprogramm() {
  let opt;
  try {
    opt = optionenLesen(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`${e.message}\n`);
    process.exit(2);
  }
  const b = pruefen(opt);
  const wurzel = opt.wurzel ?? join(dirname(fileURLToPath(import.meta.url)), '..');
  const ziel = join(wurzel, 'out/pruefung');
  mkdirSync(ziel, { recursive: true });
  const md = alsMarkdown(b);
  writeFileSync(join(ziel, 'bericht.md'), md);
  writeFileSync(join(ziel, 'bericht.json'), JSON.stringify(b, null, 2));
  const matrix = matrixMarkdown(b);
  if (matrix) writeFileSync(join(ziel, 'matrix.md'), matrix);
  if (opt.json) process.stdout.write(`${JSON.stringify(b, null, 2)}\n`);
  else process.stdout.write(`${md}\nBericht: ${relative(process.cwd(), join(ziel, 'bericht.md')) || 'out/pruefung/bericht.md'}${matrix ? ' · Matrix: out/pruefung/matrix.md' : ''}\n`);
  process.exit(b.summe.fehler || (opt.streng && b.summe.warnung) ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) hauptprogramm();
