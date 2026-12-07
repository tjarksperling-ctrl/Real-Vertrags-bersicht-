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
