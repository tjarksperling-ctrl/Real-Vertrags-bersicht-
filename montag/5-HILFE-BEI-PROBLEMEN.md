# Hilfe bei Problemen

**So gehen Sie vor:** Meldung oder Beobachtung in der linken Spalte suchen → rechts steht, was zu tun ist. Hilft nichts: weitermachen, in der Liste notieren und **Einstellungen → Hilfe → Diagnose kopieren** (enthält keine Kundendaten) an mich schicken. Die App kann ohne Microsoft-Anmeldung trotzdem genutzt werden – nur Outlook, Kalender und Copilot fehlen dann.

| Meldung / Beobachtung | Was tun |
|---|---|
| **„Der Computer wurde durch Windows geschützt“** beim Installieren | **Weitere Informationen → Trotzdem ausführen.** Die App ist noch nicht signiert. |
| Browser meldet **AADSTS65001** / „Zustimmung erforderlich“ / „Administratorgenehmigung erforderlich“ | Liste 1.6 letzter Schritt fehlt: Administratorzustimmung erteilen, dann erneut anmelden. |
| **AADSTS700016** („Anwendung nicht gefunden“) oder **AADSTS90002** | Anwendungs-ID oder Verzeichnis-ID falsch (vertauscht oder Tippfehler) → **Nummern prüfen / ändern …** (bzw. Einstellungen → Outlook) → mit Liste 1.4 vergleichen → **Übernehmen** → erneut anmelden. |
| **AADSTS7000218** oder **AADSTS50011** (Umleitungs-URI) | In Entra: Öffentliche Clientflows **Ja** und Umleitungs-URI `http://localhost` (Plattform *Mobil/Desktop*). |
| Anmeldung im Browser klappt, App merkt nichts | Browser-Fenster schließen, in der App **erneut anmelden**. Firewall/Virenschutz darf `localhost` nicht blockieren. |
| Ordner wird nicht gefunden | SharePoint im Browser → Ordner → **Synchronisieren** → warten, bis er im Explorer links unter dem Agenturnamen erscheint → **Erneut suchen**. Oder **Ordner selbst wählen …**. |
| PC 2 sieht die Änderungen von PC 1 nicht | Wolken-Symbol von OneDrive prüfen (angemeldet, nicht pausiert). Rechtsklick auf den Ordner → **Immer auf diesem Gerät beibehalten**. Einige Sekunden warten. |
| „Mit Unterlagen“ zeigt **„keine Lizenz Microsoft 365 Copilot“** | Normal ohne Lizenz – Verträge von Hand eintragen oder Lizenz zuweisen lassen, App neu starten. |
| KI-Import meldet **403 / keine Berechtigung** | Copilot-Rechte aus Liste 1.6 (letzte Tabellenzeile) fehlen oder ohne Administratorzustimmung. |
| Kalender-Häkchen ist grau | Nicht bei Microsoft angemeldet oder kein Fälligkeitsdatum gesetzt. |
| Meldung **„… konnte nicht in den Outlook-Kalender eingetragen werden“** | Recht `Calendars.ReadWrite` fehlt oder ohne Zustimmung → Liste 1.6. |
| Outlook-Versand schlägt fehl | Einstellungen → Outlook → abmelden und wieder anmelden. Postfach (Exchange Online) vorhanden? |
| Sonst etwas Unklares | **Einstellungen → Hilfe** (Suche oben) oder **Diagnose kopieren** und an den Entwickler schicken. |
| Assistent ist verschwunden / wurde mit „Später einrichten“ geschlossen | App schließen und neu starten – er erscheint wieder. Oder **Einstellungen → Hilfe → Einrichtung erneut starten**. |
| Nummern (IDs) falsch eingetippt | Im Assistenten erscheint unter der Fehlermeldung **Nummern prüfen / ändern …** → korrigieren → **Übernehmen** → erneut anmelden. Nach der Einrichtung: **Einstellungen → Outlook → Anwendungs-ID / Verzeichnis-ID ändern …** |
| Versehentlich „Nur auf diesem Computer“ als Ordner gewählt | **Einstellungen → Speicherort → SharePoint → Ordner wählen …** → „Vertragsübersicht“ der Agentur → **Speichern**. Nichts geht verloren. |
