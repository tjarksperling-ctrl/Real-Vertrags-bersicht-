/**
 * Microsoft-Zugang der Agentur, fest eingebaut (M6, Aufgabe 3). Beide Werte stammen aus Entra ID →
 * App-Registrierung „Vertragsübersicht“ → Übersicht. Sie sind nicht geheim (öffentlicher Client).
 * Solange sie leer sind, zeigt der Einrichtungs-Assistent die Eingabe als Notlösung.
 * → Zum Eintragen nur diese zwei Zeilen ändern, dann `[bauen]`.
 */
export const AGENTUR_CLIENT_ID = '';
export const AGENTUR_TENANT_ID = '';

export const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Fest eingebauter Zugang oder null (leer bzw. ungültig). */
export function festerZugang(clientId = AGENTUR_CLIENT_ID, tenantId = AGENTUR_TENANT_ID): { clientId: string; tenantId: string } | null {
  const c = clientId.trim();
  const t = tenantId.trim();
  return GUID.test(c) && GUID.test(t) ? { clientId: c, tenantId: t } : null;
}
