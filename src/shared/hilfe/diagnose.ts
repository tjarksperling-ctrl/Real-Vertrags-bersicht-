/**
 * „Diagnose kopieren“ (M6, Einstellungen → Hilfe): kurzer Text für den Support – Version, System, Anmeldestatus,
 * Speicherort, letzte Fehler. Keine Kundendaten: Fehlermeldungen werden um E-Mail-Adressen, Kundennamen und
 * Dateinamen bereinigt, die E-Mail der angemeldeten Person wird gekürzt.
 */

export interface DiagnoseFehler {
  /** ISO-Zeit. */
  zeit: string;
  bereich: string;
  text: string;
}

export interface DiagnoseDaten {
  version: string;
  plattform: string;
  systemVersion?: string;
  zeit: string;
  microsoft: { eingerichtet: boolean; fest: boolean; angemeldet: boolean; mail?: string; copilot?: boolean | null };
  ablage: { art: string; gemeinsam: boolean; online: boolean; wartend: number; ordner?: string | null; fehler?: string | null };
  update?: string;
  fehler: DiagnoseFehler[];
}

/** „t.sperling@agentur-muster.de“ → „t…@agentur-muster.de“ */
export function mailKuerzen(mail: string): string {
  const [n, d] = mail.split('@');
  if (!n || !d) return '…';
  return `${n.charAt(0)}…@${d}`;
}

/** Bereinigt eine Fehlermeldung: E-Mail-Adressen, Kundennamen, Pfade unterhalb des Ordners, Beträge. */
export function fehlerBereinigen(text: string, kundennamen: string[] = []): string {
  let t = text.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, (m) => mailKuerzen(m));
  // ganzer Name und einzelne Namensteile (Fehlertexte nennen oft nur den Nachnamen)
  const teile = kundennamen.flatMap((n) => [n.trim(), ...n.split(/[\s,]+/).filter((w) => w.length > 3)]);
  for (const n of [...new Set(teile)].filter((x) => x.length > 2).sort((a, b) => b.length - a.length)) {
    t = t.split(n).join('[Kunde]');
  }
  return t
    .replace(/[^\s"'„“]+\.(pdf|vtue|jpe?g|png|tiff?|heic|docx)\b/gi, '[Datei].$1')
    .replace(/\d{1,3}(?:\.\d{3})*,\d{2}\s?€/g, '[Betrag]')
    .replace(/\d[\d.]*\s?(?:€|EUR\b|Euro\b)/gi, '[Betrag]')
    .slice(0, 300);
}

/** Pfad ohne Benutzernamen: „C:\Users\tsperling\Agentur\…“ → „~\Agentur\…“ */
export function pfadKuerzen(p: string): string {
  return p.replace(/^[A-Za-z]:\\Users\\[^\\]+/i, '~').replace(/^\/(Users|home)\/[^/]+/, '~');
}

export function diagnoseText(d: DiagnoseDaten, kundennamen: string[] = []): string {
  const ja = (b: boolean) => (b ? 'ja' : 'nein');
  const ms = d.microsoft;
  const z = [
    'Vertragsübersicht – Diagnose',
    `Zeit: ${d.zeit}`,
    `Version: ${d.version} · ${d.plattform}${d.systemVersion ? ` ${d.systemVersion}` : ''}`,
    `Microsoft-Zugang: ${ms.eingerichtet ? (ms.fest ? 'eingebaut' : 'eingetragen') : 'fehlt'} · angemeldet: ${ja(ms.angemeldet)}${ms.mail ? ` (${mailKuerzen(ms.mail)})` : ''}` +
      (ms.copilot === undefined || ms.copilot === null ? ' · Copilot: unbekannt' : ` · Copilot-Lizenz: ${ja(ms.copilot)}`),
    `Speicherort: ${d.ablage.art}${d.ablage.ordner ? ` (${pfadKuerzen(d.ablage.ordner)})` : ''} · gemeinsam: ${ja(d.ablage.gemeinsam)} · online: ${ja(d.ablage.online)} · wartend: ${d.ablage.wartend}` +
      (d.ablage.fehler ? ` · Fehler: ${fehlerBereinigen(d.ablage.fehler, kundennamen)}` : ''),
  ];
  if (d.update) z.push(`Update: ${d.update}`);
  z.push(d.fehler.length ? 'Letzte Fehler:' : 'Letzte Fehler: keine');
  for (const f of d.fehler.slice(-10)) z.push(`- ${f.zeit.slice(0, 16).replace('T', ' ')} [${f.bereich}] ${fehlerBereinigen(f.text, kundennamen)}`);
  return z.join('\n');
}

/** Ringpuffer für Fehler im Hauptprozess (höchstens 20). */
export function fehlerAnhaengen(l: DiagnoseFehler[], f: DiagnoseFehler, max = 20): DiagnoseFehler[] {
  const letzt = l[l.length - 1];
  if (letzt && letzt.bereich === f.bereich && letzt.text === f.text) return l;
  return [...l, f].slice(-max);
}
