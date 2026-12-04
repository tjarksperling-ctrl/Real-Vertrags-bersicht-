/**
 * Fragen an Copilot in Hilfe und Einrichtung (M6). Copilot bekommt ausschließlich Hilfetexte und die Frage –
 * nie Kundendaten. Die Frage wird vorher auf E-Mail-Adressen, IBAN, Telefonnummern und Beträge geprüft und gekürzt.
 */
import { hilfeSuchen } from './suche';
import { HILFE_THEMEN, themaText, type HilfeThema } from './themen';
import { SCHRITT_HILFE, type EinrichtungSchritt } from './einrichtung';
import { TOUR_SCHRITTE } from './einfuehrung';

export const MAX_FRAGE = 400;

/** Entfernt, was nach persönlichen Daten aussieht (falls jemand Kundendaten in die Frage tippt). */
export function frageBereinigen(frage: string): string {
  return frage
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[E-Mail]')
    .replace(/\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}(?:\s?[A-Z0-9]{1,4})?\b/gi, '[IBAN]')
    .replace(/(?:\+|\b0)\d[\d\s/-]{6,}\d/g, '[Telefon]')
    .replace(/\d{1,3}(?:\.\d{3})*,\d{2}\s?€?/g, '[Betrag]')
    .replace(/\d[\d.]*\s?(?:€|EUR\b|Euro\b)/gi, '[Betrag]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_FRAGE);
}

export interface CopilotFrage {
  frage: string;
  /** Laufender Einrichtungsschritt oder Einführungsschritt (für passenden Kontext). */
  schritt?: EinrichtungSchritt;
  tour?: string;
  /** Gerade geöffnetes Hilfethema. */
  thema?: string;
}

/** Passende Hilfethemen: geöffnetes Thema, Thema des Einführungsschritts, beste Suchtreffer (max. 4). */
export function kontextThemen(f: CopilotFrage): HilfeThema[] {
  const ids = new Set<string>();
  if (f.thema) ids.add(f.thema);
  const tour = f.tour ? TOUR_SCHRITTE.find((t) => t.id === f.tour) : undefined;
  if (tour?.thema) ids.add(tour.thema);
  for (const t of hilfeSuchen(f.frage, HILFE_THEMEN, 'einige').slice(0, 4)) ids.add(t.thema.id);
  return [...ids]
    .map((id) => HILFE_THEMEN.find((t) => t.id === id))
    .filter((t): t is HilfeThema => !!t)
    .slice(0, 4);
}

/** Auftrag an Copilot (Text der Chat-Nachricht). */
export function copilotAuftrag(f: CopilotFrage): { text: string; themen: string[] } {
  const themen = kontextThemen(f);
  const teile = [
    'Du bist die Hilfe der Desktop-App „Vertragsübersicht“ einer Versicherungsagentur. Antworte auf Deutsch, freundlich, in höchstens 4 kurzen Sätzen, mit konkreten Klickwegen.',
    'Nutze nur die folgenden Hilfetexte. Steht die Antwort nicht darin, sag das ehrlich und verweise auf Einstellungen → Hilfe oder „Diagnose kopieren“. Keine Websuche, keine Vermutungen über Kundendaten.',
  ];
  if (f.schritt) teile.push(`Die Person ist gerade in der Einrichtung, Schritt „${f.schritt}“: ${SCHRITT_HILFE[f.schritt].erklaerung}`);
  const tour = f.tour ? TOUR_SCHRITTE.find((t) => t.id === f.tour) : undefined;
  if (tour) teile.push(`Die Person ist in der Einführung beim Schritt „${tour.titel}“: ${tour.text}`);
  for (const t of themen) teile.push(`--- Hilfethema „${t.titel}“\n${themaText(t)}`);
  teile.push(`--- Frage\n${frageBereinigen(f.frage)}`);
  return { text: teile.join('\n\n'), themen: themen.map((t) => t.id) };
}

/** Antwort aus dem Vorführmodus (ohne Copilot): erster Absatz des besten Themas. */
export function demoAntwort(f: CopilotFrage): { text: string; themen: string[] } {
  const themen = kontextThemen(f);
  const t = themen[0];
  if (!t) return { text: 'Dazu steht nichts in der Hilfe. Schauen Sie unter Einstellungen → Hilfe nach oder klicken Sie auf „Diagnose kopieren“ und schicken Sie den Text an den Support.', themen: [] };
  return { text: t.text[t.text.length > 1 && /später|vorher|offline|ändern/i.test(f.frage) ? 1 : 0]!.replace(/\*\*/g, ''), themen: [t.id] };
}
