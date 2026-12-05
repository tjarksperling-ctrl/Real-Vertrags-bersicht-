/**
 * Einrichtungs-Assistent (M6 A): Schritte, Erklärungen, Auswertung der Microsoft-Angaben, Lizenzprüfung,
 * Ordnervorschläge. Reine Logik ohne Electron/React.
 */

export const EINRICHTUNG_SCHRITTE = ['willkommen', 'anmelden', 'copilot', 'daten', 'ordner', 'fertig'] as const;
export type EinrichtungSchritt = (typeof EINRICHTUNG_SCHRITTE)[number];

export const SCHRITT_NAME: Record<EinrichtungSchritt, string> = {
  willkommen: 'Willkommen',
  anmelden: 'Anmelden',
  copilot: 'Copilot',
  daten: 'Ihre Daten',
  ordner: 'Gemeinsamer Ordner',
  fertig: 'Fertig',
};

/** Erklärung je Schritt (ohne KI sichtbar, mit KI Einstieg des Copilot-Bereichs) und vorgeschlagene Fragen. */
export const SCHRITT_HILFE: Record<EinrichtungSchritt, { erklaerung: string; copilot: string; fragen: string[] }> = {
  willkommen: {
    erklaerung: 'Die Einrichtung dauert etwa 10 Minuten. Sie brauchen nur Ihr Microsoft-365-Konto der Agentur. Jeder Schritt lässt sich später unter Einstellungen ändern.',
    copilot: 'Willkommen! Ich begleite Sie durch die Einrichtung.',
    fragen: [],
  },
  anmelden: {
    erklaerung:
      'Nach dem Klick öffnet sich der Browser mit der Microsoft-Anmeldung. Geben Sie E-Mail und Passwort der Agentur ein. Erscheint „Berechtigungen angefordert“, klicken Sie auf „Akzeptieren“. Danach können Sie den Browser schließen – die App geht von selbst weiter.',
    copilot: 'Melden Sie sich im Browser mit Ihrem Konto der Agentur an.',
    fragen: ['Warum braucht die App mein Konto?', 'Was, wenn die Anmeldung nicht klappt?'],
  },
  copilot: {
    erklaerung:
      'Mit der Lizenz „Microsoft 365 Copilot“ kann Copilot Sie durch die Einrichtung begleiten, Fragen beantworten und Unterlagen einlesen. Ohne Lizenz funktioniert die App vollständig, jeder Schritt hat dann eine Erklärung mit Bild.',
    copilot: 'Ihr Konto hat eine Copilot-Lizenz. Ich kann Ihnen bei jedem Schritt helfen.',
    fragen: ['Was sieht Copilot von meinen Daten?'],
  },
  daten: {
    erklaerung:
      'Name und E-Mail kommen aus Ihrem Microsoft-Konto. Der Kurzname ist der Name, den Kolleginnen und Kollegen in der App sehen – bei „Zuständig“ in Aufgaben oder wenn Sie gerade dieselbe Übersicht geöffnet haben.',
    copilot: 'Hier prüfen Sie nur, ob Name und E-Mail stimmen. Der Kurzname ist das, was das Team in der App sieht.',
    fragen: ['Was sieht das Team?', 'Kann ich das später ändern?'],
  },
  ordner: {
    erklaerung:
      'Damit alle im Team dieselben Kunden sehen, speichert die App in einem SharePoint-Ordner der Agentur, den OneDrive auf diesen PC synchronisiert. Fehlt der Ordner: im Browser SharePoint öffnen, zum Ordner „Vertragsübersicht“ gehen, oben „Synchronisieren“ klicken und warten, bis er im Explorer links erscheint.',
    copilot: 'Wählen Sie den Ordner, in dem das Team schon arbeitet. Dann sehen Sie sofort dieselben Kunden.',
    fragen: ['Was passiert, wenn ich offline bin?', 'Ordner fehlt – was tun?'],
  },
  fertig: {
    erklaerung: 'Alles bereit. Die Einführung zeigt in 12 Schritten direkt in der App, wo alles ist. Hilfe finden Sie jederzeit unter Einstellungen → Hilfe.',
    copilot: 'Fertig! Möchten Sie die Einführung starten? Ich bin dabei.',
    fragen: [],
  },
};

export interface EinrichtungStand {
  /** Einmal abgeschlossen – danach nicht mehr automatisch zeigen. „Später einrichten“ zählt nicht (erscheint beim nächsten Start wieder). */
  fertig: boolean;
  /** „Mit Copilot-Hilfe einrichten“ gewählt. */
  mitCopilot: boolean;
}

/** „Mit Unterlagen“ (Kundenakte, Neuer Kunde) ohne Copilot-Lizenz: verständlicher Hinweis statt Fehler. */
export const KI_OHNE_LIZENZ =
  '„Mit Unterlagen“ liest PDFs und Scans mit Microsoft 365 Copilot ein. Ihr Microsoft-Konto hat dafür keine Lizenz „Microsoft 365 Copilot“. Sie können die Verträge wie gewohnt von Hand eintragen – oder Ihren Administrator um eine Lizenz bitten (mehr unter Einstellungen → Hilfe → Copilot verbinden).';

/** Darf „Mit Unterlagen“ starten? Nur bei sicher fehlender Lizenz nicht; unbekannt (nicht angemeldet) → der KI-Dialog meldet an. */
export function kiStartMoeglich(lizenz: boolean | null | undefined): boolean {
  return lizenz !== false;
}

export const EINRICHTUNG_NEU: EinrichtungStand = { fertig: false, mitCopilot: false };

/** Stand nach dem Assistenten: `null` = „Später einrichten“ → Stand unverändert (nie abgeschlossen ⇒ erscheint beim nächsten Start erneut). */
export function einrichtungNach(alt: EinrichtungStand | undefined, ergebnis: { mitCopilot: boolean } | null): EinrichtungStand {
  if (!ergebnis) return { ...(alt ?? EINRICHTUNG_NEU) };
  return { fertig: true, mitCopilot: ergebnis.mitCopilot };
}

/** Nächster Schritt: ohne Anmeldung entfällt „Copilot“. */
export function naechsterSchritt(s: EinrichtungSchritt, angemeldet: boolean): EinrichtungSchritt {
  const i = EINRICHTUNG_SCHRITTE.indexOf(s);
  const n = EINRICHTUNG_SCHRITTE[Math.min(i + 1, EINRICHTUNG_SCHRITTE.length - 1)]!;
  return n === 'copilot' && !angemeldet ? 'daten' : n;
}

export function vorigerSchritt(s: EinrichtungSchritt, angemeldet: boolean): EinrichtungSchritt {
  const i = EINRICHTUNG_SCHRITTE.indexOf(s);
  const v = EINRICHTUNG_SCHRITTE[Math.max(i - 1, 0)]!;
  return v === 'copilot' && !angemeldet ? 'anmelden' : v;
}

// ---------------------------------------------------------------- Microsoft-Angaben

/** „Tjark Sperling“ → „Tjark S.“, „Sperling, Tjark“ → „Tjark S.“ */
export function kurzname(name: string): string {
  let n = name.trim().replace(/\s+/g, ' ');
  if (n.includes(',')) {
    const [nach, vor] = n.split(',').map((x) => x.trim());
    n = `${vor ?? ''} ${nach ?? ''}`.trim();
  }
  const teile = n.split(' ').filter(Boolean);
  if (teile.length < 2) return teile[0] ?? '';
  return `${teile[0]} ${teile[teile.length - 1]!.charAt(0).toUpperCase()}.`;
}

export interface MsIch {
  displayName?: string | null;
  givenName?: string | null;
  surname?: string | null;
  mail?: string | null;
  userPrincipalName?: string | null;
  companyName?: string | null;
}

export interface EinrichtungDaten {
  name: string;
  kurzname: string;
  mail: string;
  agentur: string;
}

/** Angaben aus Graph `/me` und `/organization` als Vorschlag für „Ihre Daten“. */
export function datenAusMicrosoft(ich: MsIch, organisation?: { displayName?: string | null } | null): EinrichtungDaten {
  const name = (ich.displayName || [ich.givenName, ich.surname].filter(Boolean).join(' ') || '').trim();
  const mail = (ich.mail || ich.userPrincipalName || '').trim();
  return { name, kurzname: kurzname(name), mail, agentur: (organisation?.displayName || ich.companyName || '').trim() };
}

export interface LizenzDetail {
  skuPartNumber?: string | null;
  servicePlans?: { servicePlanName?: string | null; provisioningStatus?: string | null }[] | null;
}

const COPILOT_SKU = /^(microsoft_365_copilot|m365_copilot|copilot_for_microsoft_365|microsoft_copilot_for_m365)/i;
const COPILOT_PLAN = /^m365_copilot/i;
const AKTIV = /^(success|pendingactivation|pendingprovisioning)$/i;

/** Hat das Konto „Microsoft 365 Copilot“? Graph `/me/licenseDetails`. Copilot Studio und Copilot Chat zählen nicht. */
export function hatCopilotLizenz(lizenzen: LizenzDetail[]): boolean {
  return lizenzen.some(
    (l) =>
      (!!l.skuPartNumber && COPILOT_SKU.test(l.skuPartNumber)) ||
      (l.servicePlans ?? []).some((p) => !!p.servicePlanName && COPILOT_PLAN.test(p.servicePlanName) && AKTIV.test(p.provisioningStatus ?? 'Success')),
  );
}

// ---------------------------------------------------------------- Ordnervorschläge

export interface OrdnerKandidat {
  pfad: string;
  /** Anzeigename, z. B. „Agentur Muster – Vertragsübersicht“. */
  name: string;
  art: 'sharepoint' | 'onedrive';
  /** Es liegen schon Daten der Vertragsübersicht darin. */
  vorhanden?: boolean;
  personen?: number;
}

/** Reihenfolge: schon eingerichtet > SharePoint mit „Vertrag“ im Namen > SharePoint der Agentur > OneDrive. */
export function ordnerSortieren(l: OrdnerKandidat[], agentur = ''): OrdnerKandidat[] {
  const ag = agentur.toLowerCase().split(/\s+/).filter((w) => w.length > 2 && !/^(gmbh|ag|kg|ohg|ug|mbh)$/.test(w));
  const punkte = (k: OrdnerKandidat) => {
    const n = `${k.name} ${k.pfad}`.toLowerCase();
    return (
      (k.vorhanden ? 100 : 0) +
      (k.art === 'sharepoint' ? 20 : 0) +
      (/vertrag/.test(n) ? 15 : 0) +
      (ag.some((w) => n.includes(w)) ? 5 : 0) +
      Math.min(k.personen ?? 0, 9)
    );
  };
  const gesehen = new Set<string>();
  return l
    .filter((k) => !gesehen.has(k.pfad.toLowerCase()) && !!gesehen.add(k.pfad.toLowerCase()))
    .sort((a, b) => punkte(b) - punkte(a) || a.name.localeCompare(b.name, 'de'));
}

/**
 * OneDrive legt SharePoint-Bibliotheken unter „%USERPROFILE%\<Organisation>\<Website – Bibliothek>“ ab,
 * den eigenen OneDrive unter „OneDrive – <Organisation>“. Liefert aus einem Verzeichnisnamen im Benutzerordner
 * die Art (oder null, wenn es kein OneDrive-Ordner ist).
 */
export function oneDriveArt(name: string, organisationen: string[]): 'sharepoint' | 'onedrive' | null {
  if (/^onedrive\s*[-–]\s*\S/i.test(name)) return 'onedrive';
  return organisationen.some((o) => o.toLowerCase() === name.toLowerCase()) ? 'sharepoint' : null;
}
