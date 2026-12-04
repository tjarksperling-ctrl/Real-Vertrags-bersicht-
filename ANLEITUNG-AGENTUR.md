# Vertragsübersicht in der Agentur einrichten

Für **zwei Personen ohne Vorkenntnisse**, zusammen **höchstens 1 Stunde** am Montag.
Teil A wird **vorher** erledigt (am besten von der Person mit dem Microsoft-365-Administratorkonto, ca. 20 Minuten).
Druckfassung mit Bildern und Häkchen-Kästchen: `ANLEITUNG-AGENTUR.pdf` (erzeugt mit `node werkzeug/anleitung-pdf.mjs`).

---

## Teil A – Vorher erledigen (vor Montag)

### A1 · Wer ist Microsoft-365-Administrator?

- [ ] Im Browser <https://admin.microsoft.com> öffnen und mit dem eigenen Agentur-Konto anmelden.
- [ ] Klappt das und erscheint das **Microsoft 365 Admin Center**, sind Sie Administrator. Sonst: die Person fragen, die die Lizenzen der Agentur bezahlt (oft der IT-Dienstleister).
- [ ] Name der Administrator-Person hier notieren: ____________________

### A2 · App bei Microsoft registrieren (Entra ID)

Genaue Schritte mit allen Feldern: `ANLEITUNG-MICROSOFT.md`, Abschnitte 1–3. Kurzfassung:

- [ ] <https://entra.microsoft.com> → **App-Registrierungen** → gibt es schon **„Vertragsübersicht“**? Dann nur prüfen, sonst **Neue Registrierung** (einzelner Mandant, Umleitungs-URI *Öffentlicher Client* `http://localhost`).
- [ ] **Authentifizierung** → **Öffentliche Clientflows zulassen: Ja** → Speichern.
- [ ] **API-Berechtigungen** → alle Rechte aus der Tabelle in `ANLEITUNG-MICROSOFT.md` hinzufügen. **Neu seit Version 0.3.0:** `Calendars.ReadWrite` (Erinnerung im Outlook-Kalender).
- [ ] **Administratorzustimmung für „Agentur …“ erteilen** → Ja. Bei **jedem** Recht steht danach ein grünes Häkchen „Gewährt“ (Graph, Outlook, Kalender, Copilot).

### A3 · Die zwei Nummern (IDs) heraussuchen

- [ ] In der App-Registrierung auf **Übersicht**: **Anwendungs-ID (Client)** und **Verzeichnis-ID (Mandant)** kopieren.
- [ ] Beide Nummern an den Entwickler schicken. Er baut sie fest in die App ein – dann muss am Montag **niemand** etwas abtippen.
- [ ] Falls das nicht mehr rechtzeitig klappt: Nummern ausgedruckt bereitlegen. Der Assistent zeigt dann ein Eingabefeld (Notlösung).

### A4 · Gemeinsamen Ordner in SharePoint anlegen

- [ ] Die Team-Website der Agentur in SharePoint öffnen → **Dokumente** → **Neu → Ordner** → Name `Vertragsübersicht`.
- [ ] Ordner für **beide Personen** mit **Bearbeiten** freigeben (Mitglieder der Team-Website haben das meist schon).
- [ ] Prüfen, dass auf beiden PCs das **OneDrive-Programm** angemeldet ist (Wolken-Symbol unten rechts in der Taskleiste).

### A5 · Copilot-Lizenzen klären

- [ ] Im Admin Center → **Abrechnung → Lizenzen**: Gibt es **„Microsoft 365 Copilot“**? Wer hat eine zugewiesen?
- [ ] Ohne diese Lizenz funktioniert die App **vollständig** – nur „Mit Unterlagen“ (KI-Import) und die Copilot-Hilfe fehlen. Das kostenlose „Copilot Chat“ reicht dafür nicht.

### A6 · Für Montag bereitlegen

- [ ] Beide PCs mit Windows 10/11, Internet, eigenem Agentur-Konto (E-Mail + Passwort griffbereit, ggf. Handy für die Bestätigung).
- [ ] Download-Link (öffentlich, ohne GitHub-Anmeldung): <https://github.com/tjarksperling-ctrl/vertragsuebersicht-updates/releases/latest>
- [ ] Ein Beispiel-PDF eines Versicherungsscheins (für den Test „Mit Unterlagen“, nur mit Copilot-Lizenz).
- [ ] Diese Anleitung und `TESTS-AGENTUR.pdf` (zweimal) ausgedruckt.

---

## Teil B – Montag (60 Minuten, PC 1 und PC 2)

### 0–10 Min · Installation an PC 1

- [ ] Download-Link öffnen → unter **Assets** auf **`Vertragsuebersicht-Setup-0.3.0.exe`** klicken → herunterladen.
- [ ] Datei öffnen. Erscheint **„Der Computer wurde durch Windows geschützt“**: **Weitere Informationen → Trotzdem ausführen** (die App ist noch nicht signiert).
- [ ] Installation mit **Weiter** durchklicken → **Fertigstellen**. Die App startet.

### 10–20 Min · Einrichtung an PC 1 (Assistent)

Der Assistent erscheint beim ersten Start von selbst (später: **Einstellungen → Hilfe → Einrichtung erneut starten**).

![Willkommen](mockups/bilder/app-m6-einrichtung-willkommen.png)

- [ ] **Willkommen** → **Los geht’s**.
- [ ] **Anmelden** → **Mit Microsoft anmelden** → im Browser E-Mail und Passwort der Agentur → bei „Berechtigungen angefordert“ **Akzeptieren** → Browser schließen.

![Anmelden](mockups/bilder/app-m6-einrichtung-anmelden.png)

- [ ] Nur falls ein Feld für **Anwendungs-ID / Verzeichnis-ID** erscheint: die zwei Nummern aus A3 eintragen → **Übernehmen** → erneut anmelden.
- [ ] **Copilot**: Mit Lizenz **Mit Copilot-Hilfe einrichten** wählen → **Mit Copilot weiter**; ohne Lizenz einfach **Ohne KI weiter** – beides ist in Ordnung.
- [ ] **Ihre Daten** → Name und E-Mail prüfen, **Kurzname** z. B. „Anna M.“ → **Weiter**.

![Ihre Daten](mockups/bilder/app-m6-einrichtung-daten.png)

- [ ] **Gemeinsamer Ordner** → den vorgeschlagenen Ordner **„Vertragsübersicht“** anklicken → **Weiter**. Fehlt er: Kasten „Ordner fehlt“ befolgen (SharePoint im Browser → Ordner → **Synchronisieren**) → **Erneut suchen**.

![Gemeinsamer Ordner](mockups/bilder/app-m6-einrichtung-ordner.png)

- [ ] **Fertig** → **Einführung starten** (oder später). Die Einführung zeigt in 12 Schritten direkt in der App, wo alles ist.

### 20–35 Min · PC 2 (Installation + Einrichtung)

- [ ] An PC 2 genau dieselben Schritte wie 0–20 Min, mit dem **eigenen** Konto und **demselben** Ordner.
- [ ] Prüfen: In der Seitenleiste unten steht **„SharePoint · alles gespeichert“**, und PC 2 sieht die Kunden von PC 1.

### 35–55 Min · Kurzer Testablauf (beide zusammen)

Die ausführliche Liste mit Ergebnisfeldern steht in `TESTS-AGENTUR.md`. Mindestens:

- [ ] PC 1: **Neuer Kunde** „Test Montag“ → Übersicht anlegen → einen Vertrag eintragen. PC 2 sieht ihn nach wenigen Sekunden.
- [ ] PC 2: Aufgabe mit Datum anlegen, Häkchen **In Outlook-Kalender** → Termin erscheint im Outlook-Kalender.

![Kalender-Erinnerung](mockups/bilder/app-m6-aufgabe-kalender.png)

- [ ] PC 1: **PDF** erstellen → **Per Outlook senden** an die eigene Adresse → E-Mail mit PDF kommt an.
- [ ] Nur mit Copilot-Lizenz: Kundenakte → **Mit Unterlagen starten** → Beispiel-PDF → Verträge werden vorgeschlagen.
- [ ] Am Ende den Testkunden löschen (Kundenakte → … → Löschen).

### 55–60 Min · Abschluss

- [ ] Fragen und Auffälligkeiten in `TESTS-AGENTUR.md` notieren.
- [ ] Bei Fehlern: **Einstellungen → Hilfe → Diagnose kopieren** und den Text an den Entwickler schicken (enthält keine Kundendaten).

---

## Teil C – Wenn etwas nicht klappt

| Meldung / Beobachtung | Was tun |
|---|---|
| **„Der Computer wurde durch Windows geschützt“** beim Installieren | **Weitere Informationen → Trotzdem ausführen.** Die App ist noch nicht signiert. |
| Browser meldet **AADSTS65001** / „Zustimmung erforderlich“ / „Administratorgenehmigung erforderlich“ | Teil A2 letzter Schritt fehlt: Administratorzustimmung erteilen, dann erneut anmelden. |
| **AADSTS700016** („Anwendung nicht gefunden“) oder **AADSTS90002** | Anwendungs-ID oder Verzeichnis-ID falsch → Einstellungen → Outlook → Nummern prüfen (bei eingebauten Nummern: Entwickler fragen). |
| **AADSTS7000218** oder **AADSTS50011** (Umleitungs-URI) | In Entra: Öffentliche Clientflows **Ja** und Umleitungs-URI `http://localhost` (Plattform *Mobil/Desktop*). |
| Anmeldung im Browser klappt, App merkt nichts | Browser-Fenster schließen, in der App **erneut anmelden**. Firewall/Virenschutz darf `localhost` nicht blockieren. |
| Ordner wird nicht gefunden | SharePoint im Browser → Ordner → **Synchronisieren** → warten, bis er im Explorer links unter dem Agenturnamen erscheint → **Erneut suchen**. Oder **Ordner selbst wählen …**. |
| PC 2 sieht die Änderungen von PC 1 nicht | Wolken-Symbol von OneDrive prüfen (angemeldet, nicht pausiert). Rechtsklick auf den Ordner → **Immer auf diesem Gerät beibehalten**. Einige Sekunden warten. |
| „Mit Unterlagen“ zeigt **„keine Lizenz Microsoft 365 Copilot“** | Normal ohne Lizenz – Verträge von Hand eintragen oder Lizenz zuweisen lassen, App neu starten. |
| KI-Import meldet **403 / keine Berechtigung** | Copilot-Rechte aus `ANLEITUNG-MICROSOFT.md` (letzte Tabellenzeile) fehlen oder ohne Administratorzustimmung. |
| Kalender-Häkchen ist grau | Nicht bei Microsoft angemeldet oder kein Fälligkeitsdatum gesetzt. |
| Meldung **„… konnte nicht in den Outlook-Kalender eingetragen werden“** | Recht `Calendars.ReadWrite` fehlt oder ohne Zustimmung → Teil A2. |
| Outlook-Versand schlägt fehl | Einstellungen → Outlook → abmelden und wieder anmelden. Postfach (Exchange Online) vorhanden? |
| Sonst etwas Unklares | **Einstellungen → Hilfe** (Suche oben) oder **Diagnose kopieren** und an den Entwickler schicken. |
