/**
 * Hilfetexte (M6) als reine Daten – eine Quelle für Einstellungen → Hilfe, die Einführung und den Copilot-Kontext.
 * Enthält nie Kundendaten. Bilder: `hilfe/<bild>` (automatisch erzeugt mit `npm run screenshots hilfe`).
 */

export const HILFE_GRUPPEN = ['Erste Schritte', 'Übersicht bearbeiten', 'Weitergeben', 'Im Team', 'Einrichtung und Konto'] as const;
export type HilfeGruppe = (typeof HILFE_GRUPPEN)[number];

export interface HilfeThema {
  id: string;
  gruppe: HilfeGruppe;
  titel: string;
  /** Symbolname (wie in der App). */
  symbol: string;
  /** Ein Satz für Liste und Suche. */
  kurz: string;
  /** Absätze. **fett** ist erlaubt. */
  text: string[];
  /** Weitere Suchbegriffe. */
  woerter?: string[];
  /** Dateiname des Screenshots unter `hilfe/`. */
  bild?: string;
  /** Einführungsschritt für „In der App zeigen“. */
  zeigen?: string;
}

export const HILFE_THEMEN: HilfeThema[] = [
  {
    id: 'kunde-anlegen',
    gruppe: 'Erste Schritte',
    titel: 'Kunde anlegen',
    symbol: 'userplus',
    kurz: 'Neuen Kunden mit erster Vertragsübersicht anlegen – leer, mit Vorlage oder mit Unterlagen.',
    text: [
      'Oben links auf **„Neuer Kunde“** klicken, den Namen eintragen (nur der Name wird gespeichert) und wählen, wie die erste Übersicht beginnt: **leer**, **mit Vorlage** (z. B. „Junge Familie“) oder **mit Unterlagen** (Copilot liest PDFs und Scans aus).',
      'Gibt es den Namen schon, zeigt die App den vorhandenen Kunden an, damit keine doppelten Kunden entstehen.',
    ],
    woerter: ['neu', 'kunde', 'name', 'vorlage', 'anlegen', 'dublette'],
    bild: 'kunde-anlegen.jpg',
    zeigen: 'neuer-kunde',
  },
  {
    id: 'kundenakte',
    gruppe: 'Erste Schritte',
    titel: 'Kundenakte',
    symbol: 'user',
    kurz: 'Alle Vertragsübersichten eines Kunden, neue Übersicht anlegen, Aufgaben des Kunden.',
    text: [
      'Ein Klick auf einen Kunden in der Seitenleiste öffnet die **Kundenakte**: alle Übersichten über die Jahre, der aktuelle Monatsbetrag und die offenen Aufgaben.',
      '**„Neue Vertragsübersicht“** legt eine weitere Übersicht an – auf Wunsch mit dem Stand „Neu“ der letzten Übersicht als neuem „Aktuell“, mit Vorlage oder **mit Unterlagen**.',
    ],
    woerter: ['akte', 'übersichten', 'jahresgespräch', 'historie'],
    bild: 'kundenakte.jpg',
    zeigen: 'kundenakte',
  },
  {
    id: 'aktuell-neu',
    gruppe: 'Erste Schritte',
    titel: 'Aktuell und Neu',
    symbol: 'columns',
    kurz: '„Aktuell“ = was der Kunde heute hat, „Neu“ = Ihr Vorschlag, „Nebeneinander“ vergleicht beides.',
    text: [
      'Oben in der Übersicht wechseln Sie zwischen **„Aktuell“**, **„Neu“** und **„Nebeneinander“** (Tastatur: Strg 1 / 2 / 3).',
      'In „Neu“ sind Änderungen blau markiert, der alte Wert steht klein darunter. Die Ersparnis bzw. der Mehrbeitrag wird automatisch berechnet und lässt sich mit **„Ersparnis anzeigen“** für App und PDF aus- und einschalten.',
    ],
    woerter: ['vergleich', 'nebeneinander', 'ersparnis', 'mehrbeitrag', 'vorschlag', 'fassung'],
    bild: 'aktuell-neu.jpg',
    zeigen: 'aktuell-neu',
  },
  {
    id: 'bereiche',
    gruppe: 'Übersicht bearbeiten',
    titel: 'Bereiche an- und abwählen',
    symbol: 'shield',
    kurz: 'Versicherungen, Sparen, Darlehen und Altersvorsorge einzeln ein- und ausschalten.',
    text: [
      'Die Leiste unter dem Titel zeigt die vier Bereiche. Das **Kästchen** schaltet einen Bereich aus: Er klappt zu, zählt nicht zum Gesamtbetrag und erscheint nicht im PDF. Ein Klick schaltet ihn wieder ein, nichts geht verloren.',
      'Ein Klick auf den **Namen** eines Bereichs zeigt nur diesen Bereich, „Gesamt“ wieder alle.',
    ],
    woerter: ['bereich', 'versicherungen', 'sparen', 'darlehen', 'altersvorsorge', 'abwählen', 'ausblenden'],
    bild: 'bereiche.jpg',
    zeigen: 'bereiche',
  },
  {
    id: 'untergruppen',
    gruppe: 'Übersicht bearbeiten',
    titel: 'Untergruppen und Verträge',
    symbol: 'grip',
    kurz: 'Anlegen, umbenennen, löschen und per Drag & Drop sortieren – alles direkt an Ort und Stelle.',
    text: [
      'Namen und Beträge einfach anklicken und tippen. **Enter** springt in die nächste Zeile, in der letzten Zeile entsteht ein neuer Vertrag. **„+ Vertrag“** und **„+ Untergruppe“** fügen hinzu, Papierkorb bzw. × löschen (mit Rückgängig, Strg Z).',
      'Zum Sortieren am **Griff** (⋮⋮) ziehen – Verträge auch in eine andere Untergruppe. Beträge werden als Monatswerte zusammengerechnet; „einmalig“ zählt nie in die Monatssumme.',
    ],
    woerter: ['vertrag', 'untergruppe', 'ziehen', 'drag', 'drop', 'sortieren', 'löschen', 'rückgängig', 'betrag', 'zahlweise'],
    bild: 'untergruppen.jpg',
    zeigen: 'untergruppen',
  },
  {
    id: 'sync',
    gruppe: 'Übersicht bearbeiten',
    titel: '„In Neu übernehmen“',
    symbol: 'sync',
    kurz: 'Änderungen in „Aktuell“ automatisch auch in „Neu“ eintragen – oder bewusst nicht.',
    text: [
      'Ist der Schalter **„In „Neu“ übernehmen“** an, erscheint jede Änderung in „Aktuell“ sofort auch in „Neu“. Ist er aus, bleibt „Neu“ unberührt – auch rückwirkend wird nichts übertragen.',
      'Was Sie in „Neu“ gelöscht haben, legt die App nicht wieder an.',
    ],
    woerter: ['sync', 'übernehmen', 'abgleich', 'kopieren'],
    bild: 'sync.jpg',
    zeigen: 'sync',
  },
  {
    id: 'vorteile',
    gruppe: 'Übersicht bearbeiten',
    titel: 'Vorteile und Ersparnis',
    symbol: 'check',
    kurz: 'Stichpunkte für den Kunden, Ersparnis pro Monat und Jahr automatisch.',
    text: [
      'In „Neu“ steht unter dem Gesamtbetrag der Abschnitt **„Vorteile“**. Tragen Sie Stichpunkte ein; die Ersparnis bzw. den Mehrbeitrag pro Monat und Jahr rechnet die App selbst.',
    ],
    woerter: ['vorteile', 'ersparnis', 'jahr', 'stichpunkte'],
    bild: 'vorteile.jpg',
    zeigen: 'vorteile',
  },
  {
    id: 'pdf',
    gruppe: 'Weitergeben',
    titel: 'PDF erstellen',
    symbol: 'pdf',
    kurz: 'Aktuell, Neu oder beide als PDF, mit Vergleichsseite und Passwort.',
    text: [
      'Oben rechts **„PDF / E-Mail“** (Strg P). Wählen Sie „Aktuell“, „Neu“ oder „Beide“, optional die Vergleichsseite und den Titel im Kopf. **„Mit Passwort schützen“** verschlüsselt das PDF – das Passwort getrennt mitteilen.',
      '„Vorschau“ öffnet das PDF, ohne es zu speichern.',
    ],
    woerter: ['pdf', 'drucken', 'export', 'passwort', 'vorschau', 'vergleichsseite'],
    bild: 'pdf.jpg',
    zeigen: 'pdf',
  },
  {
    id: 'outlook',
    gruppe: 'Weitergeben',
    titel: 'Per Outlook senden',
    symbol: 'mail',
    kurz: 'PDF direkt aus der App an den Kunden senden – über Ihr Outlook-Konto.',
    text: [
      'Im Dialog **„PDF / E-Mail“** den Schalter **„Per E-Mail senden“** einschalten, Empfänger eintippen (Vorschläge kommen aus Outlook) und **„Erstellen & senden“** klicken. Die Mail liegt danach wie gewohnt in Outlook unter „Gesendete Elemente“.',
      'Wer die Mail vorher sehen möchte: Einstellungen → Outlook → **„E-Mail vor dem Senden in Outlook öffnen“**. Betreff und Text der Vorlage stehen ebenfalls dort.',
    ],
    woerter: ['mail', 'e-mail', 'senden', 'outlook', 'empfänger', 'vorlage', 'signatur', 'anhang'],
    bild: 'outlook.jpg',
    zeigen: 'pdf',
  },
  {
    id: 'desktop',
    gruppe: 'Weitergeben',
    titel: 'Auf Desktop speichern',
    symbol: 'monitor',
    kurz: 'Einen festen Stand als Datei sichern – Doppelklick öffnet ihn wieder.',
    text: [
      '**„Auf Desktop speichern“** friert den aktuellen Stand als Datei (.vtue) ein, auf Wunsch mit Passwort. Ein Doppelklick öffnet ihn in einem eigenen Fenster zum Ansehen; von dort lässt er sich als neue Übersicht übernehmen.',
    ],
    woerter: ['desktop', 'datei', 'vtue', 'einfrieren', 'sichern', 'stand'],
    bild: 'desktop.jpg',
    zeigen: 'desktop',
  },
  {
    id: 'aufgaben',
    gruppe: 'Im Team',
    titel: 'Aufgaben und Erinnerungen',
    symbol: 'tasks',
    kurz: 'Aufgaben je Übersicht mit Fälligkeit, Zuständigkeit und Erinnerung im Outlook-Kalender.',
    text: [
      'In der Übersicht oben **„Aufgaben“** öffnen (Taste N = neue Aufgabe). Fälligkeit, Priorität, zuständige Person und Bezug auf einen Vertrag wählen.',
      'Mit **„In Outlook-Kalender“** legt die App am Fälligkeitstag um 9:00 Uhr einen Termin mit Erinnerung in Ihrem Kalender an. Wird die Aufgabe erledigt oder gelöscht, verschwindet der Termin wieder.',
      'Alle fälligen Aufgaben stehen auf der Startseite und unter „Aufgaben“ in der Seitenleiste.',
    ],
    woerter: ['aufgabe', 'erinnerung', 'kalender', 'termin', 'fällig', 'wiedervorlage', 'zuständig'],
    bild: 'aufgaben.jpg',
    zeigen: 'aufgaben',
  },
  {
    id: 'ordner',
    gruppe: 'Im Team',
    titel: 'Gemeinsamer Ordner und offline arbeiten',
    symbol: 'cloud',
    kurz: 'Alle im Team sehen dieselben Kunden – auch gleichzeitig, auch ohne Internet.',
    text: [
      'Die Daten liegen in einem SharePoint-Ordner der Agentur, den OneDrive auf jeden PC synchronisiert. Arbeiten zwei Personen in derselben Übersicht, sehen sie sich gegenseitig; Änderungen werden ohne Sperre zusammengeführt.',
      'Ohne Internet arbeiten Sie normal weiter. Unten links steht dann „Offline“; OneDrive gleicht später automatisch ab. Den Ordner ändern Sie unter Einstellungen → Speicherort.',
    ],
    woerter: ['sharepoint', 'onedrive', 'ordner', 'team', 'offline', 'synchronisieren', 'speicherort', 'gleichzeitig'],
    bild: 'ordner.jpg',
    zeigen: 'ordner',
  },
  {
    id: 'ki-import',
    gruppe: 'Im Team',
    titel: 'Unterlagen per KI einlesen',
    symbol: 'sparkles',
    kurz: 'Policen und Scans von Copilot auslesen lassen und geprüft übernehmen (Lizenz nötig).',
    text: [
      'Im Menü „…“ der Übersicht **„Unterlagen per KI einlesen“** wählen oder beim Anlegen **„Mit Unterlagen“**. Copilot liest PDFs und Scans aus; unsichere Werte sind markiert, übernommen wird nur, was Sie bestätigen.',
      'Der Kundenname wird vor dem Senden entfernt, die Unterlagen werden nach der Auswertung gelöscht. Dafür braucht jede Person die Lizenz **„Microsoft 365 Copilot“**.',
    ],
    woerter: ['ki', 'copilot', 'unterlagen', 'scan', 'police', 'einlesen', 'import', 'auslesen'],
    bild: 'ki-import.jpg',
  },
  {
    id: 'anmeldung',
    gruppe: 'Einrichtung und Konto',
    titel: 'Microsoft-Anmeldung',
    symbol: 'user',
    kurz: 'Ein Konto für Outlook, Kalender, Copilot und den gemeinsamen Ordner.',
    text: [
      'Unter Einstellungen → Outlook sehen Sie, mit welchem Konto Sie angemeldet sind, und können sich ab- oder mit einem anderen Konto anmelden. Die Anmeldung läuft im Browser; die App sieht Ihr Passwort nie.',
      'Kommt „Microsoft verweigert den Zugriff“, fehlt meist die Zustimmung des Administrators für die Berechtigungen der App.',
    ],
    woerter: ['anmelden', 'abmelden', 'konto', 'microsoft', 'login', 'passwort', 'berechtigung', 'administrator'],
    bild: 'anmeldung.jpg',
  },
  {
    id: 'copilot',
    gruppe: 'Einrichtung und Konto',
    titel: 'Copilot verbinden',
    symbol: 'sparkles',
    kurz: 'Was die Lizenz „Microsoft 365 Copilot“ bringt und wie Sie sie prüfen.',
    text: [
      'Mit der Zusatzlizenz **„Microsoft 365 Copilot“** beantwortet Copilot hier in der Hilfe Fragen in eigenen Worten und liest Unterlagen ein. Das kostenlose „Copilot Chat“ im Browser reicht dafür nicht.',
      'Copilot bekommt für Fragen nur die Hilfetexte und Ihre Frage – nie Kundendaten. Ohne Lizenz funktioniert die App vollständig; nur KI-Hilfe und KI-Import fehlen.',
    ],
    woerter: ['copilot', 'lizenz', 'ki', 'frage', 'chat', 'kosten'],
    bild: 'copilot.jpg',
  },
  {
    id: 'updates',
    gruppe: 'Einrichtung und Konto',
    titel: 'Updates und Diagnose',
    symbol: 'sync',
    kurz: 'Updates kommen automatisch; „Diagnose kopieren“ hilft bei Problemen.',
    text: [
      'Neue Versionen lädt die App im Hintergrund und installiert sie beim nächsten Start. Unter Einstellungen → Allgemein steht die Version und „Nach Updates suchen“.',
      'Klappt etwas nicht, klicken Sie unten in der Hilfe auf **„Diagnose kopieren“** und fügen Sie den Text in eine Mail ein. Er enthält Version, Anmeldestatus, Ordner und die letzten Fehlermeldungen – keine Kundendaten.',
    ],
    woerter: ['update', 'version', 'fehler', 'diagnose', 'support', 'problem', 'neu starten'],
    bild: 'updates.jpg',
  },
];

export function themaNach(id: string): HilfeThema | undefined {
  return HILFE_THEMEN.find((t) => t.id === id);
}

/** **fett** → Teile für die Anzeige (ohne HTML). */
export function fettTeile(text: string): { t: string; fett: boolean }[] {
  const teile: { t: string; fett: boolean }[] = [];
  text.split(/(\*\*[^*]+\*\*)/).forEach((s) => {
    if (!s) return;
    const fett = s.startsWith('**') && s.endsWith('**') && s.length > 4;
    teile.push({ t: fett ? s.slice(2, -2) : s, fett });
  });
  return teile;
}

/** Klartext eines Themas (für Copilot und Suche). */
export function themaText(t: HilfeThema): string {
  return `${t.titel}\n${t.kurz}\n${t.text.join('\n')}`.replace(/\*\*/g, '');
}
