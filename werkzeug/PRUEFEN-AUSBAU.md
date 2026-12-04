# Prüfwerkzeug – Stand und Ausbau-Plan

Vorarbeit vom 04.12.2026 (Branch `claude/pruefwerkzeug`). Ziel: Claude prüft seine Arbeit an der App vor jeder Fertigmeldung so, dass keine Lücken oder Fehler beim Nutzer ankommen.

## Was es schon gibt

| Teil | Datei | Aufgabe |
|---|---|---|
| Befehl `/pruefen` | `.claude/skills/pruefen/SKILL.md` | Ablauf der Abnahme: Auftrag in Einzelpunkte zerlegen → Abdeckungsmatrix mit Belegen → Fachregeln → Diff lesen → Screenshots ansehen → Ehrlichkeit des HANDOFF → Bericht (HANDOFF + kurz an Nutzer) |
| Automatische Prüfung | `werkzeug/pruefen.mjs` | ca. 3 s, keine Abhängigkeiten. Bericht in `out/pruefung/bericht.md` + `.json`, Exit 1 bei Fehlern |

Prüfungen in `pruefen.mjs`:
- **A Grundlagen:** `npm test` (mit Anzahl), `typecheck`, `build`, übersprungene Tests
- **B Git & Übergabe:** alles committet, alles gepusht, letztes Übergabeprotokoll mit „Prompt für den nächsten Chat“, **Angaben im Protokoll gegen die Wirklichkeit** (Testanzahl, Version, genannte Dateien), vorläufige Entscheidungen lückenlos nummeriert
- **C Verdrahtung:** jeder IPC-Kanal im Preload hat einen Empfänger im Hauptprozess; jede `window.api`-Funktion wird in der Oberfläche benutzt (**findet „gebaut, aber nicht eingebunden“**); Einführungsziele existieren (`data-tour` bzw. Selektor); Hilfe-Bilder existieren; Mockup-Index vollständig; `mockup.css` ist echte Kopie
- **D Fachregeln & Sauberkeit:** Logik in `src/shared` hat Tests; Rechenlogik außerhalb `src/shared` (Heuristik); Kundenname in KI-/Copilot-Code (Heuristik); `.only/.skip`, TODO, Debug-Ausgaben, `any`/`ts-ignore`, Zugangsdaten, englische UI-Texte
- **E Änderungen seit `--seit`:** geänderte Logik ohne Test-Änderung, Oberfläche geändert ohne neue Bilder, HANDOFF nicht mitgeändert

Ausnahmen: `// pruefen: ok <Grund>` in der Fundzeile oder darüber (nur Gruppe D).

## Erster Lauf auf `claude/funny-ptolemy-gyi46v` @ cbc1670 (mitten im Nacht-Auftrag Sitzung 32)
Echte Funde (erwartbar, weil die Nacht-Arbeit noch läuft, aber genau die Art Lücke, die das Werkzeug finden soll):
- `window.api.terminSetzen` / `terminLoeschen` / `diagnoseKopieren` / `msZugang` werden in der Oberfläche nie aufgerufen
- 16 Hilfe-Bilder `src/renderer/public/hilfe/*.jpg` fehlen
- HANDOFF nennt 211/211 Tests, tatsächlich 213/213
Wahrscheinliche Fehlalarme (zum Kalibrieren): Rundungen für KB/MB-Anzeige und Tagesdifferenz (`Desktop.tsx:66`, `KiImport.tsx:42`, `Speicherort.tsx:27`, `Start.tsx:36`), Kommentar in `copilot.ts:3`, 9 nicht verlinkte Mockup-Varianten.

## Ausbau morgen (Opus 5.5, maximale Stufe) – nach Nutzen sortiert

1. **Einbinden, damit es wirklich benutzt wird** (bewusst heute nicht gemacht, um den laufenden Nacht-Auftrag auf `funny-ptolemy` nicht zu stören):
   - Branch in den Arbeitsbranch übernehmen (nur neue Dateien → konfliktfrei).
   - `CLAUDE.md` Arbeitsregeln: „Vor jedem STOPP/jeder Fertigmeldung `/pruefen` ausführen; ohne 0 Fehler kein STOPP.“
   - `package.json`: Skript `"pruefen": "node werkzeug/pruefen.mjs"`.
   - Prüfen, ob ein **Stop-Hook** in `.claude/settings.json` sinnvoll ist (z. B. `pruefen.mjs --ohne-befehle` und bei Fehlern erinnern). Vorsicht: darf normale Rückfragen nicht blockieren.
   - Optional GitHub Actions: `pruefen.mjs --schnell` bei jedem Push auf `claude/**`.
2. **Fachregeln als Eigenschaftstests** (größter Hebel gegen Rechenfehler): zufällige Fassungen erzeugen und Invarianten prüfen: Gesamt = Σ aktive Bereiche, Bereich = Σ UG-Summen, „Einmalig“ nie im Monat, Vorteile/Jahr = Monat × 12, abgewählter Bereich zählt 0, `null` = 0. Ohne neue Abhängigkeit (eigener kleiner Zufallsgenerator mit festem Seed). Ort: `src/shared/rechnen/invarianten.test.ts`.
3. **Datenschutz als Test statt Heuristik:** `fetch`/Graph-Aufrufe in `copilot.ts` mocken und belegen, dass weder Kundenname noch Beträge den PC verlassen (Hilfe-Frage und KI-Import). Danach Heuristik D3 entfernen oder nur noch als Rückfallebene.
4. **PDF prüfen:** im Demo-Modus PDFs erzeugen (Aktuell/Neu/Beide, mit/ohne Ersparnis) und mit `@cantoo/pdf-lib` bzw. Text-Extraktion prüfen: Kopfzeile auf jeder Seite, lange Bemerkung vollständig, keine Ersparnis bei „aus“.
5. **Abdeckungsmatrix halbautomatisch:** `pruefen.mjs --auftrag "<Überschrift in HANDOFF>"` zieht die nummerierten Punkte des Auftrags als Matrix-Gerüst nach `out/pruefung/matrix.md`; Claude füllt nur Status + Beleg.
6. **Kalibrieren an der Geschichte:** Werkzeug gegen frühere Stände laufen lassen (z. B. `inspiring-bohr` M5b, `elegant-newton` M5a) und an „Bekannte Probleme“ in HANDOFF.md messen: Was hätte es gefunden, was nicht? Fehlalarme abstellen, fehlende Prüfungen ergänzen.
7. **Genauere Verdrahtungsprüfung:** Api-Namen aus dem Typ `Api` in `src/shared/api.ts` statt per Regex aus dem Preload; zusätzlich prüfen, dass jede Einstellungen-Seite im NAV und jedes Hilfethema eine Einführung/ein Bild hat.
8. **Selbsttest des Werkzeugs:** kleine Beispiel-Repos (Fixtures) mit absichtlich eingebauten Lücken; `node --test werkzeug/pruefen.test.mjs`.
9. **Screenshot-Abgleich:** Liste „Mockup ↔ App-Screenshot“ pflegen, damit Schritt 5 der Skill jedes Paar nebeneinander ansieht.
10. **Bericht für den Nutzer:** Kurzfassung für das iPad (eine Ampelzeile + offene Punkte), evtl. als PDF wie beim Stundenbericht.

## Prompt für morgen
> Lies `werkzeug/PRUEFEN-AUSBAU.md` und `.claude/skills/pruefen/SKILL.md` auf dem Branch `claude/pruefwerkzeug`. Übernimm den Branch in den aktuellen Arbeitsbranch der App (nur neue Dateien). Arbeite die Ausbau-Liste der Reihe nach ab und mach das Prüfwerkzeug exzellent: keine Lücke und kein Fehler soll beim Nutzer ankommen, Fehlalarme so wenig wie möglich. Lass das Werkzeug am Ende gegen den aktuellen App-Stand und mindestens einen alten Stand laufen und zeig mir das Ergebnis kurz und einfach. Rückfragen nur per Auswahl-Dialog.
