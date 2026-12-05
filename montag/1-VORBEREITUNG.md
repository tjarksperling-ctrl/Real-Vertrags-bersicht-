# Liste 1 · Vorbereitung (einmal für die ganze Agentur)

**Wer:** die Person mit dem Microsoft-365-Administrator-Konto. **Dauer:** ca. 45 Minuten (mit Wartezeiten). **Wo:** an einem beliebigen PC im Browser (Edge oder Chrome).
**Warum:** Hier wird Microsoft einmal gesagt, dass die App Outlook, Kalender und Copilot nutzen darf, und der gemeinsame Ordner angelegt. Danach muss niemand mehr etwas bei Microsoft einstellen.

**Reihenfolge-Tipp:** Zuerst **1.7 (Ordner anlegen)** erledigen und Person B Bescheid geben – dann kann B an den PCs schon Liste 2.1–2.2 machen, während Sie hier weiterarbeiten.

Datum: ____________ · Erledigt von: ______________________

## 1.1 · Sind Sie Administrator?

- [ ] Im Browser <https://admin.microsoft.com> öffnen und mit dem eigenen Agentur-Konto anmelden.
- [ ] Sie sehen das **Microsoft 365 Admin Center** (Menü links mit „Benutzer“, „Abrechnung“ …)? → Sie sind Administrator, weiter mit 1.2.
- [ ] Sie sehen eine Fehlermeldung oder nur Ihr Postfach? → Sie sind **kein** Administrator. Die Person holen, die die Microsoft-Lizenzen verwaltet (oft der IT-Dienstleister) und diese Liste mit ihr machen.

Administrator: ______________________

## 1.2 · Copilot-Lizenzen nachsehen

Warum: Damit Sie wissen, an welchem PC der Copilot-Test (Liste 3) gemacht wird.

- [ ] Im Admin Center links **Abrechnung → Lizenzen** öffnen.
- [ ] Steht dort **„Microsoft 365 Copilot“**? Auf den Namen klicken → wem ist sie zugewiesen?

Person(en) mit Copilot-Lizenz: ______________________

(Nur „Copilot Chat“ oder „Microsoft 365 Copilot Chat“ reicht **nicht** – dann einfach den Copilot-Test in Liste 3 überspringen.)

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
- [ ] Oben im Suchfeld jeden Namen eintippen und das Kästchen anhaken. **Alle diese 14 Rechte** (wer keinen Copilot nutzt, kann die letzte Gruppe weglassen):

| Wofür | Name im Suchfeld eintippen und anhaken |
|---|---|
| Anmeldung | `User.Read` · `offline_access` |
| Outlook-Versand | `Mail.Send` · `Mail.ReadWrite` · `People.Read` |
| Kalender-Erinnerung (neu) | `Calendars.ReadWrite` |
| KI: Unterlage kurz ablegen | `Files.ReadWrite` |
| KI: Copilot (Microsoft verlangt alle) | `Sites.Read.All` · `Mail.Read` · `People.Read.All` · `OnlineMeetingTranscript.Read.All` · `Chat.Read` · `ChannelMessage.Read.All` · `ExternalItem.Read.All` |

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
