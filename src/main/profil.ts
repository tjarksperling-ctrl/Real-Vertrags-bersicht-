/**
 * Profil der Person an diesem PC (M6, Einrichtung „Ihre Daten“): Kurzname (in der App sichtbar), Name, E-Mail, Agentur.
 * Datei `profil.json` im Benutzerprofil der App – nicht im gemeinsamen Ordner.
 */
import { app } from 'electron';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sicherSchreiben } from './ablage';

export interface Profil {
  kurzname?: string;
  name?: string;
  mail?: string;
  agentur?: string;
}

const pfad = () => join(app.getPath('userData'), 'profil.json');

export function profilLesen(): Profil {
  try {
    const j = JSON.parse(readFileSync(pfad(), 'utf8')) as Profil;
    return j && typeof j === 'object' ? j : {};
  } catch {
    return {};
  }
}

export async function profilSchreiben(p: Profil): Promise<void> {
  const sauber: Profil = {};
  for (const k of ['kurzname', 'name', 'mail', 'agentur'] as const) {
    const w = p[k]?.trim();
    if (w) sauber[k] = w.slice(0, 120);
  }
  await sicherSchreiben(pfad(), JSON.stringify(sauber, null, 2));
}
