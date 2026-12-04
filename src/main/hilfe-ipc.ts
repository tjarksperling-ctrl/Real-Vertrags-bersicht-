/** IPC für M6: Einrichtung (Lizenz, Daten aus Microsoft, Profil), Hilfe (Copilot-Frage, Diagnose), Kalender. */
import { app, clipboard, ipcMain } from 'electron';
import { release } from 'node:os';
import type { ProfilDaten, TerminAuftrag } from '../shared/api';
import type { CopilotFrage } from '../shared/hilfe/copilot';
import { diagnoseText } from '../shared/hilfe/diagnose';
import { statusText } from '../shared/update/update';
import { aktuelleAblage, ichUmbenennen } from './ablage-ipc';
import { hilfeFragen } from './copilot';
import { letzteFehler } from './diagnose';
import { copilotLizenz, einrichtungsDaten, kontoInfo, terminLoeschen, terminSetzen } from './microsoft';
import { profilLesen, profilSchreiben } from './profil';
import { updateStandLesen } from './update';

/** Online-/Fehlerstand der Ablage kommt aus dem Status, den ablage-ipc meldet. */
export function hilfeEinrichten(ablageStand: () => { online: boolean; wartend: number; fehler: string | null }): void {
  ipcMain.handle('ms:lizenz', () => copilotLizenz());
  ipcMain.handle('einrichtung:daten', () => einrichtungsDaten());
  ipcMain.handle('profil:lesen', () => profilLesen());
  ipcMain.handle('profil:setzen', async (_e, p: ProfilDaten) => {
    await profilSchreiben(p);
    if (p.kurzname?.trim() && !process.env['VTUE_BENUTZER']) await ichUmbenennen(p.kurzname);
  });
  ipcMain.handle('hilfe:frage', (_e, f: CopilotFrage) => hilfeFragen(f));
  ipcMain.handle('kalender:setzen', (_e, t: TerminAuftrag) =>
    terminSetzen(t.aufgabe, { ...(t.kunde ? { kunde: t.kunde } : {}), ...(t.uebersicht ? { uebersicht: t.uebersicht } : {}) }, t.id),
  );
  ipcMain.handle('kalender:loeschen', (_e, id: string) => terminLoeschen(id));
  ipcMain.handle('diagnose:kopieren', async (_e, kundennamen: string[]) => {
    const k = await kontoInfo().catch(() => null);
    const a = aktuelleAblage();
    const s = ablageStand();
    const text = diagnoseText(
      {
        version: app.getVersion(),
        plattform: process.platform,
        systemVersion: release(),
        zeit: new Date().toISOString(),
        microsoft: {
          eingerichtet: !!k?.eingerichtet,
          fest: !!k?.fest,
          angemeldet: !!k?.angemeldet,
          ...(k?.mail ? { mail: k.mail } : {}),
          copilot: k?.copilot ?? null,
        },
        ablage: { art: a.ort.art, gemeinsam: a.gemeinsam, online: s.online, wartend: s.wartend, ordner: a.ort.ordner, fehler: s.fehler },
        update: statusText(updateStandLesen()),
        fehler: letzteFehler(),
      },
      Array.isArray(kundennamen) ? kundennamen.filter((n) => typeof n === 'string') : [],
    );
    clipboard.writeText(text);
    return text;
  });
}
