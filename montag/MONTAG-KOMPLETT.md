# Montag, 07.12.2026 – Übersicht

Dieses Heft führt Sie in **4 Checklisten** Schritt für Schritt von „nichts installiert“ bis „läuft auf allen PCs“. Arbeiten Sie die Listen **der Reihe nach** ab. Jede Liste endet mit einem Kasten „Weiter zu …“ – erst dann die nächste beginnen.

## Der Fahrplan (Ziel: 2 Stunden für 2 PCs, mit Wartezeiten und Puffer)

**Geführt mit Claude:** In einer Claude-Sitzung zu diesem Projekt einfach **#Montag** schreiben – Claude führt Schritt für Schritt durch, achtet auf die Uhr und beantwortet Fragen. Dieses Heft ist dieselbe Anleitung zum Abhaken.

| Uhr (ab Start) | Liste | Person A (Administrator) | Person B (parallel) |
|---|---|---|---|
| 0:00–0:10 | Start | Rollen klären, Material bereitlegen | PCs einschalten |
| 0:10–0:55 | **1 · Vorbereitung** | **zuerst 1.7 (Ordner anlegen)**, dann 1.1–1.6 bei Microsoft | ab Ordner fertig: an **beiden** PCs Liste 2.1–2.2 (OneDrive, Ordner holen, App installieren) |
| 0:55–1:25 | **2 · Einrichtung je PC** | Assistent (2.3–2.4) an PC 1 | Assistent an PC 2 (5 Min später starten) |
| 1:25–1:50 | **3 · Tests** | zuerst die Pflicht-Tests 3.1, 3.3, 3.4, 3.5 – der Rest nur, wenn Zeit ist | mit A zusammen |
| 1:50–2:00 | **4 · Abschluss** | Aufräumen, Ergebnis an den Entwickler | – |

Eingeplante Wartezeiten: Anmeldung mit Handy-Bestätigung (2–5 Min), Microsoft übernimmt die Rechte (bis 5 Min), OneDrive holt den Ordner (2–10 Min), Download (1–3 Min), Mails und Termine in Outlook (bis 2 Min).
- Liste 1 **vor Montag** erledigt → alles ist ca. 45 Min früher fertig.
- Nur **eine** Person → alles nacheinander, ca. 2½ Stunden.
- Mehr als 10 Min hinter dem Plan → Wahl-Tests (3.2, 3.7, 3.8) weglassen. Ein Problem dauert länger als 10 Min → notieren, **Diagnose kopieren**, weitermachen.
- Weitere PCs: je ca. 25–30 Min (Liste 2), auch an einem anderen Tag.

Am Ende des Hefts: **Hilfe bei Problemen** (Fehlermeldung → was tun).

## Was passiert hier eigentlich? (einfach erklärt)

- **Die App** („Vertragsübersicht“) ist ein ganz normales Windows-Programm. Sie wird einmal installiert und aktualisiert sich danach **von selbst** (sie fragt beim Start im Internet, ob es eine neuere Version gibt).
- **Microsoft 365 / Entra:** Damit die App E-Mails über Outlook senden und Termine eintragen darf, muss Microsoft die App einmal „kennen“. Das nennt man **App-Registrierung**. Man macht sie im Microsoft-Verwaltungsbereich **Entra** – so wie man einem neuen Mitarbeiter einen Ausweis ausstellt.
- **Die zwei Nummern (IDs):** Bei der App-Registrierung vergibt Microsoft zwei lange Nummern: die **Anwendungs-ID** (der „Ausweis“ der App) und die **Verzeichnis-ID** (die „Hausnummer“ Ihrer Agentur bei Microsoft). Diese tippen Sie am Montag einmal je PC in die App. Geheim sind sie nicht – es sind keine Passwörter.
- **Administratorzustimmung:** Ein Administrator bestätigt einmal für alle: „Diese App darf das.“ Ohne diesen Klick kommt beim Anmelden eine Fehlermeldung.
- **SharePoint-Ordner + OneDrive:** Alle Kunden liegen in **einem gemeinsamen Ordner** der Agentur (SharePoint = Ablage der Agentur im Internet). Das Programm **OneDrive** holt diesen Ordner auf jeden PC und gleicht Änderungen automatisch ab. So sehen alle dieselben Kunden – ganz ohne eigenen Server.
- **Copilot (KI) – heute noch nicht:** Die Agentur hat noch keine Lizenz „Microsoft 365 Copilot“. Deshalb wird die App heute **ohne KI** eingerichtet – alles außer „Unterlagen per KI einlesen“ funktioniert vollständig. Die KI wird später mit **Liste 6 · KI nachträglich aktivieren** eingeschaltet (ca. 20 Min, keine Neuinstallation).
- **SmartScreen-Warnung:** Windows warnt bei Programmen ohne gekaufte digitale Unterschrift („Zertifikat“). Die App hat noch keine – deshalb einmal **„Trotzdem ausführen“**. Das ist erwartet und kein Virus-Fund.

## Was Sie mitbringen bzw. bereitlegen

- [ ] Dieses Heft ausgedruckt, **Liste 2 einmal je PC** (z. B. 2 PCs = 2 Blätter), Liste 3 einmal.
- [ ] Kugelschreiber.
- [ ] Je Person: **E-Mail-Adresse und Passwort** des Agentur-Kontos und das **Handy** (für die Bestätigung per Authenticator-App/SMS).
- [ ] Zugang einer Person mit **Microsoft-365-Administrator**-Rechten (für Liste 1).
- [ ] Alle PCs: Windows 10 oder 11, Internet, Outlook-Postfach vorhanden.

## Download-Adresse der App

<https://github.com/tjarksperling-ctrl/vertragsuebersicht-updates/releases/latest>

Dort unter **Assets** die Datei **`Vertragsuebersicht-Setup-0.3.1.exe`** (oder höher) herunterladen. Kein GitHub-Konto nötig.

# Liste 1 · Vorbereitung (einmal für die ganze Agentur)

**Wer:** die Person mit dem Microsoft-365-Administrator-Konto. **Dauer:** ca. 45 Minuten (mit Wartezeiten). **Wo:** an einem beliebigen PC im Browser (Edge oder Chrome).
**Warum:** Hier wird Microsoft einmal gesagt, dass die App Outlook und den Kalender nutzen darf (Copilot/KI kommt später mit Liste 6), und der gemeinsame Ordner angelegt. Danach muss niemand mehr etwas bei Microsoft einstellen.

**Reihenfolge-Tipp:** Zuerst **1.7 (Ordner anlegen)** erledigen und Person B Bescheid geben – dann kann B an den PCs schon Liste 2.1–2.2 machen, während Sie hier weiterarbeiten.

Datum: ____________ · Erledigt von: ______________________

## 1.1 · Sind Sie Administrator?

- [ ] Im Browser <https://admin.microsoft.com> öffnen und mit dem eigenen Agentur-Konto anmelden.
- [ ] Sie sehen das **Microsoft 365 Admin Center** (Menü links mit „Benutzer“, „Abrechnung“ …)? → Sie sind Administrator, weiter mit 1.2.
- [ ] Sie sehen eine Fehlermeldung oder nur Ihr Postfach? → Sie sind **kein** Administrator. Die Person holen, die die Microsoft-Lizenzen verwaltet (oft der IT-Dienstleister) und diese Liste mit ihr machen.

Administrator: ______________________

## 1.2 · Copilot – entfällt heute

Die Agentur hat noch keine Lizenz „Microsoft 365 Copilot“. Heute wird **ohne KI** eingerichtet. Später: **Liste 6 · KI nachträglich aktivieren**.

## 1.3 · App bei Microsoft anmelden („App-Registrierung“)

Warum: Microsoft muss die App einmal kennen, sonst klappt die Anmeldung in der App nicht.

- [ ] <https://entra.microsoft.com> öffnen und als Administrator anmelden.
- [ ] Links **Identität → Anwendungen → App-Registrierungen** (ggf. erst auf „Anwendungen“ klicken, damit es aufklappt).
- [ ] Oben auf den Reiter **Alle Anwendungen** klicken. Gibt es schon **„Vertragsübersicht“**? → anklicken, weiter mit 1.4 (nur prüfen).
- [ ] Gibt es sie nicht: oben **+ Neue Registrierung** klicken und ausfüllen:
- [ ] Name: `Vertragsübersicht`
- [ ] Unterstützte Kontotypen: **Nur Konten in diesem Organisationsverzeichnis** (erste Auswahl, „einzelner Mandant“).
- [ ] Umleitungs-URI: links im Auswahlfeld **Öffentlicher Client/nativ (mobil und Desktop)** wählen, rechts eintippen: `http://localhost`
- [ ] Unten **Registrieren** klicken. Es öffnet sich die Seite **Übersicht** der neuen App.

## 1.4 · Die zwei Nummern aufschreiben

Warum: Diese Nummern tippen Sie am Montag auf jedem PC einmal in die App.

- [ ] Auf der Seite **Übersicht** der App „Vertragsübersicht“ stehen oben zwei lange Nummern (Form: `1a2b3c4d-....-....-....-............`).
- [ ] Neben jeder Nummer ist ein kleines **Kopier-Symbol**. Am sichersten: beide kopieren und sich selbst per E-Mail schicken (Betreff „IDs Vertragsübersicht“) – dann am Montag am PC aus der E-Mail einfügen statt abtippen.
- [ ] Zusätzlich hier abschreiben (deutlich, Ziffer 0 und Buchstabe O beachten):

Anwendungs-ID (Client): ____________________________________________

Verzeichnis-ID (Mandant): ____________________________________________

## 1.5 · „Öffentliche Clientflows“ einschalten

Warum: Damit sich die App ohne geheimes Passwort über den Browser anmelden darf.

- [ ] In der App „Vertragsübersicht“ links **Authentifizierung** klicken.
- [ ] Unter **Mobile Anwendungen und Desktopanwendungen** steht `http://localhost`. (Fehlt es: **Plattform hinzufügen → Mobile Anwendungen und Desktopanwendungen** → bei „Benutzerdefinierte Umleitungs-URIs“ `http://localhost` → **Konfigurieren**.)
- [ ] Ganz unten **Öffentliche Clientflows zulassen** auf **Ja** stellen.
- [ ] Oben/unten **Speichern** klicken.

## 1.6 · Rechte („API-Berechtigungen“) hinzufügen

Warum: Hier legen Sie fest, was die App im Namen der angemeldeten Person tun darf (Mail senden, Termin eintragen …). Die App kann nur das, was hier steht.

- [ ] Links **API-Berechtigungen** → **+ Berechtigung hinzufügen** → **Microsoft Graph** → **Delegierte Berechtigungen**.
- [ ] Oben im Suchfeld jeden Namen eintippen und das Kästchen anhaken. **Heute nur diese 6 Rechte** (die Copilot-Rechte kommen später mit Liste 6):

| Wofür | Name im Suchfeld eintippen und anhaken |
|---|---|
| Anmeldung | `User.Read` · `offline_access` |
| Outlook-Versand | `Mail.Send` · `Mail.ReadWrite` · `People.Read` |
| Kalender-Erinnerung (neu) | `Calendars.ReadWrite` |

- [ ] Unten **Berechtigungen hinzufügen** klicken. (Man kann das auch in mehreren Durchgängen machen.)
- [ ] Liste prüfen: alle Rechte aus der Tabelle stehen da (`User.Read` ist meist schon da).
- [ ] Oben **Administratorzustimmung für „…“ erteilen** klicken → **Ja**.
- [ ] Jetzt steht in der Spalte **Status** bei **jedem** Recht ein **grünes Häkchen „Gewährt für …“**. Fehlt eins: noch einmal „Administratorzustimmung erteilen“.

## 1.7 · Gemeinsamen Ordner in SharePoint anlegen

Warum: In diesem Ordner liegen später alle Kunden. Alle PCs holen ihn sich per OneDrive.

- [ ] Im Browser die **Team-Website der Agentur** in SharePoint öffnen (z. B. über <https://www.office.com> → App-Startfeld links oben → **SharePoint** → Website der Agentur).
- [ ] Links **Dokumente** → oben **+ Neu → Ordner** → Name: `Vertragsübersicht` → **Erstellen**.
- [ ] Prüfen, dass **alle**, die die App nutzen, Mitglied der Website sind (oben rechts „Mitglieder“) – dann dürfen sie den Ordner bearbeiten. Sonst: Ordner markieren → **Freigeben** → Personen eintragen → **Kann bearbeiten**.

Name der SharePoint-Website: ______________________

## 1.8 · Kurz-Check

- [ ] Es gibt die App-Registrierung „Vertragsübersicht“ mit grünen Häkchen bei allen Rechten.
- [ ] Die zwei Nummern sind aufgeschrieben bzw. per E-Mail verschickt.
- [ ] Der Ordner „Vertragsübersicht“ existiert in SharePoint.

**→ Weiter zu Liste 2 (für jeden PC ein eigenes Blatt).**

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

- [ ] Kurz warten („Lizenz wird geprüft …“). Es erscheint **„Keine Copilot-Lizenz – das ist in Ordnung“** (richtig so, die Lizenz fehlt noch).
- [ ] **Ohne KI weiter** klicken. Auch bei „Die Copilot-Lizenz ließ sich gerade nicht prüfen“: einfach **Ohne KI weiter**.

Die KI wird später mit Liste 6 eingeschaltet – ohne den Assistenten noch einmal durchzugehen.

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

- [ ] Die Zusammenfassung zeigt: angemeldet, Copilot-Hilfe aus, Ordner.
- [ ] **Einführung starten** klicken (empfohlen beim ersten PC, ca. 3 Minuten) – oder **Später**. Die Einführung lässt sich jederzeit unter **Einstellungen → Hilfe** starten.
- [ ] Die App lädt einmal kurz neu (wegen des Ordners). Das ist normal.

## 2.4 · Kurz-Check an diesem PC

- [ ] Unten links in der Seitenleiste steht **„SharePoint · alles gespeichert“**.
- [ ] **Einstellungen** (Zahnrad) → **Version und Updates**: Version **0.3.1** (oder höher).
- [ ] Ist das der zweite (oder weitere) PC: die Kunden der anderen PCs sind sichtbar.

Uhrzeit Ende: ________ · Auffälligkeiten: ______________________________________

**→ Nächsten PC mit einem neuen Blatt Liste 2 einrichten. Sind mindestens zwei PCs fertig: weiter zu Liste 3.**

# Liste 3 · Tests (zwei PCs zusammen)

**Wer:** zwei Personen, jede an einem eingerichteten PC (PC 1 und PC 2 aus Liste 2). **Dauer:** ca. 25 Minuten für die Pflicht-Tests (3.1, 3.3, 3.4, 3.5); die übrigen nur, wenn Zeit ist.
**Warum:** Erst wenn diese Tests klappen, wissen wir sicher, dass alles im Alltag funktioniert: gemeinsames Arbeiten, Outlook, Kalender und PDF. (Die KI wird später mit Liste 6 getestet.)
**So ausfüllen:** Kästchen abhaken, wenn es geklappt hat. Klappt etwas nicht: in die Zeile „Notiz“ kurz schreiben, was passiert ist, und **weitermachen** (nicht aufhalten lassen). Fehler sammle ich danach ein (Liste 4).

Datum: ____________ · PC 1: ______________ (Person ______________) · PC 2: ______________ (Person ______________)

## 3.1 · Gemeinsam arbeiten (Pflicht – das Wichtigste)

Warum: Prüft, ob beide PCs wirklich denselben Ordner nutzen.

- [ ] **PC 1:** Seitenleiste → **Neuer Kunde** → Name des Kunden: `Test Montag` → eine Vorlage wählen (egal welche) → anlegen.
- [ ] **PC 1:** im Bereich Versicherungen einen Vertrag eintragen, z. B. „Hausrat“, Beitrag 10,00 €, monatlich.
- [ ] **PC 2:** innerhalb von ca. 10–30 Sekunden erscheint der Kunde `Test Montag` mit dem Vertrag.
- [ ] **Beide gleichzeitig:** dieselbe Übersicht öffnen. PC 1 ändert den Beitrag von „Hausrat“, PC 2 legt einen zweiten Vertrag „Haftpflicht“ an.
- [ ] Nach kurzer Zeit sehen **beide** PCs **beide** Änderungen (nichts überschrieben).
- [ ] Unten links steht auf beiden PCs **„SharePoint · alles gespeichert“**.

Notiz: ______________________________________________

## 3.2 · Ohne Internet weiterarbeiten (wenn Zeit ist)

Warum: Prüft, dass bei WLAN-Ausfall nichts verloren geht.

- [ ] **PC 1:** WLAN ausschalten (unten rechts auf das WLAN-Symbol → WLAN aus) bzw. Netzwerkkabel ziehen.
- [ ] **PC 1:** einen Betrag ändern → unten links steht **„Offline – Änderungen warten“** (oder ähnlich).
- [ ] **PC 1:** WLAN wieder an → nach kurzer Zeit „alles gespeichert“.
- [ ] **PC 2:** sieht die Änderung.

Notiz: ______________________________________________

## 3.3 · PDF erstellen (Pflicht)

Warum: Das ist das, was der Kunde später in der Hand hält.

- [ ] **PC 1:** In der Übersicht `Test Montag` oben auf **PDF** klicken.
- [ ] Inhalt **Aktuell** → **PDF speichern** → PDF öffnet sich bzw. liegt im gewählten Ordner. Oben steht: Vertragsübersicht · Test Montag · Aktuell · Datum.
- [ ] Noch einmal mit **Beide** → das PDF hat erst „Aktuell“, dann „Neu“.
- [ ] In einen Vertrag eine **lange Bemerkung** (3–4 Zeilen) schreiben → PDF erneut → Bemerkung ist **vollständig** zu sehen.
- [ ] **Ersparnis anzeigen** an und aus probieren → Ersparnis steht nur im PDF, wenn „an“.

Notiz: ______________________________________________

## 3.4 · PDF per Outlook verschicken (Pflicht)

Warum: Prüft die Microsoft-Anmeldung und die Rechte aus Liste 1.

- [ ] **PC 1:** **PDF** → **Per E-Mail senden** wählen → als Empfänger die **eigene** E-Mail-Adresse.
- [ ] **Erstellen & senden** (bzw. **In Outlook öffnen** → in Outlook auf Senden).
- [ ] Die E-Mail kommt im eigenen Postfach an, mit PDF im Anhang, und das PDF lässt sich öffnen.

Notiz: ______________________________________________

## 3.5 · Aufgabe mit Kalender-Erinnerung (Pflicht)

Warum: Neue Funktion – die App trägt Aufgaben in den Outlook-Kalender ein (am Fälligkeitstag, 9:00–9:15 Uhr).

![Aufgabe mit Kalender-Häkchen](../mockups/bilder/app-m6-aufgabe-kalender.png)

- [ ] **PC 2:** Kundenakte `Test Montag` → **Neue Aufgabe** → Text „Test-Erinnerung“, Fällig: **Morgen**, Zuständig: sich selbst.
- [ ] Bei **Erinnerung** ist das Häkchen **In Outlook-Kalender** gesetzt (ist vorbelegt) → **Aufgabe anlegen**.
- [ ] Neben der Aufgabe erscheint das Kalender-Symbol „Outlook“.
- [ ] In **Outlook → Kalender** steht morgen um **9:00** der Termin.
- [ ] In der App bei der Aufgabe **Bearbeiten** → Fällig auf **übermorgen** ändern → **Speichern** → der Termin in Outlook wandert mit (ggf. Outlook kurz aktualisieren).
- [ ] Aufgabe auf **Erledigt** setzen → der Termin verschwindet aus Outlook.

Notiz: ______________________________________________

## 3.6 · Ohne KI: verständlicher Hinweis (wenn Zeit ist)

Warum: Ohne Copilot-Lizenz soll die App freundlich erklären, statt einen Fehler zu zeigen. (Der eigentliche KI-Test kommt in Liste 6.)

- [ ] Kundenakte `Test Montag` → **Mit Unterlagen starten** → es erscheint ein **verständlicher Hinweis** (keine Lizenz „Microsoft 365 Copilot“, Verträge von Hand eintragen).

Notiz: ______________________________________________

## 3.7 · Hilfe und Einführung (wenn Zeit ist)

- [ ] **Einstellungen → Hilfe**: Suche „PDF“ eintippen → passende Themen erscheinen.
- [ ] Ein Thema öffnen → **In der App zeigen** → die Stelle wird hervorgehoben, **Esc** schließt.

Notiz: ______________________________________________

## 3.8 · Update-Funktion (wenn Zeit ist)

Warum: Künftige Verbesserungen kommen automatisch. Das prüfen wir hier.

- [ ] **Einstellungen → Version und Updates** → **Nach Updates suchen** → „Sie haben die neueste Version“ (kein Fehler).
- [ ] Falls auf einem PC vorher schon eine ältere Testversion (0.1.0 / 0.2.0) lief: Hat sie sich von selbst auf die neueste Version aktualisiert, und sind die alten Kunden noch da? ☐ ja ☐ nein ☐ gab es nicht

Notiz: ______________________________________________

**Ergebnis:** ☐ alles geklappt ☐ kleine Auffälligkeiten (App nutzbar) ☐ etwas Wichtiges klappt nicht

**→ Weiter zu Liste 4.**

# Liste 4 · Abschluss – „Es läuft“

**Wer:** Sie. **Dauer:** ca. 10 Minuten.
**Warum:** Aufräumen, alle übrigen PCs anschließen und mir die Ergebnisse geben, damit ich Fehler beheben und die Nummern fest einbauen kann.

## 4.1 · Aufräumen

- [ ] Testkunden löschen: **Einstellungen → Datenschutz → Kunde endgültig löschen** → `Test Montag` wählen → bestätigen.
- [ ] Der Beispielkunde „Beispiel – Familie Muster“ (falls von der Einführung angelegt) darf bleiben oder genauso gelöscht werden.
- [ ] In Outlook prüfen: keine übrig gebliebenen Test-Termine („Test-Erinnerung“) – sonst von Hand löschen.
- [ ] Die Test-E-Mail mit dem PDF löschen.

## 4.2 · Alle weiteren PCs

- [ ] Für **jeden weiteren PC**, an dem die App laufen soll, ein neues Blatt **Liste 2** ausfüllen (ca. 25–30 Min je PC). Die Tests aus Liste 3 sind dort **nicht** nötig – es reicht der Kurz-Check 2.4.

Eingerichtete PCs insgesamt: ______

## 4.3 · Woran Sie erkennen, dass alles fertig ist

- [ ] Auf jedem PC startet die App über das Desktop-Symbol.
- [ ] Auf jedem PC steht unten links **„SharePoint · alles gespeichert“**.
- [ ] Ein Kunde, der an einem PC angelegt wird, ist auf allen anderen zu sehen.
- [ ] PDF und E-Mail über Outlook funktionieren.
- [ ] Liste 3 ist ohne wichtige Fehler durchgelaufen.

Wenn alle Kästchen abgehakt sind: **Die App ist eingeführt und kann ab sofort im Alltag genutzt werden.**

## 4.4 · Was Sie mir danach schicken

Warum: Damit ich die restlichen Kleinigkeiten erledige und die nächste Version (0.3.2) liefere. Diese kommt dann **automatisch** auf alle PCs – niemand muss etwas installieren.

- [ ] Die **zwei Nummern** (Anwendungs-ID und Verzeichnis-ID). Ich baue sie fest ein – dann muss bei neuen PCs niemand mehr etwas abtippen. (Keine Sorge: das sind keine Passwörter.)
- [ ] Ein Foto oder kurze Abschrift der **Notizen aus Liste 3** (nur, wo etwas nicht geklappt hat).
- [ ] Bei Fehlern: am betroffenen PC **Einstellungen → Hilfe → Diagnose kopieren** und den Text in die Nachricht einfügen. Er enthält **keine Kundendaten**.
- [ ] Wünsche und Auffälligkeiten aus dem Alltag (gern auch später gesammelt).

Am einfachsten: alles in einer neuen Sitzung mit mir in den Chat schreiben bzw. als Foto anhängen.

## 4.5 · Später: KI einschalten

Sobald die Agentur die Lizenz „Microsoft 365 Copilot“ hat: **Liste 6 · KI nachträglich aktivieren** (ca. 20 Min). Mit Claude geführt: **#KI** schreiben.

## 4.6 · Was danach automatisch passiert

- Neue Versionen lädt die App im Hintergrund. Unten in der Seitenleiste erscheint dann „Update bereit“ – es wird beim nächsten Start installiert (oder sofort mit **Jetzt neu starten**). Sonst müssen Sie nichts tun.
- Die Daten liegen im SharePoint-Ordner der Agentur (Microsoft 365, mit Papierkorb und Versionsverlauf). Bitte in diesem Ordner **nichts von Hand ändern oder löschen** (vor allem nicht den Unterordner `Vertragsuebersicht`).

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
| „Mit Unterlagen“ zeigt **„keine Lizenz Microsoft 365 Copilot“** | Normal ohne Lizenz – Verträge von Hand eintragen. Nach dem Kauf: Liste 6. |
| KI-Import meldet **403 / keine Berechtigung** | Copilot-Rechte aus Liste 6.2 fehlen oder ohne Administratorzustimmung (6.3). |
| Kalender-Häkchen ist grau | Nicht bei Microsoft angemeldet oder kein Fälligkeitsdatum gesetzt. |
| Meldung **„… konnte nicht in den Outlook-Kalender eingetragen werden“** | Recht `Calendars.ReadWrite` fehlt oder ohne Zustimmung → Liste 1.6. |
| Outlook-Versand schlägt fehl | Einstellungen → Outlook → abmelden und wieder anmelden. Postfach (Exchange Online) vorhanden? |
| Sonst etwas Unklares | **Einstellungen → Hilfe** (Suche oben) oder **Diagnose kopieren** und an den Entwickler schicken. |
| Assistent ist verschwunden / wurde mit „Später einrichten“ geschlossen | App schließen und neu starten – er erscheint wieder. Oder **Einstellungen → Hilfe → Einrichtung erneut starten**. |
| Nummern (IDs) falsch eingetippt | Im Assistenten erscheint unter der Fehlermeldung **Nummern prüfen / ändern …** → korrigieren → **Übernehmen** → erneut anmelden. Nach der Einrichtung: **Einstellungen → Outlook → Anwendungs-ID / Verzeichnis-ID ändern …** |
| Versehentlich „Nur auf diesem Computer“ als Ordner gewählt | **Einstellungen → Speicherort → SharePoint → Ordner wählen …** → „Vertragsübersicht“ der Agentur → **Speichern**. Nichts geht verloren. |

# Liste 6 · KI nachträglich aktivieren (wenn die Copilot-Lizenz da ist)

**Wann:** sobald die Agentur die Lizenz **„Microsoft 365 Copilot“** gekauft hat. Die App ist schon installiert und läuft – **keine Neuinstallation, kein neuer Assistent**.
**Wer:** die Person mit dem Administrator-Konto (6.1–6.3), danach jede Person mit Lizenz an ihrem PC (6.4–6.5). **Dauer:** ca. 20 Minuten, plus Wartezeit, bis Microsoft die Lizenz freischaltet (oft Minuten, manchmal einige Stunden).
**Mit Claude geführt:** in einer Claude-Sitzung zu diesem Projekt **#KI** schreiben.
**Was die KI kann:** Unterlagen (z. B. Versicherungsschein als PDF/Scan) einlesen und Verträge vorschlagen; Fragen in eigenen Worten in der Hilfe. Alles andere funktioniert auch ohne KI.

Datum: ____________ · Erledigt von: ______________________

## 6.1 · Lizenz den Personen zuweisen

- [ ] <https://admin.microsoft.com> → links **Benutzer → Aktive Benutzer** → Person anklicken → Reiter **Lizenzen und Apps**.
- [ ] Kästchen **Microsoft 365 Copilot** anhaken → **Änderungen speichern**. Für jede Person, die die KI nutzen soll.
- [ ] Hinweis: Das kostenlose „Copilot Chat“ reicht **nicht** – es muss „Microsoft 365 Copilot“ sein.

Personen mit Lizenz: ______________________

## 6.2 · Die Copilot-Rechte für die App hinzufügen

Warum: Die App durfte bisher nur Outlook und Kalender. Für die KI verlangt Microsoft weitere Rechte.

- [ ] <https://entra.microsoft.com> → **Identität → Anwendungen → App-Registrierungen** → **Alle Anwendungen** → **Vertragsübersicht**.
- [ ] Links **API-Berechtigungen** → **+ Berechtigung hinzufügen** → **Microsoft Graph** → **Delegierte Berechtigungen**.
- [ ] Im Suchfeld jeden Namen eintippen und anhaken – **diese 8 Rechte**:

| Wofür | Name im Suchfeld eintippen und anhaken |
|---|---|
| Unterlage kurz im eigenen OneDrive ablegen | `Files.ReadWrite` |
| Copilot (Microsoft verlangt alle) | `Sites.Read.All` · `Mail.Read` · `People.Read.All` · `OnlineMeetingTranscript.Read.All` · `Chat.Read` · `ChannelMessage.Read.All` · `ExternalItem.Read.All` |

- [ ] Unten **Berechtigungen hinzufügen** klicken.

Die App nutzt davon nur, was Copilot zum Auswerten der hochgeladenen Unterlage braucht; Microsoft verlangt aber die vollständige Liste.

## 6.3 · Zustimmung erteilen

- [ ] Oben **Administratorzustimmung für „…“ erteilen** → **Ja**.
- [ ] In der Spalte **Status** steht jetzt bei **allen 14 Rechten** ein grünes Häkchen „Gewährt für …“.

## 6.4 · In der App einschalten (an jedem PC mit Lizenz)

- [ ] App öffnen → **Einstellungen** (Zahnrad) → **Hilfe** → Kasten **Mit Copilot verbinden** → **Lizenz prüfen**.
- [ ] Erfolg: das Copilot-Fragefeld erscheint in der Hilfe.
- [ ] Meldung „… nicht freigeschaltet“: Microsoft hat die Lizenz noch nicht aktiviert → später (in 1–2 Stunden, spätestens am nächsten Tag) noch einmal **Lizenz prüfen**. App vorher einmal schließen und neu öffnen.

## 6.5 · KI testen

- [ ] Kundenakte eines Testkunden (z. B. `Test KI` neu anlegen) → **Mit Unterlagen starten** → ein Beispiel-PDF eines Versicherungsscheins wählen.
- [ ] Beim ersten Mal kann sich der Browser öffnen und um Zustimmung bitten → **Akzeptieren**.
- [ ] Nach einer Weile schlägt die App Verträge vor (Sparte, Beitrag …) → übernehmen.
- [ ] **Neuer Kunde** → **Mit Unterlagen (KI)** → das Einlese-Fenster öffnet sich.
- [ ] **Einstellungen → Hilfe** → im Fragefeld „Wie verschicke ich ein PDF?“ → sinnvolle Antwort.
- [ ] Testkunden löschen: **Einstellungen → Datenschutz → Kunde endgültig löschen**.

## 6.6 · Wenn etwas nicht klappt

| Meldung | Was tun |
|---|---|
| „keine Lizenz Microsoft 365 Copilot“ | 6.1 prüfen; Microsoft braucht bis zu einigen Stunden. App neu starten, erneut **Lizenz prüfen**. |
| **403** / „keine Berechtigung“ / AADSTS65001 | 6.2 oder 6.3 fehlt (grüne Häkchen bei allen Rechten?). |
| Einlesen dauert sehr lange oder bricht ab | Kleinere/klarere PDF probieren; **Diagnose kopieren** (Einstellungen → Hilfe) und an den Entwickler schicken. |

Die Copilot-Schnittstelle ist bei Microsoft noch eine Vorschau (beta). Ändert Microsoft etwas, kommt die Anpassung per Update automatisch.
