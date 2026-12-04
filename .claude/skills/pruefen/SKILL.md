---
name: pruefen
description: Abschlussprüfung der eigenen Arbeit an der Vertragsübersicht-App, bevor eine Sitzung, ein Meilenstein oder ein Nacht-Auftrag als fertig gemeldet wird. Prüft Auftrag gegen Ergebnis (Abdeckungsmatrix mit Belegen), Fachregeln aus CLAUDE.md, Verdrahtung, Tests/Typprüfung/Build, Screenshots und die Wahrheit der Angaben in HANDOFF.md. Verwenden bei „/pruefen“, „prüf deine Arbeit“, „Selbstprüfung“, „ist alles fertig?“ und immer vor einem STOPP mit Freigabeliste.
---

# /pruefen – Abschlussprüfung

Ziel: Der Nutzer bekommt **keine Lücke und keinen Fehler** gemeldet, den Claude selbst hätte finden können.
Grundsatz: **Ohne Beleg gilt nichts als erledigt.** Ein Beleg ist eine Fundstelle (`datei:zeile`), ein Testname, ein Screenshot oder eine Befehlsausgabe aus *dieser* Prüfung, nicht aus der Erinnerung.

Argumente (optional): `$ARGUMENTS`, z. B. `--seit <commit>` (Stand vor der Sitzung), `schnell` (ohne Build), oder eine Auftragsquelle („Auftrag für die Nacht – Sitzung 32“).

## Schritt 0 – Rahmen festlegen (1 Minute)
1. Branch und Basis: `git rev-parse --abbrev-ref HEAD`. Basis = Commit vor Beginn der geprüften Arbeit. Ist sie nicht genannt, nimm den Vorgänger des ersten Commits dieser Sitzung (`<erster-commit>^`, aus `git log --oneline`) oder das letzte Übergabeprotokoll. Bei flachem Klon vorher `git fetch --depth=200 origin <branch>`.
2. **Auftragsquelle(n)** bestimmen, in dieser Reihenfolge:
   - die Nachricht(en) des Nutzers in dieser Sitzung,
   - der in HANDOFF.md genannte Auftrag („Auftrag für …“, „Als Nächstes“, „Weiter in dieser Reihenfolge“, „Prompt für den nächsten Chat“),
   - `PLAN.md` für den betroffenen Meilenstein, freigegebene Mockups in `mockups/` für die betroffenen Seiten.

## Schritt 1 – Automatische Prüfung
```
node werkzeug/pruefen.mjs --seit <basis>
```
(`--schnell` ohne Build, `--ohne-befehle` nur statisch, `--json` maschinenlesbar.) Bericht: `out/pruefung/bericht.md`.
- **❌ Fehler**: beheben, dann Skript erneut laufen lassen. Erst weiter, wenn es 0 Fehler meldet.
- **⚠️ Warnung**: jede einzeln bewerten: beheben **oder** in einem Satz begründen, warum sie hier in Ordnung ist (die Begründung kommt in den Bericht). Nie pauschal „Warnungen sind unkritisch“.
- Begründete Ausnahme direkt an der Fundstelle markieren: Kommentar `// pruefen: ok <Grund>` in derselben Zeile oder der Zeile darüber. Nur mit echtem Grund, nie um eine Warnung loszuwerden.
- Die Heuristiken können sich irren. Ein Fehlalarm ist kein Grund, das Skript stillschweigend zu ändern. Notiere ihn im Bericht unter „Prüfwerkzeug verbessern“.

## Schritt 2 – Abdeckungsmatrix (Kern der Prüfung)
Zerlege jede Auftragsquelle in **atomare Anforderungen**: ein Satz, eine prüfbare Sache. Aufzählungen mit „und“ werden getrennt. Auch Nebensätze zählen („auch später erreichbar über …“, „ohne Lizenz verständlicher Hinweis“, „Fortschritt gespeichert“).
Dann für **jede** Zeile:

| # | Anforderung (Quelle) | Status | Beleg | Lücke / Rest |
|---|---|---|---|---|
| 1 | … (HANDOFF „Auftrag …“ 2.3) | ✅ erledigt / 🟡 teilweise / ❌ offen / ⏸ bewusst verschoben | `src/…:123`, Test „…“, `mockups/bilder/…png` | … |

Regeln:
- Beleg selbst nachsehen (Datei öffnen, grep, Test laufen lassen). Für Oberflächen-Abläufe: Ist die Funktion **erreichbar** (Knopf/Menü vorhanden → Handler → `window.api…` → IPC → Hauptprozess)? Eine Funktion, die nur in `src/shared` oder `src/main` existiert, ist 🟡, nicht ✅.
- ⏸ nur mit Verweis auf eine Notiz in HANDOFF.md, die den Grund nennt (z. B. „braucht echtes Microsoft-Konto“).
- Jede „Vorläufige Entscheidung“ in HANDOFF.md, die eine Anforderung abwandelt, wird bei der Anforderung genannt.

## Schritt 3 – Fachregeln (CLAUDE.md)
Gehe die Liste „Fachregeln (verbindlich)“ durch. Für jede Regel, die der Diff berührt: kurz prüfen und Beleg nennen. Besonders:
- Beträge in ganzen Cent, `null` = leer; Rundung nur in `src/shared/rechnen` (Warnung „Rechenlogik“ aus Schritt 1 einbeziehen).
- „Einmalig“ nie in Monatssummen; Ersparnis nur, wenn „Ersparnis anzeigen“ an ist (App **und** PDF).
- Sync Aktuell → Neu: in Neu Gelöschtes nicht wieder anlegen; Schalter aus = nichts rückwirkend.
- Datenschutz: Copilot-Hilfe bekommt nie Kundendaten; vor KI-Import wird der Name entfernt; Unterlagen werden nicht gespeichert. Den **tatsächlichen Datenweg** bis zum `fetch`/Graph-Aufruf lesen, nicht nur die Funktionsnamen.
- UI-Texte deutsch, verständlich für unerfahrene Nutzer, Fehlermeldungen mit nächstem Schritt.

## Schritt 4 – Diff lesen (nicht überfliegen)
`git diff <basis>...HEAD -- src werkzeug .github` vollständig lesen. Je Datei auf Folgendes achten:
- Fehlerpfade: Was passiert offline, ohne Anmeldung, ohne Copilot-Lizenz, bei leerer Liste, bei abgebrochenem Dialog, bei Fehlern von Graph (401/403/429/Timeout)?
- Demo-Modus (`VTUE_DEMO`, `VTUE_MS_DEMO*`): Ist der neue Ablauf ohne Microsoft vorführbar?
- Zustand: Wird Gespeichertes beim nächsten Start korrekt und robust geladen (alte Daten ohne neues Feld)?
- Windows-Besonderheiten: Pfade, Dateinamen mit Umlauten, OneDrive-Ordner.
- Doppelte Logik, toter Code, vergessene Platzhalter, auskommentierte Blöcke.
Bei Bedarf zusätzlich die Skill `code-review` auf den Diff anwenden.

## Schritt 5 – Sehen statt glauben
Für jeden neuen oder geänderten Ablauf in der Oberfläche: `npm run screenshots` (bzw. den passenden Schritt) und die erzeugten PNGs **mit dem Read-Werkzeug ansehen**. Vergleiche sie mit dem freigegebenen Mockup derselben Seite (`mockups/bilder/`): Texte, Reihenfolge, Knöpfe, leere Zustände. Unterschiede sind entweder gewollt (in HANDOFF begründet) oder ein Fehler.

## Schritt 6 – Ehrlichkeit der Übergabe
- Jede Zahl und jede Behauptung im aktuellen Übergabeprotokoll stimmt (Testanzahl, Version, „gepusht“, „grün“, Dateinamen, Lauf-IDs). Das Skript prüft einiges, den Rest von Hand.
- Offene Punkte stehen **vollständig** im Protokoll, nicht nur im Chat.
- `git status` sauber, alles gepusht (Skript Gruppe B).

## Schritt 7 – Bericht
1. In HANDOFF.md einen Abschnitt `### Prüfung <Sitzung/Datum>` anhängen: Ergebniszeile des Skripts, Abdeckungsmatrix (kompakt), begründete Warnungen, offene Punkte.
2. Dem Nutzer im Chat **kurz und einfach** antworten (er liest auf dem iPad, ist kein Entwickler):
   - eine Ampelzeile: „Geprüft: X von Y Punkten erledigt, Z offen, 0 Fehler“
   - nur die offenen/teilweisen Punkte, je ein Satz, und was er tun oder entscheiden muss
   - was hier **nicht** prüfbar war (z. B. echtes Microsoft 365, zweiter PC, Windows-Installer) und wann es getestet wird
   - Rückfragen nur per Auswahl-Dialog (max. 4)
3. Nie „alles fertig“ schreiben, wenn die Matrix ein 🟡 oder ❌ enthält.

## Was diese Prüfung nicht ersetzt
Echte Tests in der Agentur (`TESTS-AGENTUR.md`, sobald vorhanden) und die Freigabe durch den Nutzer.
