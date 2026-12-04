/**
 * Startet die gebaute App (npm run build) mit Vorführdaten per Playwright und legt Screenshots
 * zum Vergleich mit den Mockups nach mockups/bilder/app-m<n>-*.png.
 * Aufruf: node werkzeug/screenshots.mjs [m2|m3|m4|m5|alle]
 * Playwright wird nicht als Abhängigkeit installiert: es wird die vorhandene, globale Installation genutzt
 * (Pfad über PLAYWRIGHT_PFAD oder NODE_PATH).
 */
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const pw = require(process.env.PLAYWRIGHT_PFAD || 'playwright');
const electronPfad = require('electron');
const wurzel = resolve(import.meta.dirname, '..');
const bilder = join(wurzel, 'mockups/bilder');
mkdirSync(bilder, { recursive: true });
const was = process.argv[2] ?? 'alle';

async function starten(extraEnv = {}) {
  const daten = mkdtempSync(join(tmpdir(), 'vtue-'));
  const app = await pw._electron.launch({
    executablePath: electronPfad,
    args: ['--no-sandbox', wurzel],
    env: { ...process.env, VTUE_DATEN: daten, VTUE_DEMO: '1', VTUE_BENUTZER: 'Tjark S.', ...extraEnv },
  });
  const win = await app.firstWindow();
  await win.setViewportSize({ width: 1440, height: 900 });
  await win.waitForSelector('.sidebar');
  await win.evaluate(() => document.fonts.ready);
  return { app, win, daten };
}

/** Untergruppen-Karte nach Name (der Name steht in einem Eingabefeld). */
async function ug(win, bereich, name) {
  const i = await win.evaluate(
    ([b, n]) => [...document.querySelectorAll(`.bereich.${b} .ug.v1`)].findIndex((e) => e.querySelector('input.ug-name')?.value === n),
    [bereich, name],
  );
  return win.locator(`.bereich.${bereich} .ug.v1`).nth(i);
}

/** Ziehen mit der Maus in kleinen Schritten (dnd-kit braucht echte Bewegungen). */
async function ziehen(win, von, nach) {
  const a = await von.boundingBox();
  const b = await nach.boundingBox();
  await win.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await win.mouse.down();
  for (let i = 1; i <= 12; i++) await win.mouse.move(a.x + a.width / 2 + ((b.x + 40 - a.x) * i) / 12, a.y + a.height / 2 + ((b.y + 8 - a.y) * i) / 12);
  await pause(150);
  await win.mouse.up();
  await pause(200);
}

/** Seitenleiste → Kundenakte → „Jahresgespräch 2026“ (seit M5a öffnet der Kunde zuerst die Kundenakte). */
async function bergerOeffnen(win) {
  await win.click('.nav li:has-text("Familie Berger")');
  await win.click('.urow:has-text("Jahresgespräch 2026")');
  await win.waitForSelector('.bereich.v1.vers');
}

const bild = (win, name) => win.screenshot({ path: join(bilder, `app-${name}.png`) });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function m2() {
  const { app, win, daten } = await starten();
  try {
    await bild(win, 'm2-start');
    await bergerOeffnen(win);
    await pause(300);
    await bild(win, 'm2-aktuell');

    // Bild 12: Vertrag in Kfz anlegen, neue Untergruppe, Löschen mit Hinweis
    const kfz = await ug(win, 'vers', 'Kfz');
    const glas = await ug(win, 'vers', 'Wohnen');
    await glas.locator('.add-v').click();
    await win.keyboard.type('Glasversicherung');
    await win.keyboard.press('Enter');
    await win.keyboard.press('Escape');
    await glas.locator('tr').last().locator('.v2-del.x').click();
    await kfz.locator('.add-v').click();
    await win.keyboard.type('Mot');
    await win.locator('.bereich.vers .add-ug').click();
    await win.keyboard.type('Gesundheit');
    await win.locator('.v2-symrow button[title="activity"]').click();
    await pause(200);
    await bild(win, 'm2-bearbeiten');
    await win.keyboard.press('Escape');

    // Drag & Drop: Untergruppe „Kfz“ am Griff über „Wohnen“ ziehen, danach Vertrag „VW Golf“ nach „Haftpflicht & Recht“
    await ziehen(win, (await ug(win, 'vers', 'Kfz')).locator('.ug-kopf .grip'), (await ug(win, 'vers', 'Wohnen')).locator('.ug-kopf'));
    const reihenfolge = await win.evaluate(() => [...document.querySelectorAll('.bereich.vers input.ug-name')].map((e) => e.value));
    console.log('  Reihenfolge nach Ziehen:', reihenfolge.join(', '));
    const golf = (await ug(win, 'vers', 'Kfz')).locator('tr').first().locator('td.grip');
    await ziehen(win, golf, (await ug(win, 'vers', 'Haftpflicht & Recht')).locator('tr').nth(1));
    const hp = await win.evaluate(() => [...document.querySelectorAll('.bereich.vers .ug.v1')][0].querySelectorAll('tr').length);
    console.log('  Verträge in Haftpflicht & Recht nach Ziehen:', hp);
    await win.keyboard.press('Control+z');
    await win.keyboard.press('Control+z');

    // Bild 12 v4 AV: Art der Leistung öffnen
    await win.click('.bl-item.av .bl-name');
    await win.locator('.bereich.av td.v2-lz .v2-art').first().click();
    await pause(150);
    await bild(win, 'm2-av');
    await win.keyboard.press('Escape');
    await win.click('.bl-gesamt');

    // Bild 13: Darlehen abwählen
    await win.click('.bl-item.darl .chk');
    await win.evaluate(() => document.querySelector('.bereich-aus')?.scrollIntoView({ block: 'center' }));
    await pause(200);
    await bild(win, 'm2-abgewaehlt');
    await win.keyboard.press('Control+z');
    await pause(100);

    // Bild 11: Neuer Kunde mit Vorlage „Junge Familie“, danach Vorschläge beim Tippen
    await win.click('.sidebar .btn.primary');
    await win.fill('#nk-name', 'Familie Hoffmann');
    await win.click('.nk-v:has-text("Junge Familie")');
    await pause(150);
    await bild(win, 'm2-neuer-kunde');
    await win.click('.sheet footer .btn.primary');
    await win.waitForSelector('.nk-band');
    const wohnen = await ug(win, 'vers', 'Wohnen');
    await wohnen.locator('.add-v').click();
    await win.keyboard.type('Haus');
    await pause(200);
    await bild(win, 'm2-vorschlaege');
    await win.keyboard.press('Escape');
    await win.keyboard.press('Escape');

    // Einstellungen → Vorlagen und Allgemein
    await win.click('.einst-knopf');
    await win.click('.kk-nav-i:has-text("Vorlagen")');
    await win.click('.vl-k:has-text("Junge Familie")');
    await pause(150);
    await bild(win, 'm2-vorlagen');
    await win.click('.kk-nav-i:has-text("Allgemein")');
    await win.click('.darstellung button:has-text("Dunkel")');
    await pause(300);
    await bild(win, 'm2-allgemein-dunkel');
    await win.click('.sheet footer .btn.primary');
    await bergerOeffnen(win);
    await pause(300);
    await bild(win, 'm2-aktuell-dunkel');
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
  }
}

/** Wert eines Betragsfelds in einer Fassung: Vertragszeile über den Vertragsnamen. */
async function betrag(win, fassung, name) {
  return win.evaluate(
    ([f, n]) => {
      const box = document.querySelector(`[data-fassung="${f}"]`) ?? document;
      const tr = [...box.querySelectorAll('tr[data-vertrag]')].find((r) => r.querySelector('td.vname input')?.value === n);
      return tr?.querySelector('input.betrag')?.value;
    },
    [fassung, name],
  );
}

async function m3() {
  const { app, win, daten } = await starten();
  try {
    await bergerOeffnen(win);
    await win.click('.seg button:has-text("Neu")');
    await pause(300);
    await bild(win, 'm3-neu');
    await win.evaluate(() => document.querySelector('.vorteile')?.scrollIntoView({ block: 'end' }));
    await pause(200);
    await bild(win, 'm3-neu-vorteile');
    await win.mouse.move(700, 600);
    await win.keyboard.press('Control+3');
    await pause(400);
    await bild(win, 'm3-nebeneinander');

    // Bild 14 (a): Sync an – Hausrat in Aktuell ändern, Erklärkarte am Schalter
    await win.keyboard.press('Control+1');
    await pause(200);
    const hausrat = win.locator('tr[data-vertrag]').filter({ has: win.locator('td.vname input[value="Hausrat"]') }).locator('input.betrag');
    await hausrat.click();
    await win.keyboard.press('Control+a');
    await win.keyboard.type('158,40');
    await win.keyboard.press('Tab');
    await win.hover('.sync-wrap .switch');
    await pause(700);
    await bild(win, 'm3-sync-an');
    await win.mouse.move(700, 600);
    await win.keyboard.press('Control+2');
    await pause(200);
    console.log('  Neu Hausrat nach Änderung bei Sync an:', await betrag(win, 'neu', 'Hausrat'));

    // Bild 14 (b): Sync aus – Änderung bleibt in Aktuell
    await win.click('.sync-wrap .switch');
    await win.keyboard.press('Control+1');
    await pause(200);
    await hausrat.click();
    await win.keyboard.press('Control+a');
    await win.keyboard.type('170,00');
    await win.keyboard.press('Tab');
    await win.keyboard.press('Control+2');
    await pause(300);
    console.log('  Neu Hausrat nach Änderung bei Sync aus:', await betrag(win, 'neu', 'Hausrat'));
    await bild(win, 'm3-sync-aus');
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
  }
}

/** M4: PDF-Dialog (Bild 5 v2) und erzeugtes PDF (Bild 7 v1); Seiten werden mit pdftoppm zu PNG. */
async function m4() {
  const ausgabe = mkdtempSync(join(tmpdir(), 'vtue-pdf-'));
  const ziel = join(ausgabe, 'beide.pdf');
  const { app, win, daten } = await starten({ VTUE_PDF_ZIEL: ziel });
  try {
    await bergerOeffnen(win);
    await win.keyboard.press('Control+p');
    await win.waitForSelector('.sheet.ex2');
    await pause(200);
    await bild(win, 'm4-pdf-dialog');
    await win.click('.sheet.ex2 footer .btn.primary');
    await win.waitForSelector('.ub-toast:has-text("PDF gespeichert")', { timeout: 30000 });
    console.log('  ' + (await win.textContent('.ub-toast span')));
    execFileSync('pdftoppm', ['-png', '-r', '110', ziel, join(bilder, 'app-m4-pdf-s')]);
    // Variante: Nur Neu, Ersparnis aus, Titel im Kopf, mit Passwort
    await win.keyboard.press('Control+p');
    await win.waitForSelector('.sheet.ex2');
    await win.click('.choice:has-text("Nur Neu")');
    await win.click('.optrow:has-text("Ersparnis anzeigen") .switch');
    await win.click('.cbl');
    await win.click('.optrow:has-text("Mit Passwort") .switch');
    await win.fill('.pw-feld input', 'geheim123');
    await pause(150);
    await bild(win, 'm4-pdf-dialog-passwort');
    await win.click('.sheet.ex2 footer .btn.primary');
    await win.waitForSelector('.ub-toast:has-text("mit Passwort")', { timeout: 30000 });
    console.log('  ' + (await win.textContent('.ub-toast span')));
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
  }
  console.log('  PDF:', ziel);
  return ausgabe;
}

/** M5a: Startseite (Bild 1 v4), Aufgaben (Bild 9), Kundenakte (Bild 1b), Einstellungen (Bild 8/16), Desktop-Datei (Bild 10). */
async function m5() {
  const desktop = mkdtempSync(join(tmpdir(), 'vtue-desktop-'));
  const auskunft = join(desktop, 'auskunft.pdf');
  const { app, win, daten } = await starten({ VTUE_DESKTOP: desktop, VTUE_PDF_ZIEL: auskunft });
  let datei;
  try {
    await win.waitForSelector('.links');
    await pause(300);
    await win.hover('.trow:has-text("Unterlagen BU-Antrag")');
    await pause(150);
    await bild(win, 'm5-start');
    await win.click('.nav li:has-text("Aufgaben")');
    await pause(200);
    await bild(win, 'm5-aufgaben-alle');

    // Kundenakte
    await win.click('.nav li:has-text("Familie Berger")');
    await win.waitForSelector('.kpis');
    await pause(400);
    await win.click('.tadd .tin-feld');
    await win.keyboard.type('Termin zur Unterschrift vereinbaren');
    await win.hover('.urow:has-text("Anschlussfinanzierung")');
    await pause(150);
    await bild(win, 'm5-kundenakte');

    // Aufgaben im Editor
    await win.click('.urow:has-text("Jahresgespräch 2026")');
    await win.waitForSelector('.bereich.v1.vers');
    await win.click('.toolbar .btn:has-text("Aufgaben")');
    await win.waitForSelector('.au-panel');
    await win.click('.au-neu');
    await win.keyboard.type('Termin zur Unterschrift vereinbaren');
    await pause(200);
    await bild(win, 'm5-aufgaben');
    await win.keyboard.press('Enter');
    await win.hover('.au-row:has-text("BU-Unterlagen")');
    await pause(150);
    await bild(win, 'm5-aufgaben-liste');
    await win.click('.au-x');

    // Auf Desktop speichern (Bild 10)
    await win.click('.toolbar .btn:has-text("Auf Desktop speichern")');
    await win.waitForSelector('.sheet.ds1');
    await win.fill('#ds-pw1', 'Mond-Hafen-Eule-47');
    await win.fill('#ds-pw2', 'Mond-Hafen-Eule-47');
    await pause(150);
    await bild(win, 'm5-desktop-speichern');
    await win.click('.sheet.ds1 footer .btn.primary');
    await win.waitForSelector('.ub-toast:has-text("Gespeichert")', { timeout: 20000 });
    console.log('  ' + (await win.textContent('.ub-toast span')));

    // Einstellungen: Schnellstart, Datenschutz, Allgemein (Team)
    await win.click('.einst-knopf');
    await win.waitForSelector('.sheet.es1');
    await win.click('.kk-nav-i:has-text("Schnellstart")');
    await win.click('.es-l:has-text("Maklerportal")');
    await pause(150);
    await bild(win, 'm5-einst-schnellstart');
    await win.click('.kk-nav-i:has-text("Datenschutz")');
    await pause(400);
    await bild(win, 'm5-einst-datenschutz');
    // Auskunft (Art. 15) als PDF
    await win.click('.optrow:has-text("Auskunft") .btn');
    await win.click('.kw-i:has-text("Familie Berger")');
    await win.waitForSelector('.ds-meldung:has-text("Auskunft gespeichert")', { timeout: 30000 });
    console.log('  ' + (await win.textContent('.ds-meldung')));
    execFileSync('pdftoppm', ['-png', '-r', '80', '-f', '1', '-l', '1', auskunft, join(bilder, 'app-m5-auskunft')]);
    // Kunde endgültig löschen (mit Rückfrage und Namen eintippen)
    await win.click('.optrow:has-text("endgültig löschen") .btn');
    await win.click('.kw-i:has-text("Katharina Vogt")');
    await win.waitForSelector('.rf-sheet');
    await win.fill('.rf-feld', 'Katharina Vogt');
    await bild(win, 'm5-kunde-loeschen');
    await win.click('.rf-sheet .btn.primary');
    await win.waitForSelector('.ds-meldung:has-text("gelöscht")');
    console.log('  Kunde gelöscht, noch in der Seitenleiste:', await win.locator('.sidebar li:has-text("Katharina Vogt")').count());
    await win.click('.kk-nav-i:has-text("Allgemein")');
    await win.evaluate(() => document.querySelector('.team-liste')?.scrollIntoView());
    await pause(150);
    await bild(win, 'm5-einst-allgemein');
    await win.keyboard.press('Escape');
    datei = execFileSync('ls', [desktop]).toString().trim().split('\n').find((d) => d.endsWith('.vtue'));
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
  }

  // Doppelklick auf die Datei: eigenes Fenster mit Passwortabfrage, dann nur ansehen (Bild 10)
  const pfad = join(desktop, datei);
  console.log('  Datei:', pfad);
  const daten2 = mkdtempSync(join(tmpdir(), 'vtue-'));
  const app2 = await pw._electron.launch({
    executablePath: electronPfad,
    args: ['--no-sandbox', wurzel, pfad],
    env: { ...process.env, VTUE_DATEN: daten2, VTUE_BENUTZER: 'Tjark S.' },
  });
  try {
    const w = await app2.firstWindow();
    await w.waitForSelector('.dk-pw');
    await w.evaluate(() => document.fonts.ready);
    await w.fill('#dk-pw', 'falsch');
    await w.keyboard.press('Enter');
    await w.waitForSelector('.dk-falsch');
    await w.fill('#dk-pw', 'Mond-Hafen-Eule');
    await pause(100);
    await w.screenshot({ path: join(bilder, 'app-m5-datei-passwort.png') });
    await w.fill('#dk-pw', 'Mond-Hafen-Eule-47');
    await w.keyboard.press('Enter');
    await w.waitForSelector('.ds-banner');
    await w.setViewportSize({ width: 1440, height: 900 });
    await pause(400);
    await w.screenshot({ path: join(bilder, 'app-m5-datei-geoeffnet.png') });
    // „Als neue Übersicht übernehmen“ öffnet das Hauptfenster und legt Kunde + Übersicht an
    await w.click('.btn:has-text("Als neue Übersicht übernehmen")');
    const haupt = await app2.waitForEvent('window', { timeout: 20000 });
    await haupt.waitForSelector('.toolbar.v1 h1', { timeout: 20000 });
    console.log('  Übernommen als:', await haupt.textContent('.toolbar.v1 h1'), '·', await haupt.textContent('.toolbar.v1 .kunde'));
  } finally {
    await app2.close();
    rmSync(daten2, { recursive: true, force: true });
    rmSync(desktop, { recursive: true, force: true });
  }
}

/** M5c: Update-Hinweis in der Seitenleiste und Einstellungen → Allgemein (Zustände per VTUE_UPDATE_DEMO). */
async function m5c() {
  for (const art of ['bereit', 'laedt', 'aktuell', 'fehler']) {
    const { app, win, daten } = await starten({ VTUE_UPDATE_DEMO: art });
    try {
      await win.waitForSelector('.links');
      await pause(300);
      if (art === 'bereit') {
        await win.waitForSelector('.update-hinweis');
        await bild(win, 'm5c-update-hinweis');
      }
      await win.click('.einst-knopf');
      await win.waitForSelector('.update-zeile');
      await win.evaluate(() => document.querySelector('.update-zeile')?.scrollIntoView({ block: 'center' }));
      await pause(250);
      await bild(win, `m5c-update-${art}`);
    } finally {
      await app.close();
      rmSync(daten, { recursive: true, force: true });
    }
  }
}

/** Feld eines Vertrags (Zeile über den Vertragsnamen gefunden). */
async function feld(win, vertrag, spalte) {
  const id = await win.evaluate((n) => [...document.querySelectorAll('tr[data-vertrag]')].find((t) => t.querySelector('td.vname input')?.value === n)?.dataset.vertrag, vertrag);
  return win.locator(`tr[data-vertrag="${id}"] td[data-feld="${spalte}"]`).locator('input,textarea').first();
}

/** M5b Teil 1: zwei Personen im selben gemeinsamen Ordner (Bild 15). */
async function m5b() {
  const team = mkdtempSync(join(tmpdir(), 'vtue-team-'));
  const a = await starten({ VTUE_ORDNER: team, VTUE_MEHRFACH: '1' });
  let b;
  try {
    await pause(1500); // Demo-Daten landen im gemeinsamen Ordner
    b = await starten({ VTUE_ORDNER: team, VTUE_MEHRFACH: '1', VTUE_BENUTZER: 'Sabine K.', VTUE_DEMO: '0' });
    await bergerOeffnen(a.win);
    await bergerOeffnen(b.win);
    // Sabine ergänzt die Bemerkung bei Rechtsschutz und steht danach im Beitrag von Wohngebäude
    const bem = await feld(b.win, 'Rechtsschutz', 'bemerkung');
    await bem.click();
    await b.win.keyboard.press('End');
    await b.win.keyboard.type(', Vermieter');
    await b.win.keyboard.press('Tab');
    const wg = await feld(b.win, 'Wohngebäude', 'beitrag');
    await wg.click();
    await pause(11000); // Abgleich (2 s) + Anwesenheit (bis 8 s)
    await a.win.evaluate(() => document.querySelector('tr.mb-row')?.scrollIntoView({ block: 'center' }));
    await pause(300);
    await bild(a.win, 'm5b-mehrbenutzer');
    await a.win.click('.mb-av-knopf');
    await pause(250);
    await bild(a.win, 'm5b-mehrbenutzer-karte');
    await a.win.keyboard.press('Escape');
    // Einstellungen → Speicherort
    await a.win.click('.einst-knopf');
    await a.win.click('.kk-nav-i:has-text("Speicherort")');
    await pause(600);
    await bild(a.win, 'm5b-einst-speicherort');
  } finally {
    await a.app.close();
    if (b) await b.app.close();
  }
  // offline (Bild 15 offline)
  const c = await starten({ VTUE_ORDNER: team, VTUE_MEHRFACH: '1', VTUE_OFFLINE: '1', VTUE_DEMO: '0' });
  try {
    await bergerOeffnen(c.win);
    const bem = await feld(c.win, 'Hausrat', 'bemerkung');
    await bem.click();
    await c.win.keyboard.type(' ');
    await c.win.keyboard.press('Tab');
    await pause(4000);
    await bild(c.win, 'm5b-offline');
  } finally {
    await c.app.close();
    rmSync(team, { recursive: true, force: true });
  }
}

/** M5b Teil 2: Outlook (Vorführmodus ohne Microsoft-Konto). */
async function m5bOutlook() {
  const { app, win, daten } = await starten({ VTUE_MS_DEMO: '1', VTUE_MS_DEMO_ANGEMELDET: '1' });
  try {
    await win.click('.einst-knopf');
    await win.click('.kk-nav-i:has-text("Outlook")');
    await win.waitForSelector('.es-konto-t b');
    await pause(300);
    await bild(win, 'm5b-einst-outlook');
    await win.click('footer .btn:has-text("Abbrechen")');
    await bergerOeffnen(win);
    await win.click('.btn.primary:has-text("PDF / E-Mail")');
    await win.waitForSelector('.sheet.ex1');
    await win.click('.ex-sec-row:has-text("Per E-Mail senden") .switch');
    await win.keyboard.type('Ber');
    await pause(400);
    await bild(win, 'm5b-pdf-mail-kontakte');
    await win.click('.mail-vorschlaege button >> nth=0');
    await pause(200);
    await bild(win, 'm5b-pdf-mail');
    await win.click('.btn.primary:has-text("Erstellen & senden")');
    await win.waitForSelector('.ub-toast, .hinweis, [role=status]');
    await pause(400);
    await bild(win, 'm5b-pdf-mail-gesendet');
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
  }
}

/** Outlook ohne eingerichteten Microsoft-Zugang (erste Einrichtung). */
async function m5bZugang() {
  const { app, win, daten } = await starten();
  try {
    await win.click('.einst-knopf');
    await win.click('.kk-nav-i:has-text("Outlook")');
    await win.waitForSelector('text=Microsoft-Zugang der Agentur einrichten');
    await pause(300);
    await bild(win, 'm5b-einst-outlook-zugang');
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
  }
}

/** M5b Teil 3: KI-Import über Copilot (Vorführmodus mit Antworten wie Bild 6). */
async function m5bKi() {
  const ordner = mkdtempSync(join(tmpdir(), 'vtue-ki-'));
  const dateien = ['Police_Wohngebaeude.pdf', 'Kfz_Beitragsrechnung_2026.pdf', 'Scan_BU_Nachtrag.jpg'].map((n, i) => {
    const p = join(ordner, n);
    writeFileSync(p, Buffer.alloc(40_000 + i * 90_000, 1));
    return p;
  });
  const { app, win, daten } = await starten({ VTUE_MS_DEMO: '1', VTUE_MS_DEMO_ANGEMELDET: '1', VTUE_KI_DATEIEN: dateien.join('|') });
  try {
    // Kunde ohne diese Verträge (bei Familie Berger gibt es sie schon → nicht vorausgewählt)
    await win.click('.nav li:has-text("Lea Nowak")');
    await win.click('.urow >> nth=0');
    await win.waitForSelector('.bereich.v1.vers');
    await win.click('.mehr-menu .btn.icon');
    await win.click('.ub-mi:has-text("Unterlagen per KI einlesen")');
    await win.waitForSelector('.sheet.ki1');
    await pause(300);
    await bild(win, 'm5b-ki-hinweis');
    await win.click('.ki-start .btn.primary:has-text("Verstanden")');
    await win.click('.ki-waehlen');
    await win.waitForSelector('.kd:nth-child(3) .ok', { timeout: 15000 });
    await pause(400);
    await bild(win, 'm5b-ki-import');
    await win.click('.sheet.ki1 footer .btn.primary');
    await pause(600);
    await bild(win, 'm5b-ki-uebernommen');
    // Einstellungen → KI-Konto
    await win.click('.einst-knopf');
    await win.click('.kk-nav-i:has-text("KI-Konto")');
    await win.click('.ki-test .btn, .btn:has-text("Verbindung testen")');
    await pause(400);
    await bild(win, 'm5b-einst-ki-konto');
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
    rmSync(ordner, { recursive: true, force: true });
  }
}

/** Benutzerordner mit OneDrive-/SharePoint-Ordnern wie auf einem Agentur-PC (für die Ordnersuche). */
function homeMitOneDrive(mitSharePoint = true) {
  const home = mkdtempSync(join(tmpdir(), 'vtue-home-'));
  mkdirSync(join(home, 'OneDrive - Agentur Muster'), { recursive: true });
  if (mitSharePoint) mkdirSync(join(home, 'Agentur Muster', 'Vertragsübersicht - Dokumente'), { recursive: true });
  return home;
}

/** M6: Einrichtung mit Copilot, Einführung, Hilfe mit Copilot. */
async function m6() {
  const home = homeMitOneDrive();
  const { app, win, daten } = await starten({ VTUE_MS_DEMO: '1', VTUE_EINRICHTUNG: '1', VTUE_HOME: home });
  try {
    await win.waitForSelector('.sheet.ew1');
    await pause(300);
    await bild(win, 'm6-einrichtung-willkommen');
    await win.click('.ew1 footer .btn.primary');
    await pause(200);
    await bild(win, 'm6-einrichtung-anmelden');
    await win.click('.ew-anm .btn.primary');
    await win.waitForSelector('.ew-wahl');
    await pause(300);
    await bild(win, 'm6-einrichtung-copilot');
    await win.click('.ew1 footer .btn.primary');
    await win.waitForSelector('.ew1.mit-cp .ew-felder');
    await win.click('.cp-chip >> nth=0');
    await win.waitForSelector('.ew-cp .cp-msg:not(.me):not(.cp-denkt) >> nth=1');
    await pause(300);
    await bild(win, 'm6-einrichtung-daten');
    await win.click('.ew1 footer .btn.primary');
    await win.waitForSelector('.ew-ordner.on');
    await pause(300);
    await bild(win, 'm6-einrichtung-ordner');
    await win.click('.ew1 footer .btn.primary');
    await win.waitForSelector('.ew-fertig');
    await pause(200);
    await bild(win, 'm6-einrichtung-fertig');
    await win.click('.ew1 footer .btn.primary:has-text("Einführung starten")');
    // Ordnerwechsel lädt die Oberfläche neu, danach läuft die Einführung
    await win.waitForSelector('.tour-blase', { timeout: 20000 });
    await pause(700);
    await bild(win, 'm6-einfuehrung-1');
    await win.click('.tour-blase .btn.primary');
    await win.click('.tour-blase .btn.primary');
    await win.waitForSelector('.tour-blase:has-text("„Aktuell“ und „Neu“")');
    await pause(800);
    await bild(win, 'm6-einfuehrung');
    await win.click('.tour-blase .btn:has-text("Pausieren")');
    await win.waitForSelector('.tour-chip');
    await pause(300);
    await bild(win, 'm6-einfuehrung-pausiert');
    await win.click('.nav li:has-text("Übersicht")').catch(() => {});
    await win.click('.einst-knopf');
    await win.click('.kk-nav-i:has-text("Hilfe")');
    await win.click('.hi-t:has-text("Per Outlook senden")');
    await win.fill('.hi-cp .cp-feld', 'Kann ich die Mail vor dem Senden noch ändern?');
    await win.click('.hi-cp .cp-send');
    await win.waitForSelector('.hi-cp .cp-msg:not(.me):not(.cp-denkt)');
    await pause(300);
    await bild(win, 'm6-hilfe');
    await win.fill('.hi-suche input', 'senden');
    await pause(300);
    await bild(win, 'm6-hilfe-suche');
    await win.click('.hi-t >> nth=0');
    await win.click('.hi-knoepfe .btn.primary');
    await win.waitForSelector('.tour-blase');
    await pause(800);
    await bild(win, 'm6-hilfe-zeigen');
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
    rmSync(home, { recursive: true, force: true });
  }
}

/** M6 ohne Copilot-Lizenz: Hinweis, Erklärungen mit Bild, Ordner fehlt, Hilfe „Mit Copilot verbinden“. */
async function m6Ohne() {
  const home = homeMitOneDrive(false);
  rmSync(join(home, 'OneDrive - Agentur Muster'), { recursive: true, force: true });
  const { app, win, daten } = await starten({ VTUE_MS_DEMO: '1', VTUE_MS_DEMO_COPILOT: '0', VTUE_EINRICHTUNG: '1', VTUE_HOME: home });
  try {
    await win.waitForSelector('.sheet.ew1');
    await win.click('.ew1 footer .btn.primary');
    await win.click('.ew-anm .btn.primary');
    await win.waitForSelector('.ew-bild.breit');
    await pause(300);
    await bild(win, 'm6-einrichtung-copilot-ohne');
    await win.click('.ew1 footer .btn.primary');
    await win.waitForSelector('.ew-erkl .ew-bild');
    await pause(300);
    await bild(win, 'm6-einrichtung-daten-ohne-ki');
    await win.click('.ew1 footer .btn.primary');
    await win.waitForSelector('.ew-warn');
    await pause(300);
    await bild(win, 'm6-einrichtung-ordner-fehlt');
    await win.click('.ew1 footer .btn.ghost:has-text("Später einrichten")');
    await win.click('.einst-knopf');
    await win.click('.kk-nav-i:has-text("Hilfe")');
    await win.waitForSelector('.hi-verb');
    await pause(300);
    await bild(win, 'm6-hilfe-ohne-copilot');
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
    rmSync(home, { recursive: true, force: true });
  }
}

/** M6: Notlösung, solange die Microsoft-IDs nicht eingebaut sind. */
async function m6Ids() {
  const { app, win, daten } = await starten({ VTUE_MS_DEMO: '1', VTUE_MS_DEMO_ZUGANG: '0', VTUE_EINRICHTUNG: '1' });
  try {
    await win.waitForSelector('.sheet.ew1');
    await win.click('.ew1 footer .btn.primary');
    await win.waitForSelector('.ew-not');
    await pause(300);
    await bild(win, 'm6-einrichtung-anmelden-ids');
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
  }
}

/** M6 Aufgabe 4: Kalender-Erinnerung, „Mit Unterlagen“ (Neuer Kunde, Kundenakte). `ohne` = ohne Copilot-Lizenz. */
async function m6Funktionen(ohne = false) {
  const ordner = mkdtempSync(join(tmpdir(), 'vtue-ki-'));
  const dateien = ['Police_Wohngebaeude.pdf', 'Kfz_Beitragsrechnung_2026.pdf'].map((n, i) => {
    const p = join(ordner, n);
    writeFileSync(p, Buffer.alloc(40_000 + i * 60_000, 1));
    return p;
  });
  const env = { VTUE_MS_DEMO: '1', VTUE_MS_DEMO_ANGEMELDET: '1', VTUE_KI_DATEIEN: dateien.join('|'), ...(ohne ? { VTUE_MS_DEMO_COPILOT: '0' } : {}) };
  const { app, win, daten } = await starten(env);
  const n = ohne ? '-ohne-lizenz' : '';
  try {
    if (!ohne) {
    // Aufgabe mit Erinnerung im Outlook-Kalender
    await bergerOeffnen(win);
    await win.click('.toolbar .btn:has-text("Aufgaben")');
    await win.waitForSelector('.au-panel');
    await win.click('.au-neu');
    await win.keyboard.type('Rückruf wegen Kfz-Angebot');
    await pause(200);
    await bild(win, 'm6-aufgabe-kalender');
    await win.click('.au-btns .btn.primary');
    await win.waitForSelector('.au-row:has-text("Rückruf") .au-v:has-text("Outlook")');
    await pause(1200);
    await bild(win, 'm6-aufgabe-kalender-liste');
    await win.click('.au-x');
    }
    // Neuer Kunde → „Mit Unterlagen (KI)“
    await win.click('.sidebar .btn.primary');
    await win.fill('#nk-name', 'Familie Hoffmann');
    await win.click('.kk-anb:has-text("Mit Unterlagen")');
    await win.waitForSelector('.nk-ki-hinweis');
    await pause(300);
    await bild(win, `m6-neuer-kunde-unterlagen${n}`);
    if (ohne) {
      await win.click('.sheet footer .btn:has-text("Abbrechen")');
      await win.click('.nav li:has-text("Familie Berger")');
      await win.click('.btn:has-text("Mit Unterlagen starten")');
      await win.waitForSelector('.ub-toast');
      await pause(300);
      await bild(win, 'm6-kundenakte-unterlagen-ohne-lizenz');
      return;
    }
    await win.click('.sheet footer .btn.primary');
    await win.waitForSelector('.sheet.ki1');
    await pause(400);
    await bild(win, 'm6-neuer-kunde-ki-offen');
    await win.click('.sheet.ki1 footer .btn:has-text("Abbrechen")');
    // Kundenakte → „Mit Unterlagen starten“
    await win.click('.nav li:has-text("Familie Berger")');
    await win.click('.btn:has-text("Mit Unterlagen starten")');
    await win.waitForSelector('.sheet.ki1');
    await win.click('.ki-start .btn.primary:has-text("Verstanden")').catch(() => {});
    await win.click('.ki-waehlen');
    await win.waitForSelector('.kd:nth-child(2) .ok', { timeout: 15000 });
    await pause(400);
    await bild(win, 'm6-kundenakte-unterlagen');
    await win.click('.sheet.ki1 footer .btn:has-text("Abbrechen")');
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
    rmSync(ordner, { recursive: true, force: true });
  }
}
const m6FunktionenOhne = () => m6Funktionen(true);

/** Bilder für Einstellungen → Hilfe (JPEG, in die App eingebunden: src/renderer/public/hilfe). */
async function hilfe() {
  const ziel = join(wurzel, 'src/renderer/public/hilfe');
  mkdirSync(ziel, { recursive: true });
  const { app, win, daten } = await starten({ VTUE_MS_DEMO: '1', VTUE_MS_DEMO_ANGEMELDET: '1' });
  const foto = (name) => win.screenshot({ path: join(ziel, name), type: 'jpeg', quality: 70 });
  /** Offenen Dialog schließen: Klick auf die Abdunklung (Escape wirkt nur mit Fokus im Dialog). */
  const zu = async () => {
    if (await win.$('.overlay')) await win.mouse.click(4, 4);
    await win.waitForSelector('.overlay', { state: 'detached' });
  };
  const einst = async (seite) => {
    await win.keyboard.press('Escape');
    await win.click('.einst-knopf');
    await win.click(`.kk-nav-i:has-text("${seite}")`);
    await pause(400);
  };
  try {
    // Themen mit „In der App zeigen“: Stelle hervorgehoben
    for (const [thema, datei] of [
      ['Kunde anlegen', 'kunde-anlegen.jpg'],
      ['Kundenakte', 'kundenakte.jpg'],
      ['Aktuell', 'aktuell-neu.jpg'],
      ['Bereiche', 'bereiche.jpg'],
      ['Untergruppen', 'untergruppen.jpg'],
      ['übernehmen', 'sync.jpg'],
      ['Vorteile', 'vorteile.jpg'],
      ['PDF', 'pdf.jpg'],
      ['Desktop', 'desktop.jpg'],
      ['Aufgaben', 'aufgaben.jpg'],
    ]) {
      await einst('Hilfe');
      await win.click(`.hi-t:has-text("${thema}") >> nth=0`);
      await win.click('.hi-knoepfe .btn.primary');
      await win.waitForSelector('.tour-blase');
      await pause(900);
      await foto(datei);
      await win.click('.tour-blase .btn.primary');
    }
    await einst('Speicherort');
    await foto('ordner.jpg');
    await einst('Outlook');
    await foto('anmeldung.jpg');
    await einst('KI-Konto');
    await foto('copilot.jpg');
    await einst('Allgemein');
    await win.click('.ex-sec:has-text("Version und Updates")').catch(() => {});
    await foto('updates.jpg');
    await zu();
    // PDF-Dialog mit E-Mail und KI-Import
    await bergerOeffnen(win);
    await win.click('[data-tour="pdf"]');
    await win.waitForSelector('.ex-sec-row:has-text("Per E-Mail senden")');
    await win.click('.ex-sec-row:has-text("Per E-Mail senden") .switch');
    await pause(400);
    await foto('outlook.jpg');
    await zu();
    await win.click('.mehr-menu .btn.icon');
    await win.click('.ub-mi:has-text("Unterlagen per KI einlesen")');
    await win.waitForSelector('.sheet.ki1');
    await pause(400);
    await foto('ki-import.jpg');
  } finally {
    await app.close();
    rmSync(daten, { recursive: true, force: true });
  }
}

const schritte = { m2, m3, m4, m5, m5c, m5b, m5bOutlook, m5bZugang, m5bKi, m6, m6Ohne, m6Ids, m6Funktionen: () => m6Funktionen(), m6FunktionenOhne, hilfe };
for (const [name, fn] of Object.entries(schritte)) {
  if (was === 'alle' || was === name) {
    console.log(`Screenshots ${name} …`);
    await fn();
  }
}
console.log('fertig:', bilder);
