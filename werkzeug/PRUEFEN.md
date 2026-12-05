# Prüfwerkzeug `#überprüfen`

**Für den Nutzer:** Im Chat `#überprüfen` schreiben. Claude prüft dann die Arbeit seit der letzten Prüfung vollständig, behebt Gefundenes sofort und meldet kurz, was behoben wurde, was erst in der Agentur prüfbar ist und wo deine Entscheidung nötig ist.
Varianten: `#überprüfen nur PDF`, `#überprüfen seit gestern`, `#überprüfen Auftrag für die Nacht`.

## Bausteine

| Teil | Datei | Aufgabe |
|---|---|---|
| Auslöser | `.claude/settings.json` + `.claude/hooks/ueberpruefen.mjs` | erkennt `#überprüfen` (auch `#ueberpruefen`, `#prüfen`) und startet die Skill |
| Ablauf | `.claude/skills/pruefen/SKILL.md` | Arbeitsplatz → Umfang → Skript → Abdeckungsmatrix mit Belegen → Fachregeln → Diff lesen → Screenshots ansehen → **sofort beheben + erneut prüfen** → HANDOFF-Abschnitt mit Prüfmarke → kurze Antwort |
| Regel | `CLAUDE.md` (Arbeitsregeln) | `#überprüfen` = Skill; Selbstprüfung vor jedem STOPP; Schutz-Tests nie abschwächen |
| Automatische Prüfung | `werkzeug/pruefen.mjs` | ca. 5 s, keine Abhängigkeiten; Bericht `out/pruefung/bericht.md`, Matrix-Gerüst `out/pruefung/matrix.md` |
| Selbsttest | `werkzeug/pruefen.test.mjs` | `node --test werkzeug/`: 19 Beispiel-Projekte mit eingebauten Lücken |
| Schutz-Test Rechnen | `src/shared/rechnen/invarianten.test.ts` | 1.500 Zufallsfassungen gegen eine unabhängige Referenzrechnung aus den Fachregeln; zufällige Bearbeitungsfolgen für den Sync |
| Schutz-Test Datenschutz | `src/main/copilot.datenschutz.test.ts` | protokolliert alles, was an Microsoft/Copilot geht: kein Kundenname, keine E-Mail/IBAN/Beträge, Unterlagen gelöscht, keine Websuche |

## Was `pruefen.mjs` prüft

- **A Grundlagen:** `npm test` (mit Anzahl und Namen roter Tests), `typecheck`, `build`, übersprungene Tests, Schutz-Tests vorhanden
- **B Git & Übergabe:** alles committet; gepusht (direkt beim Server, auch bei flachem Klon); letztes Übergabeprotokoll aktuell und mit Prompt; **Angaben im Protokoll stimmen** (Testanzahl, Version, genannte Dateien, Commits); vorläufige Entscheidungen lückenlos nummeriert
- **C Verdrahtung:** IPC-Kanäle in beide Richtungen verbunden; jede `Api`-Funktion wird in der Oberfläche aufgerufen; jede Code-Datei hängt an der App (nicht nur an Tests); Einführungsziele und -themen vorhanden; Hilfe-Bilder vorhanden; Mockups erreichbar; `mockup.css` echte Kopie
- **D Fachregeln & Sauberkeit:** Tests für Logik in `src/shared`; Rechenlogik außerhalb `src/shared`; **Bemerkung nie abgeschnitten (CSS)**; Copilot-Aufrufe nur im geprüften Code; `.only/.skip`, TODO, Debug-Ausgaben, `any`/`ts-ignore`, Zugangsdaten, englische UI-Texte
- **E Änderungen seit Basis** (Prüfmarke oder `--seit`): Logik ohne Test-Änderung, Oberfläche ohne neue Bilder (mit Liste zum Ansehen), HANDOFF nicht mitgeändert, neue Abhängigkeiten, geänderter Workflow, gelöschte Tests
- **F Auftrag:** zerlegt den Auftrag aus HANDOFF.md in Einzelpunkte → `out/pruefung/matrix.md`

Ausnahme an einer Fundstelle (nur Gruppe D): `// pruefen: ok <Grund>` in der Zeile oder darüber.
Optionen: `--schnell` (ohne Build), `--ohne-befehle` (nur statisch), `--seit <commit>`, `--auftrag "<Überschrift>"`, `--streng` (Warnungen = Fehler), `--json`.

## Gegenproben (die Prüfungen finden echte Fehler)
Die Schutz-Tests wurden mit absichtlich eingebauten Fehlern geprüft. Jeder dieser Fehler wurde erkannt:

| Eingebauter Fehler | erkannt von |
|---|---|
| „Einmalig“ zählt in die Monatssumme | Invarianten (4 Tests rot) |
| abgewählter Bereich zählt zum Gesamtbetrag | Invarianten (3 rot) |
| Rundung je Vertrag statt je Untergruppe | Invarianten (3 rot) |
| Sync spiegelt Verschieben zwischen Untergruppen nicht | Invarianten (1 rot) |
| Sync überschreibt eigene Werte in „Neu“ | Invarianten (1 rot) |
| Wertentwicklung fehlt im Gesamtvermögen | Invarianten (1 rot) |
| Dateiname der Unterlage geht an Microsoft | Datenschutz (2 rot) |
| Hilfe-Frage geht unbereinigt an Copilot | Datenschutz (2 rot) |

## Grenzen (ehrlich)
- Ob das **PDF** richtig aussieht, prüft die Skill über Screenshots und Augenschein. Das Skript liest keine PDFs, weil Electron dafür laufen muss.
- **Echtes Microsoft 365**, zwei PCs und der Windows-Installer sind nur in der Agentur prüfbar (`TESTS-AGENTUR.md`).
- Einige Prüfungen arbeiten mit Textmustern (Gruppe D). Fehlalarme werden im Werkzeug behoben, mit einem Selbsttest dazu. Sie werden nicht weggeklickt.
- Das Werkzeug wird auf Branch `claude/pruefwerkzeug` gepflegt. Fehlt es auf einem Arbeitsbranch, holt `#überprüfen` es dort ab (`git merge origin/claude/pruefwerkzeug`).
