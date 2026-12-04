/** Schnittstelle zwischen Oberfläche (Renderer) und Electron-Hauptprozess – nur Typen. */
import type { Darstellung } from './modell/typen';
import type { PdfOptionen } from './pdf/auftrag';
import type { UpdateStand } from './update/update';

export interface AppInfo {
  plattform: string;
  version: string;
  /** Anzeigename der angemeldeten Person (bis zur Microsoft-Anmeldung in M5: Windows-/macOS-Benutzer). */
  benutzer: string;
  /** Beispieldaten anlegen (nur für Vorführung und Screenshots). */
  demo: boolean;
  /** Nur Tests/Screenshots: PDF ohne Speichern-Dialog hierhin schreiben. */
  pdfZiel?: string;
  /** Einrichtungs-Assistent beim ersten Start zeigen (im Vorführmodus nur mit VTUE_EINRICHTUNG=1). */
  einrichtungAuto: boolean;
}

export interface PdfAuftrag {
  /** Vorgeschlagener Dateiname ohne Pfad, z. B. „Vertragsuebersicht_Berger_2026-11-02.pdf“. */
  dateiname: string;
  /** Stand der Übersicht (Yjs-Update) – die Druckansicht liest genau diesen Stand. */
  daten: Uint8Array;
  kunde: string;
  optionen: PdfOptionen;
  /** Datum in der Kopfzeile (TT.MM.JJJJ). */
  datum: string;
  /** PDF mit Passwort schützen (AES-256). */
  passwort?: string;
  /** Vorschau: in einer temporären Datei erzeugen und mit dem PDF-Programm öffnen. */
  vorschau?: boolean;
  /** Ohne Rückfrage in diesen Pfad schreiben (Tests/Screenshots). */
  ziel?: string;
  /** Nur die PDF-Daten zurückgeben (E-Mail-Anhang), nichts speichern. */
  nurDaten?: boolean;
  /** Auskunft nach Art. 15 DSGVO (Bild 16): Deckblatt + alle Übersichten des Kunden. */
  auskunft?: AuskunftDaten;
}

export interface AuskunftDaten {
  kunde: { name: string; erstellt: string; geaendert: string };
  /** Je Übersicht der Yjs-Stand (Aufgaben inklusive). */
  uebersichten: Uint8Array[];
  protokoll: ProtokollEintrag[];
  erstelltVon: string;
}

/** Was die Druckansicht vom Hauptprozess bekommt. */
export type DruckDaten = Pick<PdfAuftrag, 'daten' | 'kunde' | 'optionen' | 'datum' | 'auskunft'>;

export interface PdfErgebnis {
  pfad: string | null;
  /** Bei `nurDaten`. */
  daten?: Uint8Array;
  seiten?: number;
  fehler?: string;
}

/** Eintrag im Protokoll (Bild 16): wer hat wann was getan – lokal, 12 Monate aufbewahrt. */
export interface ProtokollEintrag {
  zeit: string;
  wer: string;
  kunde?: string;
  uebersicht?: string;
  was: string;
}

/** „Auf Desktop speichern“ (Bild 10): eingefrorener Stand als `.vtue`. */
export interface DateiAuftrag {
  /** Dateiname ohne Endung, z. B. „Familie Berger – Jahresgespräch 2026 – 02.11.2026“. */
  name: string;
  /** Auf dem Desktop speichern oder Ort wählen. */
  ort: 'desktop' | 'waehlen';
  meta: VtueMeta;
  /** Yjs-Stand der Übersicht. */
  daten: Uint8Array;
  passwort?: string;
  imOrdnerZeigen?: boolean;
}

/** Unverschlüsselte Angaben einer `.vtue`-Datei (für die Passwortabfrage). */
export interface VtueMeta {
  kunde: string;
  kundeId: string;
  uebersichtId: string;
  titel: string;
  /** ISO-Zeitstempel des eingefrorenen Stands. */
  gespeichert: string;
  von: string;
}

export interface DateiInfo extends VtueMeta {
  dateiname: string;
  verschluesselt: boolean;
}

/** Befehle aus einem Datei-Fenster an das Hauptfenster. */
export type AppBefehl = { art: 'uebersichtOeffnen'; uebersichtId: string; kundeId: string } | { art: 'alsNeuUebernehmen'; meta: VtueMeta; daten: Uint8Array };

// ---- M5b: gemeinsamer Ordner (Mehrbenutzer)
export type AblageArt = 'lokal' | 'sharepoint' | 'onedrive';
export interface AblageOrt {
  art: AblageArt;
  /** Gewählter Ordner (bei „lokal“ null). */
  ordner: string | null;
}
export interface Person {
  id: string;
  name: string;
}
/** Wo eine Person gerade arbeitet (Bild 15). */
export interface AnwesenheitMeldung {
  uebersichtId?: string;
  ansicht?: string;
  /** Feld, in dem die Person steht; `wo` = „Wohnen › Wohngebäude“. */
  ort?: { vertragId: string; spalte: string; wo?: string };
}
/** Anwesenheit einer Person (personen/<id>.json im gemeinsamen Ordner). */
export interface PersonStand extends Person, AnwesenheitMeldung {
  /** ISO-Zeit des letzten Herzschlags. */
  zeit: string;
  /** Seit wann in der aktuellen Übersicht (ISO). */
  seit?: string;
}
/** Neue Änderungen einer anderen Person an einem Dokument. */
export interface FremdeAenderung {
  name: string;
  von: Person;
  daten: Uint8Array;
}
export interface AblageStand {
  ort: AblageOrt;
  ich: Person;
  gemeinsam: boolean;
  online: boolean;
  /** Offline gespeicherte Änderungen, die OneDrive nachholt. */
  wartend: number;
  /** ISO-Zeit der letzten Speicherung. */
  zuletzt: string | null;
  fehler: string | null;
  /** Ordner „…/Vertragsuebersicht“ (nur gemeinsam). */
  wurzel: string | null;
}
export interface OrdnerInfo {
  uebersichten: number;
  /** Im Ordner liegen schon Daten (jemand aus dem Team hat ihn eingerichtet). */
  vorhanden: boolean;
  groesse: number;
  personen: Person[];
}

// ---- M5b Microsoft (Outlook, Copilot)
/** Anwendungs-ID (Client) und Verzeichnis-ID (Mandant) aus Entra ID – keine geheimen Werte. */
export interface MsZugang {
  clientId: string;
  tenantId: string;
}
export interface MsKonto {
  /** Zugang der Agentur eingetragen. */
  eingerichtet: boolean;
  /** Zugang fest in die App eingebaut (M6) – keine Eingabe nötig. */
  fest?: boolean;
  /** Lizenz „Microsoft 365 Copilot“ (null/fehlt = noch nicht geprüft). */
  copilot?: boolean | null;
  angemeldet: boolean;
  name?: string;
  mail?: string;
  /** ISO-Zeit der Anmeldung. */
  seit?: string;
}

/** Unterlage für den KI-Import (nur im Speicher, wird nicht abgelegt). */
export interface KiDatei {
  name: string;
  daten: Uint8Array;
}
export interface KiErgebnis {
  ok: boolean;
  /** Antwort der KI (Text mit JSON) – Prüfung mit `kiAntwortLesen`. */
  text?: string;
  fehler?: string;
}

// ---- M6 Einrichtung und Hilfe
export interface ProfilDaten {
  kurzname?: string;
  name?: string;
  mail?: string;
  agentur?: string;
}
export interface OrdnerVorschlag {
  pfad: string;
  name: string;
  art: 'sharepoint' | 'onedrive';
  vorhanden?: boolean;
  personen?: number;
}
export interface HilfeAntwort {
  ok: boolean;
  text?: string;
  /** Hilfethemen, aus denen die Antwort stammt. */
  themen?: string[];
  fehler?: string;
}
export interface TerminAuftrag {
  aufgabe: { text: string; faellig: string | null };
  kunde?: string;
  uebersicht?: string;
  id?: string;
}

export interface Api {
  info(): Promise<AppInfo>;
  /** Liest ein gespeichertes Yjs-Dokument (Name nur a–z, 0–9, „-“). */
  laden(name: string): Promise<Uint8Array | null>;
  speichern(name: string, daten: Uint8Array): Promise<void>;
  einstellungenLaden(): Promise<unknown>;
  einstellungenSpeichern(daten: unknown): Promise<void>;
  darstellungSetzen(d: Darstellung): Promise<void>;
  pdfErstellen(auftrag: PdfAuftrag): Promise<PdfErgebnis>;
  /** Druckansicht: Auftrag abholen (Schlüssel aus der Adresse) und „fertig gezeichnet“ melden. */
  druckDaten(schluessel: string): Promise<DruckDaten | null>;
  druckBereit(): void;
  // ---- M5a
  /** Schnellstart: Webadresse im Browser bzw. Programm öffnen. */
  oeffnenExtern(ziel: string): Promise<boolean>;
  /** „App hinzufügen“: Programm auswählen. */
  programmWaehlen(): Promise<{ pfad: string; name: string } | null>;
  /** Löscht eine gespeicherte Datei (Name wie bei `speichern`). */
  loeschen(name: string): Promise<void>;
  protokollLaden(): Promise<ProtokollEintrag[]>;
  protokollSchreiben(e: ProtokollEintrag): Promise<void>;
  /** Text-Datei über den Speichern-Dialog ablegen (z. B. Verarbeitungsverzeichnis). */
  textSpeichern(dateiname: string, text: string): Promise<string | null>;
  dateiSpeichern(auftrag: DateiAuftrag): Promise<{ pfad: string | null; fehler?: string }>;
  /** Datei-Fenster: Angaben zur geöffneten Datei, Entsperren (null = falsches Passwort). */
  dateiInfo(schluessel: string): Promise<DateiInfo | null>;
  dateiEntsperren(schluessel: string, passwort?: string): Promise<Uint8Array | null>;
  /** „Datei öffnen …“ in der App (ohne Doppelklick). */
  dateiOeffnenDialog(): Promise<void>;
  /** Datei-Fenster → Hauptfenster. */
  anApp(b: AppBefehl): Promise<void>;
  /** Hauptfenster: Befehle aus Datei-Fenstern empfangen. */
  aufBefehl(fn: (b: AppBefehl) => void): () => void;
  // ---- M5c
  updateStand(): Promise<UpdateStand>;
  /** „Nach Updates suchen“ (Einstellungen → Allgemein). */
  updatePruefen(): Promise<void>;
  /** „Jetzt neu starten“: geladenes Update sofort installieren. */
  updateNeustart(): Promise<void>;
  aufUpdate(fn: (s: UpdateStand) => void): () => void;
  // ---- M5b gemeinsamer Ordner
  ablageStand(): Promise<AblageStand>;
  aufAblageStatus(fn: (s: AblageStand) => void): () => void;
  /** Diese Dokumente auf Änderungen anderer prüfen (Bestand immer). */
  ablageBeobachten(namen: string[]): Promise<void>;
  aufFremdeAenderung(fn: (l: FremdeAenderung[]) => void): () => void;
  anwesenheit(m: AnwesenheitMeldung): Promise<void>;
  personen(): Promise<PersonStand[]>;
  aufPersonen(fn: (l: PersonStand[]) => void): () => void;
  ordnerWaehlen(): Promise<string | null>;
  ordnerInfo(ort: AblageOrt): Promise<OrdnerInfo>;
  ablageOeffnen(): Promise<void>;
  /** Speicherort wechseln: übernimmt alle Daten (nichts geht verloren) und lädt die Oberfläche neu. */
  ablageWechseln(ort: AblageOrt): Promise<{ ok: boolean; uebernommen: number; fehler?: string }>;
  // ---- M5b Microsoft
  msKonto(): Promise<MsKonto>;
  msZugang(): Promise<MsZugang | null>;
  msZugangSetzen(z: MsZugang): Promise<{ ok: boolean; fehler?: string }>;
  msAnmelden(): Promise<{ konto?: MsKonto; fehler?: string }>;
  msAbmelden(): Promise<void>;
  mailSenden(m: import('./microsoft/mail').MailAuftrag): Promise<{ ok: boolean; fehler?: string; geoeffnet?: boolean }>;
  kontakteSuchen(q: string): Promise<{ name: string; mail: string }[]>;
  // ---- M5b KI-Import (Copilot)
  kiAuswerten(d: KiDatei): Promise<KiErgebnis>;
  kiTesten(): Promise<{ ok: boolean; ms?: number; fehler?: string }>;
  kiDateienWaehlen(): Promise<KiDatei[]>;
  // ---- M6 Einrichtung, Hilfe, Kalender
  copilotLizenz(): Promise<{ lizenz: boolean | null; fehler?: string }>;
  einrichtungDaten(): Promise<import('./hilfe/einrichtung').EinrichtungDaten | null>;
  profil(): Promise<ProfilDaten>;
  /** Speichert das Profil; ein neuer Kurzname gilt sofort (auch für das Team im gemeinsamen Ordner). */
  profilSetzen(p: ProfilDaten): Promise<void>;
  ordnerSuchen(): Promise<OrdnerVorschlag[]>;
  hilfeFragen(f: import('./hilfe/copilot').CopilotFrage): Promise<HilfeAntwort>;
  /** Diagnose-Text erzeugen und in die Zwischenablage kopieren. */
  diagnoseKopieren(kundennamen: string[]): Promise<string>;
  terminSetzen(t: TerminAuftrag): Promise<{ id?: string; fehler?: string }>;
  terminLoeschen(id: string): Promise<void>;
}
