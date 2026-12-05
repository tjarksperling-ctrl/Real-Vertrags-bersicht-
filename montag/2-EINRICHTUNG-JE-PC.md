# Liste 2 · Installation und Einrichtung (ein Blatt je PC)

**Wer:** die Person, die später an diesem PC arbeitet (mit ihrem **eigenen** Agentur-Konto). **Dauer:** ca. 25–30 Minuten je PC (davon 2.1–2.2 ca. 15 Min, kann schon während Liste 1 laufen; 2.3–2.4 ca. 15 Min, erst wenn Liste 1 fertig ist).
**Warum:** Jeder PC braucht die App, muss den gemeinsamen Ordner haben und die Person muss sich einmal bei Microsoft anmelden.
**Voraussetzung:** Liste 1 ist fertig. Die zwei Nummern (IDs) liegen bereit.

PC / Raum: ______________________ · Person: ______________________ · Uhrzeit Start: ________

## 2.1 · Gemeinsamen Ordner auf diesen PC holen (OneDrive)

Warum: Die App sucht im nächsten Schritt nach diesem Ordner. Ist er schon da, findet sie ihn sofort.

- [ ] Unten rechts in der Taskleiste das **Wolken-Symbol (OneDrive)** suchen (evtl. hinter dem kleinen Pfeil **^**). Ist es da und **ohne** rotes Kreuz/Pause? → OneDrive läuft.
- [ ] Keine Wolke? Start-Menü → „OneDrive“ eintippen → öffnen → mit dem **Agentur-Konto** anmelden → durchklicken.
- [ ] Im Browser die SharePoint-Website der Agentur → **Dokumente** öffnen (wie in Liste 1.7).
- [ ] Den Ordner **„Vertragsübersicht“** öffnen (einmal anklicken, sodass man „im“ Ordner ist).
- [ ] Oben in der Leiste **Synchronisieren** klicken. Fragt der Browser „OneDrive öffnen?“ → **Öffnen**. (Steht dort statt „Synchronisieren“ nur „Verknüpfung zu ‚Meine Dateien‘ hinzufügen“: das geht auch.)
- [ ] Den Windows-**Explorer** öffnen (gelber Ordner in der Taskleiste). Links erscheint nach kurzer Zeit ein Eintrag mit dem **Namen der Agentur** (Gebäude-Symbol) und darin „Vertragsübersicht“.
- [ ] Empfohlen: Rechtsklick auf „Vertragsübersicht“ → **Immer auf diesem Gerät beibehalten**. (Dann klappt es auch ohne Internet.)

## 2.2 · App herunterladen und installieren

- [ ] Im Browser öffnen: <https://github.com/tjarksperling-ctrl/vertragsuebersicht-updates/releases/latest>
- [ ] Etwas nach unten zu **Assets** scrollen → **`Vertragsuebersicht-Setup-0.3.1.exe`** anklicken (Version kann höher sein). Download abwarten.
- [ ] Die heruntergeladene Datei öffnen (oben rechts im Browser bei den Downloads oder im Ordner „Downloads“).
- [ ] Erscheint ein blaues Fenster **„Der Computer wurde durch Windows geschützt“**: auf **Weitere Informationen** klicken → **Trotzdem ausführen**. (Erwartet – siehe Übersicht „SmartScreen“.)
- [ ] Im Installationsprogramm alles so lassen und **Weiter / Installieren** klicken. Administrator-Rechte sind **nicht** nötig.
- [ ] **Fertigstellen** – die App startet von selbst. Auf dem Desktop liegt jetzt ein Symbol „Vertragsübersicht“.

War die App auf diesem PC schon einmal installiert (Testversion)? Dann einfach über die alte Version installieren – nichts geht verloren.

## 2.3 · Einrichtungs-Assistent

Der Assistent erscheint beim ersten Start von selbst. Oben sehen Sie die Schritte als Punkte. „Später einrichten“ bitte **nicht** klicken (sonst kommt er beim nächsten Start einfach wieder).

![Willkommen](../mockups/bilder/app-m6-einrichtung-willkommen.png)

- [ ] **Willkommen:** auf **Los geht’s** klicken.

**Schritt „Mit Microsoft anmelden“:**

![Anmelden – mit Feld für die zwei Nummern](../mockups/bilder/app-m6-einrichtung-anmelden-ids.png)

- [ ] Es erscheint ein Kasten mit den Feldern **Anwendungs-ID (Client)** und **Verzeichnis-ID (Mandant)** (erwartet, weil die Nummern noch nicht fest eingebaut sind).
- [ ] Die zwei Nummern aus Liste 1.4 eintragen (am besten aus der E-Mail kopieren und mit Strg+V einfügen). **Nicht vertauschen.**
- [ ] **Übernehmen** klicken.
- [ ] Jetzt **Mit Microsoft anmelden** klicken. Der Browser öffnet sich.
- [ ] Im Browser das **eigene** Agentur-Konto wählen bzw. E-Mail + Passwort eingeben, ggf. am Handy bestätigen.
- [ ] Erscheint **„Angeforderte Berechtigungen“**: **Akzeptieren**. (Erscheint es nicht, ist das auch richtig – die Zustimmung kam schon vom Administrator.)
- [ ] Der Browser meldet „Anmeldung abgeschlossen“ o. Ä. → Browser-Tab schließen und zurück zur App.
- [ ] In der App steht **„Angemeldet als …“** mit Ihrem Namen → **Weiter**.

Kommt eine Fehlermeldung mit **AADSTS…**? → Nummer notieren und hinten unter „Hilfe bei Problemen“ nachsehen. Meist sind die zwei Nummern vertauscht oder falsch: dann unter der Meldung auf **Nummern prüfen / ändern …** klicken, korrigieren, **Übernehmen**, erneut anmelden.

**Schritt „Copilot“:**

- [ ] Kurz warten („Lizenz wird geprüft …“).
- [ ] **Mit Lizenz:** „Mit Copilot-Hilfe einrichten“ ist ausgewählt → **Mit Copilot weiter**.
- [ ] **Ohne Lizenz:** „Keine Copilot-Lizenz – das ist in Ordnung“ → **Ohne KI weiter**.
- [ ] Erscheint „Die Copilot-Lizenz ließ sich gerade nicht prüfen“: einmal **Erneut prüfen**, sonst **Ohne KI weiter** (lässt sich später nachholen).

Ergebnis: ☐ mit Copilot ☐ ohne Copilot

**Schritt „Ihre Daten“:**

![Ihre Daten](../mockups/bilder/app-m6-einrichtung-daten.png)

- [ ] Name und E-Mail sind schon ausgefüllt (aus Microsoft) – prüfen.
- [ ] **Kurzname** prüfen, Form „Vorname N.“, z. B. „Anna M.“. So sehen die Kollegen, wer etwas geändert hat. → **Weiter**.

**Schritt „Gemeinsamer Ordner“:**

![Gemeinsamer Ordner](../mockups/bilder/app-m6-einrichtung-ordner.png)

- [ ] Die App zeigt den gefundenen Ordner **„Vertragsübersicht“** der Agentur → **anklicken** (er wird markiert) → **Weiter**.
- [ ] **Nicht** „Nur auf diesem Computer“ und **nicht** „persönlicher OneDrive“ wählen – sonst sehen die anderen die Kunden nicht.
- [ ] Wird er nicht gefunden: Schritt 2.1 prüfen, ein paar Sekunden warten → **Erneut suchen**. Hilft das nicht: **Ordner selbst wählen …** → im Explorer links unter dem Agentur-Namen „Vertragsübersicht“ wählen.

**Schritt „Fertig“:**

- [ ] Die Zusammenfassung zeigt: angemeldet, Copilot (an/aus), Ordner.
- [ ] **Einführung starten** klicken (empfohlen beim ersten PC, ca. 3 Minuten) – oder **Später**. Die Einführung lässt sich jederzeit unter **Einstellungen → Hilfe** starten.
- [ ] Die App lädt einmal kurz neu (wegen des Ordners). Das ist normal.

## 2.4 · Kurz-Check an diesem PC

- [ ] Unten links in der Seitenleiste steht **„SharePoint · alles gespeichert“**.
- [ ] **Einstellungen** (Zahnrad) → **Version und Updates**: Version **0.3.1** (oder höher).
- [ ] Ist das der zweite (oder weitere) PC: die Kunden der anderen PCs sind sichtbar.

Uhrzeit Ende: ________ · Auffälligkeiten: ______________________________________

**→ Nächsten PC mit einem neuen Blatt Liste 2 einrichten. Sind mindestens zwei PCs fertig: weiter zu Liste 3.**
