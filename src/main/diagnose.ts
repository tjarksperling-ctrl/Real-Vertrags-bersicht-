/** Letzte Fehler für „Diagnose kopieren“ (M6) – nur im Speicher, nie auf der Platte. */
import { fehlerAnhaengen, type DiagnoseFehler } from '../shared/hilfe/diagnose';

let fehler: DiagnoseFehler[] = [];

export function fehlerMerken(bereich: string, e: unknown): void {
  const text = e instanceof Error ? e.message : String(e);
  if (!text) return;
  fehler = fehlerAnhaengen(fehler, { zeit: new Date().toISOString(), bereich, text });
}

export function letzteFehler(): DiagnoseFehler[] {
  return fehler;
}
