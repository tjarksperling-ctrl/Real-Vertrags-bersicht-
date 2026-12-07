# Montag – Schritte für die geführte Einrichtung mit Claude (#Montag)

Grundlage für den Skill `montag` (`.claude/skills/montag/SKILL.md`). Jeder Schritt: **Tun** (was), **Wo** (wo man es findet), **Fertig, wenn** (woran man Erfolg erkennt), **Falls** (typische Probleme). Ausführliche Fassung zum Ausdrucken: `MONTAG-KOMPLETT.pdf`.

Rollen: **A** = Person mit Microsoft-365-Administrator-Konto (meist der Nutzer selbst). **B** = Kollegin/Kollege am zweiten PC. Mit nur einer Person: alles nacheinander, Ziel dann 2½ h.

## Zeitplan (2 Stunden, 2 PCs, mit Wartezeiten und Puffer)

| Block | Uhr (ab Start) | A macht | B macht parallel | Prüfpunkt |
|---|---|---|---|---|
| S · Start | 0:00–0:10 | Schritte S1–S3 | Kaffee holen, PCs einschalten | – |
| V · Vorbereitung | 0:10–0:55 | V1–V9 (Microsoft/SharePoint) | ab V2: P1–P3 an **beiden** PCs (OneDrive, Ordner holen, App installieren) | bei 0:55 sollte V9 fertig sein |
| E · Einrichtung | 0:55–1:25 | E1–E7 an PC 1 | E1–E7 an PC 2 (5 Min später starten) | bei 1:25 zeigen beide „SharePoint · alles gespeichert“ |
| T · Tests | 1:25–1:50 | T1–T5 (Pflicht), dann Wahl-Tests | mit A zusammen | bei 1:50 Pflicht-Tests fertig |
| Z · Abschluss | 1:50–2:00 | Z1–Z4 | – | fertig |

Wartezeiten, die eingeplant sind: Anmeldung mit Handy-Bestätigung (2–5 Min), Microsoft übernimmt Rechte (bis 5 Min), OneDrive holt den Ordner (2–10 Min), Download (1–3 Min), Termine/Mails in Outlook (bis 2 Min).
Wurde Block V schon vorher erledigt: alles rückt 45 Min nach vorn.
Liegt man an einem Prüfpunkt **mehr als 10 Min zurück**: Wahl-Tests streichen; ein Problem, das länger als **10 Min** dauert, notieren und weitermachen (Diagnose an den Entwickler).

---

## Block S · Start

### S1 · Klären, wer was macht
- **Tun:** Festlegen: Wer ist A (Administrator), wer B? Wie viele PCs heute? Wurde Block V (Microsoft-Vorbereitung) schon erledigt? **Copilot/KI: heute nicht** – die Agentur hat noch keine Lizenz „Microsoft 365 Copilot“; die KI kommt später mit Block K (#KI).
- **Fertig, wenn:** Rollen und PC-Anzahl stehen fest.

### S2 · Material bereitlegen
- **Tun:** Je Person: E-Mail + Passwort des Agentur-Kontos, Handy für die Bestätigung. Heft `MONTAG-KOMPLETT.pdf` (optional ausgedruckt).
- **Fertig, wenn:** alles liegt bereit.

### S3 · Internet und Windows prüfen
- **Tun:** Auf jedem PC im Browser eine Seite öffnen (Internet da?). Windows 10 oder 11.
- **Wo:** Windows-Version: Start → „winver“ eintippen → Enter.
- **Fertig, wenn:** Internet geht, Windows 10/11.

---

## Block V · Vorbereitung (A, einmal für die Agentur) – Heft Liste 1

### V1 · Administrator-Zugang prüfen
- **Tun:** Im Browser <https://admin.microsoft.com> öffnen, mit dem eigenen Agentur-Konto anmelden.
- **Fertig, wenn:** das **Microsoft 365 Admin Center** erscheint (links Menü „Benutzer“, „Abrechnung“).
- **Falls:** Fehlermeldung/kein Zugriff → kein Administrator. Den IT-Dienstleister anrufen; ohne Administrator geht Block V nicht. Bis dahin: P1–P3 schon machen.

### V2 · Gemeinsamen Ordner in SharePoint anlegen (zuerst – damit B parallel loslegen kann)
- **Tun:** SharePoint-Website der Agentur öffnen → **Dokumente** → **+ Neu → Ordner** → Name `Vertragsübersicht` → **Erstellen**.
- **Wo:** <https://www.office.com> → links oben das Punkte-Raster (App-Startfeld) → **SharePoint** → Website der Agentur (meist unter „Häufig besucht“ oder „Gefolgt“).
- **Fertig, wenn:** der Ordner „Vertragsübersicht“ in „Dokumente“ steht.
- **Falls:** keine Team-Website vorhanden → im Admin Center unter **Teams & Gruppen → Aktive Teams & Gruppen** eine Microsoft-365-Gruppe anlegen (erzeugt eine Website) – oder den IT-Dienstleister fragen. Kostet ca. 10 Min.
- **Danach B Bescheid geben:** B kann jetzt P1–P3 machen.

### V3 · Alle Nutzer dürfen den Ordner bearbeiten
- **Tun:** Prüfen, ob alle, die die App nutzen, **Mitglied** der Website sind.
- **Wo:** auf der SharePoint-Website oben rechts „Mitglieder“ (oder Zahnrad → Websiteberechtigungen).
- **Fertig, wenn:** alle als Mitglied (nicht nur „Besucher“) eingetragen sind.
- **Falls:** jemand fehlt → **Mitglieder hinzufügen** bzw. Ordner markieren → **Freigeben** → Person → **Kann bearbeiten**.

### V4 · Copilot – entfällt heute
- Keine Lizenz „Microsoft 365 Copilot“ vorhanden → überspringen. Später Block K.

### V5 · App bei Microsoft registrieren
- **Tun:** Neue App-Registrierung „Vertragsübersicht“ anlegen (oder vorhandene öffnen).
- **Wo:** <https://entra.microsoft.com> → links **Identität → Anwendungen → App-Registrierungen** → Reiter **Alle Anwendungen**. Gibt es „Vertragsübersicht“ → anklicken. Sonst **+ Neue Registrierung**: Name `Vertragsübersicht` · Kontotypen **Nur Konten in diesem Organisationsverzeichnis** · Umleitungs-URI: Auswahl **Öffentlicher Client/nativ (mobil und Desktop)**, Wert `http://localhost` → **Registrieren**.
- **Fertig, wenn:** die Seite **Übersicht** der App offen ist.
- **Falls:** Menüpunkt nicht zu finden → oben im Suchfeld „App-Registrierungen“ eintippen.

### V6 · Die zwei Nummern sichern
- **Tun:** **Anwendungs-ID (Client)** und **Verzeichnis-ID (Mandant)** kopieren (Kopier-Symbol neben der Nummer) und sich selbst per E-Mail schicken (Betreff „IDs Vertragsübersicht“). Zusätzlich auf Papier.
- **Wo:** App-Registrierung → **Übersicht**, oben unter „Zusammenfassung“.
- **Fertig, wenn:** die E-Mail mit beiden Nummern ist da.
- **Hinweis:** keine Passwörter, nicht geheim. Gern auch in den Chat schreiben – dann baut der Entwickler sie später fest ein.

### V7 · Öffentliche Clientflows einschalten
- **Tun:** **Öffentliche Clientflows zulassen: Ja** → **Speichern**. Prüfen, dass `http://localhost` als Umleitungs-URI eingetragen ist.
- **Wo:** App-Registrierung → links **Authentifizierung** → ganz unten.
- **Fertig, wenn:** gespeichert, `http://localhost` steht unter „Mobile Anwendungen und Desktopanwendungen“.
- **Falls:** `http://localhost` fehlt → **Plattform hinzufügen → Mobile Anwendungen und Desktopanwendungen** → Feld „Benutzerdefinierte Umleitungs-URIs“ → `http://localhost` → **Konfigurieren**.

### V8 · Rechte hinzufügen (heute 6 Stück, ohne Copilot)
- **Tun:** Delegierte Berechtigungen hinzufügen: `User.Read`, `offline_access`, `Mail.Send`, `Mail.ReadWrite`, `People.Read`, `Calendars.ReadWrite`. (`Files.ReadWrite` und die Copilot-Rechte kommen erst mit Block K.)
- **Wo:** App-Registrierung → **API-Berechtigungen** → **+ Berechtigung hinzufügen** → **Microsoft Graph** → **Delegierte Berechtigungen** → oben im Suchfeld den Namen eintippen → Kästchen anhaken → (nächsten Namen suchen …) → **Berechtigungen hinzufügen**.
- **Fertig, wenn:** alle in der Liste stehen (`User.Read` ist meist schon da).

### V9 · Administratorzustimmung erteilen
- **Tun:** **Administratorzustimmung für „…“ erteilen** → **Ja**.
- **Wo:** API-Berechtigungen, über der Liste.
- **Fertig, wenn:** in der Spalte **Status** überall ein grünes Häkchen „Gewährt für …“.
- **Falls:** Knopf grau → Konto hat nicht genug Rechte (braucht „Globaler Administrator“ oder „Administrator für privilegierte Rollen“). Häkchen fehlen → Seite neu laden, ggf. noch einmal erteilen. Microsoft braucht danach **bis zu 5 Min**.

---

## Block P · PCs vorbereiten (B, parallel zu V5–V9, an jedem PC) – Heft Liste 2.1–2.2

### P1 · OneDrive läuft
- **Tun:** Prüfen, ob OneDrive mit dem **Agentur-Konto** angemeldet ist.
- **Wo:** Taskleiste unten rechts **Wolken-Symbol** (evtl. hinter dem Pfeil **^**). Draufklicken → oben steht das Konto.
- **Fertig, wenn:** Wolke da, kein rotes Kreuz, nicht „angehalten“, Agentur-Konto.
- **Falls:** keine Wolke → Start → „OneDrive“ → öffnen → anmelden. Nur privates Konto → Zahnrad → Einstellungen → Konto → **Konto hinzufügen**.

### P2 · Den gemeinsamen Ordner auf den PC holen
- **Voraussetzung:** V2 erledigt.
- **Tun:** Ordner „Vertragsübersicht“ in SharePoint öffnen → oben **Synchronisieren** (oder „Verknüpfung zu ‚Meine Dateien‘ hinzufügen“) → Browser-Frage „OneDrive öffnen?“ → **Öffnen**.
- **Wo:** SharePoint-Website → Dokumente → Ordner anklicken, sodass man „drin“ ist.
- **Fertig, wenn:** im Windows-Explorer links ein Eintrag mit dem **Agentur-Namen** (Gebäude-Symbol) und darin „Vertragsübersicht“ steht. Dauer: 2–10 Min.
- **Empfohlen:** Rechtsklick auf den Ordner → **Immer auf diesem Gerät beibehalten**.

### P3 · App herunterladen und installieren
- **Tun:** Setup laden und ausführen.
- **Wo:** <https://github.com/tjarksperling-ctrl/vertragsuebersicht-updates/releases/latest> → nach unten zu **Assets** → `Vertragsuebersicht-Setup-0.3.1.exe` (oder höher).
- **Fertig, wenn:** die App startet und der Assistent „Willkommen“ zeigt. **Den Assistenten dann offen lassen** (oder App schließen) bis Block E – er braucht die Nummern aus V6 und die Rechte aus V9.
- **Falls:** blaues Fenster „Der Computer wurde durch Windows geschützt“ → **Weitere Informationen → Trotzdem ausführen** (App noch ohne gekaufte Signatur, erwartet). Virenschutz blockiert → Datei zulassen. Admin-Rechte sind **nicht** nötig.

---

## Block E · Einrichtungs-Assistent (je PC, jede Person mit eigenem Konto) – Heft Liste 2.3–2.4

### E1 · Willkommen
- **Tun:** **Los geht’s** klicken. Nicht „Später einrichten“ (sonst kommt der Assistent beim nächsten Start wieder).
- **Falls:** Assistent ist zu → App neu starten, oder Einstellungen (Zahnrad) → **Hilfe → Einrichtung erneut starten**.

### E2 · Nummern eintragen
- **Tun:** Im Kasten **Anwendungs-ID (Client)** und **Verzeichnis-ID (Mandant)** aus der E-Mail (V6) einfügen (Strg+V) → **Übernehmen**. Nicht vertauschen.
- **Fertig, wenn:** der Kasten verschwindet und der Knopf **Mit Microsoft anmelden** aktiv ist.
- **Falls:** „Bitte beide IDs vollständig eintragen“ → Leerzeichen/fehlende Zeichen; Format 8-4-4-4-12 Zeichen.

### E3 · Bei Microsoft anmelden
- **Tun:** **Mit Microsoft anmelden** → Browser öffnet sich → **eigenes** Agentur-Konto, Passwort, Handy-Bestätigung → ggf. **Akzeptieren** → Browser-Tab schließen.
- **Fertig, wenn:** in der App „**Angemeldet als** …“ steht → **Weiter**.
- **Falls:** AADSTS65001 → V9 fehlt/noch nicht wirksam (5 Min warten, erneut). AADSTS700016/90002 → Nummern falsch → in der Meldung **Nummern prüfen / ändern …**. AADSTS7000218/50011 → V7. Browser fertig, App merkt nichts → Tab schließen, erneut auf „Mit Microsoft anmelden“. Klappt es nach 10 Min nicht: **Ohne Anmeldung weiter** (später unter Einstellungen → Outlook) und notieren.

### E4 · Copilot (heute ohne KI)
- **Tun:** Warten („Lizenz wird geprüft …“). Es erscheint „Keine Copilot-Lizenz – das ist in Ordnung“ → **Ohne KI weiter**. Auch bei „ließ sich gerade nicht prüfen“ → **Ohne KI weiter**.
- **Hinweis:** Die KI wird später ohne erneuten Assistenten eingeschaltet (Block K).

### E5 · Ihre Daten
- **Tun:** Name und E-Mail prüfen, **Kurzname** im Format „Vorname N.“ → **Weiter**.

### E6 · Gemeinsamer Ordner
- **Tun:** den gefundenen Ordner **„Vertragsübersicht“** der Agentur anklicken → **Weiter**. Nicht „Nur auf diesem Computer“, nicht „persönlicher OneDrive“.
- **Falls:** nicht gefunden → P2 prüfen, warten → **Erneut suchen**; sonst **Ordner selbst wählen …** → im Explorer links unter dem Agentur-Namen → „Vertragsübersicht“.

### E7 · Fertig und Kurz-Check
- **Tun:** **Einführung starten** (empfohlen am ersten PC, ca. 5 Min) oder **Später**. Die App lädt einmal neu.
- **Fertig, wenn:** unten links **„SharePoint · alles gespeichert“**; Einstellungen → **Version und Updates** zeigt 0.3.1 oder höher.
- **Am zweiten PC zusätzlich:** Kunden von PC 1 (z. B. „Beispiel – Familie Muster“) sind sichtbar.

---

## Block T · Tests (beide zusammen) – Heft Liste 3

Pflicht: T1–T5. Wahl (nur wenn Zeit): T6–T9.

### T1 · Gemeinsam arbeiten (Pflicht)
- **Tun:** PC 1: **Neuer Kunde** → `Test Montag` → Vorlage wählen → anlegen → Vertrag „Hausrat“ 10,00 € monatlich. PC 2 wartet.
- **Fertig, wenn:** PC 2 sieht den Kunden nach 10–60 Sek.
- **Falls:** nichts nach 2 Min → OneDrive-Wolke auf beiden PCs prüfen (nicht angehalten), unten links in der App Status lesen.

### T2 · Gleichzeitig ändern (Pflicht)
- **Tun:** Beide öffnen `Test Montag`. PC 1 ändert den Hausrat-Beitrag, PC 2 legt „Haftpflicht“ an.
- **Fertig, wenn:** nach kurzer Zeit beide Änderungen auf beiden PCs.

### T3 · PDF (Pflicht)
- **Tun:** PC 1: Übersicht `Test Montag` → oben **PDF** → **Beide** → **PDF speichern** → öffnen.
- **Fertig, wenn:** Kopfzeile mit Kunde, Fassung, Datum; Aktuell, dann Neu.

### T4 · E-Mail über Outlook (Pflicht)
- **Tun:** **PDF** → **Per E-Mail senden** → Empfänger: eigene Adresse → **Erstellen & senden** (bzw. **In Outlook öffnen** → Senden).
- **Fertig, wenn:** Mail mit PDF-Anhang kommt an (bis 2 Min).
- **Falls:** Fehler → Einstellungen → Outlook → **Abmelden**, wieder anmelden; Rechte V8/V9 prüfen.

### T5 · Kalender-Erinnerung (Pflicht)
- **Tun:** PC 2: Kundenakte `Test Montag` → **Neue Aufgabe** → „Test-Erinnerung“, Fällig **Morgen**, Zuständig: sich selbst, Häkchen **In Outlook-Kalender** (vorbelegt) → **Aufgabe anlegen**.
- **Fertig, wenn:** in Outlook → Kalender morgen 9:00–9:15 der Termin. Danach Aufgabe auf **Erledigt** → Termin verschwindet.
- **Falls:** Häkchen grau → nicht angemeldet oder kein Datum. Meldung „konnte nicht … eingetragen werden“ → `Calendars.ReadWrite` fehlt (V8/V9).

### T6 · Hinweis ohne KI (Wahl)
- **Tun:** Kundenakte `Test Montag` → **Mit Unterlagen starten**.
- **Fertig, wenn:** ein verständlicher Hinweis erscheint (keine Lizenz, Verträge von Hand eintragen) – kein Fehler.

### T7 · Ohne Internet (Wahl)
- **Tun:** PC 1 WLAN aus → Betrag ändern → Anzeige „Offline – Änderungen warten“ → WLAN an.
- **Fertig, wenn:** „alles gespeichert“ und PC 2 sieht die Änderung.

### T8 · Hilfe (Wahl)
- **Tun:** Einstellungen → **Hilfe** → „PDF“ suchen → Thema → **In der App zeigen**; Esc schließt.

### T9 · Updates (Wahl)
- **Tun:** Einstellungen → **Version und Updates** → **Nach Updates suchen**.
- **Fertig, wenn:** „Sie haben die neueste Version“.

---

## Block Z · Abschluss – Heft Liste 4

### Z1 · Aufräumen
- **Tun:** Einstellungen → **Datenschutz → Kunde endgültig löschen** → `Test Montag`. Test-Termin und Test-Mail in Outlook löschen. „Beispiel – Familie Muster“ darf bleiben.

### Z2 · Weitere PCs
- **Tun:** Für jeden weiteren PC P1–P3 und E1–E7 (ca. 25–30 Min je PC, später möglich).

### Z3 · Fertig-Check
- **Fertig, wenn:** auf jedem PC „SharePoint · alles gespeichert“, Kunde von PC 1 auf PC 2 sichtbar, PDF und Outlook-Mail gingen.

### Z4 · Ergebnis an den Entwickler
- **Tun:** Zusammenfassung (wird von Claude erstellt): was geklappt hat, offene Probleme mit Diagnose-Text (Einstellungen → Hilfe → **Diagnose kopieren**, ohne Kundendaten), die zwei Nummern (zum festen Einbau in der nächsten Version). Hinweis: KI später mit **#KI** (Block K).

---

## Block K · KI nachträglich aktivieren (später, mit „#KI“) – Heft Liste 6

Voraussetzung: Die Agentur hat „Microsoft 365 Copilot“ gekauft. Dauer ca. 20 Min + Wartezeit, bis Microsoft die Lizenz freischaltet (Minuten bis einige Stunden). Keine Neuinstallation, kein Assistent.

### K1 · Lizenz zuweisen
- **Tun:** Jeder Person, die die KI nutzen soll, „Microsoft 365 Copilot“ zuweisen.
- **Wo:** <https://admin.microsoft.com> → **Benutzer → Aktive Benutzer** → Person → **Lizenzen und Apps** → Kästchen **Microsoft 365 Copilot** → **Änderungen speichern**.
- **Falls:** nur „Copilot Chat“ sichtbar → reicht nicht, richtige Lizenz kaufen.

### K2 · Copilot-Rechte hinzufügen (8 Stück)
- **Tun:** `Files.ReadWrite`, `Sites.Read.All`, `Mail.Read`, `People.Read.All`, `OnlineMeetingTranscript.Read.All`, `Chat.Read`, `ChannelMessage.Read.All`, `ExternalItem.Read.All`.
- **Wo:** <https://entra.microsoft.com> → App-Registrierungen → **Vertragsübersicht** → **API-Berechtigungen** → **+ Berechtigung hinzufügen** → **Microsoft Graph** → **Delegierte Berechtigungen** → suchen, anhaken → **Berechtigungen hinzufügen**.

### K3 · Zustimmung erteilen
- **Tun:** **Administratorzustimmung für „…“ erteilen** → **Ja**.
- **Fertig, wenn:** alle 14 Rechte grünes Häkchen „Gewährt“.

### K4 · In der App einschalten (je PC mit Lizenz)
- **Tun:** App → **Einstellungen → Hilfe** → **Mit Copilot verbinden** → **Lizenz prüfen**.
- **Fertig, wenn:** das Copilot-Fragefeld erscheint.
- **Falls:** „nicht freigeschaltet“ → Microsoft braucht noch; App neu starten, in 1–2 h erneut prüfen (spätestens am nächsten Tag).

### K5 · KI testen
- **Tun:** Testkunde `Test KI` → **Mit Unterlagen starten** → Beispiel-PDF eines Versicherungsscheins. Beim ersten Mal ggf. Browser-Zustimmung → **Akzeptieren**. Danach **Neuer Kunde → Mit Unterlagen (KI)** und in der Hilfe eine Frage stellen. Testkunden löschen.
- **Fertig, wenn:** Verträge werden vorgeschlagen, Hilfe antwortet.
- **Falls:** 403/AADSTS65001 → K2/K3. Dauert sehr lange → kleinere PDF, **Diagnose kopieren** an den Entwickler.
