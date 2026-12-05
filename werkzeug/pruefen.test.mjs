/**
 * Selbsttest des Prüfwerkzeugs: kleine Beispiel-Projekte mit absichtlich eingebauten Lücken.
 * Jede Prüfung muss ihre Lücke finden – und ein sauberes Projekt darf keinen Fehler melden.
 * Aufruf: node --test werkzeug/
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { pruefen, optionenLesen, matrixMarkdown } from './pruefen.mjs';

const STIL = '/* Kopf */\n.vt { color: red; }\n';
const GRUND = {
  'package.json': JSON.stringify({ name: 'x', version: '1.2.0' }),
  'CLAUDE.md': '# Regeln\n',
  'HANDOFF.md': [
    '# HANDOFF',
    '## Auftrag für heute',
    '1. **Knopf bauen** in der Leiste',
    '   - mit Hinweis ohne Lizenz',
    '2. Tests schreiben',
    '### Vorläufige Entscheidungen (Sitzung 1)',
    '1. Erste',
    '2. Zweite',
    '## Übergabeprotokoll Sitzung 1',
    '- Version 1.2.0, Logik in `src/shared/rechnen/summe.ts`.',
    '**Prompt für den nächsten Chat:**',
    '> weiter',
    '',
  ].join('\n'),
  'mockups/index.html': '<a href="start.html">Start</a>',
  'mockups/start.html': '<p>Start</p>',
  'mockups/style.css': STIL,
  'src/renderer/src/stil/mockup.css': '/* anderer Kopf */\n.vt { color: red; }\n',
  'src/renderer/src/stil/app.css': 'table.vt .bem { white-space: pre-wrap; }\n',
  'src/shared/api.ts': 'export interface Api {\n  laden(name: string): Promise<string>;\n}\n',
  'src/preload/index.ts': "import { ipcRenderer } from 'electron';\nimport type { Api } from '../shared/api';\nconst api: Api = {\n  laden: (n) => ipcRenderer.invoke('daten:laden', n),\n};\n",
  'src/main/index.ts': "import { ipcMain } from 'electron';\nimport { summe } from '../shared/rechnen/summe';\nipcMain.handle('daten:laden', () => summe([1]));\n",
  'src/renderer/src/main.tsx': "import { App } from './App';\nApp();\n",
  'src/renderer/src/App.tsx': 'export function App() { return window.api.laden(\'x\'); }\n',
  'src/shared/rechnen/summe.ts': 'export const summe = (l: number[]) => l.reduce((a, b) => a + b, 0);\n',
  'src/shared/rechnen/summe.test.ts': "import { summe } from './summe';\nit('summiert', () => expect(summe([1, 2])).toBe(3));\n",
  'src/shared/rechnen/invarianten.test.ts': '// Schutz-Test\n',
  'src/main/copilot.datenschutz.test.ts': '// Schutz-Test\n',
};

function projekt(aenderung = {}, nachCommit = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'pruefen-'));
  const schreiben = (dateien) => {
    for (const [p, t] of Object.entries(dateien)) {
      if (t === null) { rmSync(join(dir, p), { force: true }); continue; }
      mkdirSync(dirname(join(dir, p)), { recursive: true });
      writeFileSync(join(dir, p), t);
    }
  };
  schreiben({ ...GRUND, ...aenderung });
  const git = (c) => execSync(`git ${c}`, { cwd: dir, stdio: 'pipe', encoding: 'utf8' }).trim();
  git('init -q -b main');
  git('-c user.name=t -c user.email=t@t add -A');
  git('-c user.name=t -c user.email=t@t commit -q -m start');
  const start = git('rev-parse HEAD');
  if (Object.keys(nachCommit).length) {
    schreiben(nachCommit);
    git('-c user.name=t -c user.email=t@t add -A');
    git('-c user.name=t -c user.email=t@t commit -q -m weiter');
  }
  return { dir, start, git };
}

const lauf = (p, opt = {}) => pruefen({ wurzel: p.dir, ohneBefehle: true, ...opt });
const status = (b, id) => b.pruefungen.find((e) => e.id === id)?.status;
const details = (b, id) => (b.pruefungen.find((e) => e.id === id)?.details ?? []).join('\n');

test('sauberes Projekt: kein Fehler', () => {
  const b = lauf(projekt());
  const fehler = b.pruefungen.filter((e) => e.status === 'fehler');
  assert.deepEqual(fehler, []);
  assert.equal(status(b, 'ipc'), 'ok');
  assert.equal(status(b, 'api'), 'ok');
  assert.equal(status(b, 'erreichbar'), 'ok');
  assert.equal(status(b, 'stil-kopie'), 'ok');
  assert.equal(status(b, 'behauptungen'), 'ok');
  assert.equal(status(b, 'entscheidungen'), 'ok');
  assert.equal(status(b, 'handoff'), 'ok');
  assert.equal(status(b, 'schutz-tests'), 'ok');
});

test('IPC: invoke ohne Empfänger ist ein Fehler', () => {
  const b = lauf(projekt({ 'src/preload/index.ts': GRUND['src/preload/index.ts'].replace("};", "  extra: () => ipcRenderer.invoke('gibt:esnicht'),\n};") }));
  assert.equal(status(b, 'ipc'), 'fehler');
  assert.match(details(b, 'ipc'), /gibt:esnicht/);
});

test('Api gebaut, aber nie aufgerufen → Warnung', () => {
  const b = lauf(projekt({
    'src/shared/api.ts': 'export interface Api {\n  laden(name: string): Promise<string>;\n  vergessen(): Promise<void>;\n}\n',
    'src/preload/index.ts': GRUND['src/preload/index.ts'].replace('};', "  vergessen: () => ipcRenderer.invoke('daten:laden'),\n};"),
  }));
  assert.equal(status(b, 'api'), 'warnung');
  assert.match(details(b, 'api'), /vergessen/);
});

test('Datei nur von Tests benutzt → Warnung (nicht eingebunden)', () => {
  const b = lauf(projekt({
    'src/shared/rechnen/neu.ts': 'export const neu = 1;\n',
    'src/shared/rechnen/neu.test.ts': "import { neu } from './neu';\nit('x', () => expect(neu).toBe(1));\n",
  }));
  assert.equal(status(b, 'erreichbar'), 'warnung');
  assert.match(details(b, 'erreichbar'), /neu\.ts: nur von Tests/);
});

test('Einführung: Ziel ohne data-tour → Fehler', () => {
  const b = lauf(projekt({
    'src/shared/hilfe/einfuehrung.ts': "export const S = [{ id: 'a', ziel: 'knopf' }];\n",
    'src/shared/hilfe/einfuehrung.test.ts': "import { S } from './einfuehrung';\nit('x', () => expect(S).toBeTruthy());\n",
  }));
  assert.equal(status(b, 'tour'), 'fehler');
});

test('Stil-Kopie weicht ab → Fehler', () => {
  const b = lauf(projekt({ 'src/renderer/src/stil/mockup.css': '/* Kopf */\n.vt { color: blue; }\n' }));
  assert.equal(status(b, 'stil-kopie'), 'fehler');
});

test('Bemerkung abgeschnitten (CSS) → Fehler', () => {
  const b = lauf(projekt({ 'src/renderer/src/stil/app.css': 'table.vt td.bem { white-space: nowrap; text-overflow: ellipsis; }\n' }));
  assert.equal(status(b, 'bemerkung'), 'fehler');
});

test('.only in Tests → Fehler', () => {
  const b = lauf(projekt({ 'src/shared/rechnen/summe.test.ts': "import { summe } from './summe';\nit.only('x', () => expect(summe([])).toBe(0));\n" }));
  assert.equal(status(b, 'test-only'), 'fehler');
});

test('Zugangsdaten im Repo → Fehler', () => {
  const token = ['ghp', '_', 'a'.repeat(36)].join('');
  const b = lauf(projekt({ 'src/main/konfig.ts': `export const T = '${token}';\n` }));
  assert.equal(status(b, 'geheimnisse'), 'fehler');
  assert.ok(!details(b, 'geheimnisse').includes(token), 'Bericht darf das Geheimnis nicht vollständig wiedergeben');
});

test('Rechenlogik in der Oberfläche → Warnung; begründete Ausnahme → ok', () => {
  const zeile = 'export const monat = (beitrag: number) => Math.round(beitrag / 12);\n';
  const b1 = lauf(projekt({ 'src/renderer/src/rechnen.ts': zeile, 'src/renderer/src/main.tsx': "import { App } from './App';\nimport './rechnen';\nApp();\n" }));
  assert.equal(status(b1, 'rechenlogik'), 'warnung');
  const b2 = lauf(projekt({ 'src/renderer/src/rechnen.ts': `// pruefen: ok nur Anzeige der Vorschau\n${zeile}`, 'src/renderer/src/main.tsx': "import { App } from './App';\nimport './rechnen';\nApp();\n" }));
  assert.equal(status(b2, 'rechenlogik'), 'ok');
});

test('falsche Angaben im Protokoll → Fehler', () => {
  const b = lauf(projekt({ 'HANDOFF.md': GRUND['HANDOFF.md'].replace('Version 1.2.0', 'Version 1.3.0').replace('summe.ts', 'weg.ts') }));
  assert.equal(status(b, 'behauptungen'), 'fehler');
  assert.match(details(b, 'behauptungen'), /1\.3\.0/);
  assert.match(details(b, 'behauptungen'), /weg\.ts/);
});

test('Protokoll ohne Prompt / veraltet → Warnung', () => {
  const b = lauf(projekt({ 'HANDOFF.md': `${GRUND['HANDOFF.md'].replace('**Prompt für den nächsten Chat:**', '')}\n## Sitzung 2 – Fortschritt\n- neu\n` }));
  assert.equal(status(b, 'handoff'), 'warnung');
  assert.match(details(b, 'handoff'), /Prompt/);
  assert.match(details(b, 'handoff'), /veraltet/);
});

test('Lücke in den vorläufigen Entscheidungen → Warnung', () => {
  const b = lauf(projekt({ 'HANDOFF.md': GRUND['HANDOFF.md'].replace('2. Zweite', '3. Dritte') }));
  assert.equal(status(b, 'entscheidungen'), 'warnung');
});

test('Schutz-Test gelöscht → Fehler', () => {
  const b = lauf(projekt({ 'src/main/copilot.datenschutz.test.ts': null }));
  assert.equal(status(b, 'schutz-tests'), 'fehler');
});

test('nicht committet → Fehler; ausgeliehene Werkzeug-Dateien zählen nicht', () => {
  const p = projekt();
  writeFileSync(join(p.dir, 'src/shared/rechnen/summe.ts'), 'export const summe = () => 0;\n');
  assert.equal(status(lauf(p), 'sauber'), 'fehler');
  p.git('checkout -q -- src/shared/rechnen/summe.ts');
  mkdirSync(join(p.dir, 'werkzeug'), { recursive: true });
  writeFileSync(join(p.dir, 'werkzeug/pruefen.mjs'), '// ausgeliehen\n');
  assert.equal(status(lauf(p), 'sauber'), 'ok');
});

test('Prüfmarke in HANDOFF.md ist die Basis; Logik ohne Test-Änderung → Warnung', () => {
  const p = projekt({}, { 'src/shared/rechnen/summe.ts': 'export const summe = (l: number[]) => l.reduce((a, b) => a + b, 1);\n' });
  writeFileSync(join(p.dir, 'HANDOFF.md'), `${GRUND['HANDOFF.md']}\n### Prüfung 1\n<!-- pruefung: bis=${p.start} -->\n`);
  p.git('-c user.name=t -c user.email=t@t commit -qam marke');
  const b = lauf(p);
  assert.equal(b.basis, p.start);
  assert.equal(status(b, 'logik-tests'), 'warnung');
  assert.match(details(b, 'logik-tests'), /summe\.ts/);
});

test('--seit mit unbekanntem Commit → Fehler statt stillem Erfolg', () => {
  const b = lauf(projekt(), { seit: 'deadbeef' });
  assert.equal(status(b, 'basis'), 'fehler');
});

test('Auftrag wird in Einzelpunkte zerlegt (Matrix-Gerüst)', () => {
  const b = lauf(projekt());
  assert.deepEqual(b.matrix.map((p) => p.nr), ['1', '1.1', '2']);
  assert.match(matrixMarkdown(b), /\| 1\.1 \| Q1 \| mit Hinweis ohne Lizenz \|/);
  const b2 = lauf(projekt(), { auftrag: 'gibt es nicht' });
  assert.equal(status(b2, 'auftrag'), 'fehler');
});

test('Optionen: Unbekanntes und fehlende Werte werden abgelehnt', () => {
  assert.throws(() => optionenLesen(['--quatsch']));
  assert.throws(() => optionenLesen(['--seit']));
  assert.deepEqual(optionenLesen(['--schnell', '--seit', 'abc']).seit, 'abc');
});
