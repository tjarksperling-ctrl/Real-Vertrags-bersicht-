import { describe, expect, it } from 'vitest';
import { datenAusMicrosoft, hatCopilotLizenz, kurzname, naechsterSchritt, oneDriveArt, ordnerSortieren, vorigerSchritt, KI_OHNE_LIZENZ, kiStartMoeglich, einrichtungNach } from './einrichtung';

describe('Einrichtung', () => {
  it('ohne Anmeldung wird „Copilot“ übersprungen', () => {
    expect(naechsterSchritt('willkommen', false)).toBe('anmelden');
    expect(naechsterSchritt('anmelden', false)).toBe('daten');
    expect(naechsterSchritt('anmelden', true)).toBe('copilot');
    expect(vorigerSchritt('daten', false)).toBe('anmelden');
    expect(vorigerSchritt('daten', true)).toBe('copilot');
    expect(naechsterSchritt('fertig', true)).toBe('fertig');
    expect(vorigerSchritt('willkommen', true)).toBe('willkommen');
  });
  it('Kurzname', () => {
    expect(kurzname('Tjark Sperling')).toBe('Tjark S.');
    expect(kurzname('Sperling, Tjark')).toBe('Tjark S.');
    expect(kurzname('Anna Maria von Berg')).toBe('Anna B.');
    expect(kurzname('Tjark')).toBe('Tjark');
    expect(kurzname('  ')).toBe('');
  });
  it('Daten aus Microsoft', () => {
    expect(datenAusMicrosoft({ displayName: 'Tjark Sperling', mail: null, userPrincipalName: 't.sperling@agentur.de' }, { displayName: 'Agentur Muster GmbH' })).toEqual({
      name: 'Tjark Sperling',
      kurzname: 'Tjark S.',
      mail: 't.sperling@agentur.de',
      agentur: 'Agentur Muster GmbH',
    });
    expect(datenAusMicrosoft({ givenName: 'Sabine', surname: 'Krüger', companyName: 'Muster' }).agentur).toBe('Muster');
  });
  it('Copilot-Lizenz erkennen', () => {
    expect(hatCopilotLizenz([{ skuPartNumber: 'Microsoft_365_Copilot', servicePlans: [] }])).toBe(true);
    expect(hatCopilotLizenz([{ skuPartNumber: 'SPE_E3', servicePlans: [{ servicePlanName: 'M365_COPILOT_APPS', provisioningStatus: 'Success' }] }])).toBe(true);
    expect(hatCopilotLizenz([{ skuPartNumber: 'SPE_E3', servicePlans: [{ servicePlanName: 'M365_COPILOT_APPS', provisioningStatus: 'Disabled' }] }])).toBe(false);
    expect(hatCopilotLizenz([{ skuPartNumber: 'Microsoft_Copilot_Studio_Viral', servicePlans: [] }, { skuPartNumber: 'O365_BUSINESS_PREMIUM' }])).toBe(false);
    expect(hatCopilotLizenz([])).toBe(false);
  });
  it('Ordner: eingerichtet zuerst, dann SharePoint mit „Vertrag“, Dubletten raus', () => {
    const l = ordnerSortieren(
      [
        { pfad: 'C:/u/OneDrive - Muster', name: 'OneDrive – Muster', art: 'onedrive' },
        { pfad: 'C:/u/Muster/Team - Dokumente', name: 'Muster – Team', art: 'sharepoint' },
        { pfad: 'C:/u/Muster/Vertragsübersicht - Dokumente', name: 'Muster – Vertragsübersicht', art: 'sharepoint' },
        { pfad: 'C:/u/Muster/Alt', name: 'Muster – Alt', art: 'sharepoint', vorhanden: true, personen: 2 },
        { pfad: 'c:/u/muster/alt', name: 'Dublette', art: 'sharepoint' },
      ],
      'Agentur Muster GmbH',
    );
    expect(l.map((k) => k.name)).toEqual(['Muster – Alt', 'Muster – Vertragsübersicht', 'Muster – Team', 'OneDrive – Muster']);
  });
  it('OneDrive-Ordner im Benutzerordner erkennen', () => {
    expect(oneDriveArt('OneDrive - Agentur Muster', [])).toBe('onedrive');
    expect(oneDriveArt('Agentur Muster', ['Agentur Muster'])).toBe('sharepoint');
    expect(oneDriveArt('Dokumente', ['Agentur Muster'])).toBeNull();
    expect(oneDriveArt('OneDrive', [])).toBeNull();
  });
});

describe('Mit Unterlagen ohne Lizenz', () => {
  it('nur bei sicher fehlender Lizenz gesperrt', () => {
    expect(kiStartMoeglich(true)).toBe(true);
    expect(kiStartMoeglich(null)).toBe(true);
    expect(kiStartMoeglich(undefined)).toBe(true);
    expect(kiStartMoeglich(false)).toBe(false);
    expect(KI_OHNE_LIZENZ).toMatch(/Microsoft 365 Copilot/);
  });
});

describe('einrichtungNach', () => {
  it('„Später einrichten“ lässt den Assistenten offen (nächster Start zeigt ihn erneut)', () => {
    expect(einrichtungNach(undefined, null)).toEqual({ fertig: false, mitCopilot: false });
    expect(einrichtungNach({ fertig: false, mitCopilot: true }, null)).toEqual({ fertig: false, mitCopilot: true });
    // schon einmal abgeschlossen, über Einstellungen erneut geöffnet: „Später“ setzt nicht zurück
    expect(einrichtungNach({ fertig: true, mitCopilot: false }, null)).toEqual({ fertig: true, mitCopilot: false });
  });
  it('Abschluss markiert fertig und übernimmt Copilot-Wahl', () => {
    expect(einrichtungNach(undefined, { mitCopilot: true })).toEqual({ fertig: true, mitCopilot: true });
  });
});
