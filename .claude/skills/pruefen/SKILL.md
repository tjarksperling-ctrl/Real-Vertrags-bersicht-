---
name: pruefen
description: Abschlussprüfung der Arbeit an der Vertragsübersicht-App – startet, wenn der Nutzer „#überprüfen“ (auch #ueberpruefen, #prüfen) schreibt, sowie vor jedem STOPP, jeder Fertigmeldung und jeder Freigabeliste. Prüft Auftrag gegen Ergebnis mit Belegen, Fachregeln, Verdrahtung, Tests/Build, Screenshots und die Wahrheit von HANDOFF.md – und behebt Gefundenes sofort, bis nichts mehr offen ist.
---

# #überprüfen – Abschlussprüfung mit sofortiger Behebung

**Ziel:** Beim Nutzer kommt keine Lücke und kein Fehler an, den Claude selbst hätte finden und beheben können.
**Grundsätze**
1. **Ohne Beleg gilt nichts als erledigt.** Beleg = Fundstelle `datei:zeile`, Testname, Screenshot oder Befehlsausgabe *aus dieser Prüfung*, nie aus der Erinnerung oder aus HANDOFF.md.
2. **Gefundenes wird sofort behoben** (Wunsch des Nutzers, 05.12.2026): Fehler, Lücken, fehlende Teile, Tests, Doku, falsche Angaben. Nicht nur melden. Danach erneut prüfen. Ausnahmen stehen in Schritt 7.
3. **Ehrlich berichten:** Was nicht prüfbar war, steht im Bericht. Nie „alles fertig“, solange etwas offen ist.

Text nach `#überprüfen` grenzt den Umfang ein (z. B. „#überprüfen nur PDF“, „#überprüfen seit gestern“). `$ARGUMENTS` kann `--seit <commit>` oder einen Auftragstitel enthalten.

---

## Schritt 0 – Arbeitsplatz (2 Minuten)
1. **Repo:** `tjarksperling-ctrl/Real-Vertrags-bersicht-`. Ist es nicht in der Sitzung: `add_repo` und klonen.
2. **Arbeitsbranch:** der Branch aus dem neuesten „Prompt für den nächsten Chat“ in HANDOFF.md. Im Zweifel der neueste `claude/*`-Branch (`git ls-remote --heads origin`, Commit-Datum). Auschecken mit genügend Verlauf: `git fetch --depth=300 origin <branch>`.
3. **Andere Sitzung aktiv?** `list_sessions` (mine): Läuft gerade eine Sitzung „Vertragsübersicht …“ auf demselben Branch (Status working), dann **nicht gleichzeitig ändern**. Per Auswahl-Rückfrage klären: „Nach deren Ende prüfen und beheben“ / „Jetzt nur prüfen, Behebung danach“ / „Trotzdem jetzt (Risiko Konflikte)“.
4. **Werkzeug vorhanden?** Fehlt `werkzeug/pruefen.mjs`: `git fetch origin claude/pruefwerkzeug && git merge --no-edit origin/claude/pruefwerkzeug`. Das bringt nur Werkzeug-Dateien, Tests und eine Zeile in CLAUDE.md mit. Bei einem Konflikt in CLAUDE.md beide Fassungen behalten.
5. **Abhängigkeiten:** `npm ci`. Scheitert der Electron-Download: `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci`. Dann gehen keine Screenshots, das kommt in den Bericht.

## Schritt 1 – Umfang festlegen
- **Basis** (Stand vor der zu prüfenden Arbeit): Das Skript nimmt automatisch die letzte Prüfmarke `<!-- pruefung: bis=<commit> -->` aus HANDOFF.md. Gibt es keine, wähle den Commit vor der ersten Sitzung seit der letzten Freigabe durch den Nutzer (`git log --format='%h %ci %s'`, HANDOFF-Überschriften „Freigabe“, „Übergabeprotokoll“). Ist das unklar: per Auswahl-Rückfrage mit 2–3 konkreten Vorschlägen (Datum + Commit-Titel).
- **Auftragsquellen:** (a) Nachrichten des Nutzers in dieser Sitzung, (b) Auftrag/„Weiter“/„Als Nächstes“/„Prompt für den nächsten Chat“ in HANDOFF.md seit der Basis, (c) `PLAN.md` des Meilensteins, (d) freigegebene Mockups (`mockups/`, `mockups/bilder/`), (e) Freigabe-Rückmeldungen des Nutzers in HANDOFF.md.

## Schritt 2 – Automatische Prüfung
```
node werkzeug/pruefen.mjs [--seit <basis>] [--auftrag "<Überschrift>"]
node --test werkzeug/
```
Bericht: `out/pruefung/bericht.md`, Matrix-Gerüst: `out/pruefung/matrix.md`. Im Bericht stehen Gruppe A Grundlagen (Tests, Typprüfung, Build, Schutz-Tests), B Git & Übergabe, C Verdrahtung, D Fachregeln, E Änderungen seit Basis, F Auftrag.
- **❌** sofort beheben (Schritt 7).
- **⚠️** jede einzeln bewerten. Ist es ein echtes Problem, sofort beheben. Ist es keins, an der Fundstelle `// pruefen: ok <Grund>` setzen (nur Gruppe D) oder im Bericht in einem Satz begründen. Nie pauschal wegerklären.
- **Fehlalarm des Werkzeugs:** nicht still hinnehmen. `werkzeug/pruefen.mjs` verbessern und dazu einen Fall in `werkzeug/pruefen.test.mjs` ergänzen. Diese Änderung zusätzlich auf Branch `claude/pruefwerkzeug` bringen (cherry-pick), damit das Werkzeug überall gleich bleibt.

## Schritt 3 – Abdeckungsmatrix (Kern)
Grundlage ist `out/pruefung/matrix.md`. Ergänze die Punkte aus dem Chat und aus allen weiteren Quellen von Schritt 1. **Atomar zerlegen:** ein Satz, eine prüfbare Sache. Nebensätze zählen mit („auch später erreichbar über …“, „ohne Lizenz verständlicher Hinweis“, „Fortschritt bleibt gespeichert“).

| # | Q | Anforderung | Status | Beleg | Lücke / Rest |
|---|---|---|---|---|---|
| 2.1 | Q1 | Einrichtung auch später über Einstellungen erreichbar | ✅ | `src/renderer/src/dialoge/einst/Hilfe.tsx:88` Knopf → `App.tsx:240` | – |

Status: ✅ erledigt · 🟡 teilweise · ❌ offen · ⏸ bewusst verschoben (nur mit HANDOFF-Verweis und Grund).
- **Erreichbarkeit:** Eine Funktion ist erst dann ✅, wenn die ganze Kette steht: Knopf/Menü → Handler → `window.api…` → IPC → Hauptprozess → Rückmeldung an den Nutzer, auch im Fehlerfall. Existiert sie nur in `src/shared` oder `src/main`, ist sie 🟡.
- **Demo-Modus:** Neue Abläufe müssen mit `VTUE_DEMO=1` und den `VTUE_MS_DEMO*`-Schaltern vorführbar sein, mit und ohne Copilot-Lizenz.
- **Vorläufige Entscheidungen**, die eine Anforderung abwandeln, bei der Anforderung nennen.

## Schritt 4 – Fachregeln (CLAUDE.md) gegen den Diff
Jede Regel aus „Fachregeln (verbindlich)“, die der Diff berührt, mit Beleg prüfen. Die Schutz-Tests decken einiges ab:
- `src/shared/rechnen/invarianten.test.ts`: Summen, Rundung, Einmalbeträge, abgewählte Bereiche, Sync an/aus, in Neu Gelöschtes, eigene Werte in Neu.
- `src/main/copilot.datenschutz.test.ts`: kein Kundenname, keine Beträge oder E-Mails an Copilot, Unterlagen werden gelöscht, keine Websuche.

Kommt ein **neuer Datenweg** dazu (z. B. eine neue Graph- oder Copilot-Anfrage, ein neues Feld in einem Auftrag), den Schutz-Test **erweitern**. Ebenso bei **neuer Rechenlogik** die Invarianten erweitern. Von Hand prüfen:
- PDF: nur Kopfzeile, Ersparnis nur bei „Ersparnis anzeigen“ an, „Beide“ = Aktuell, dann Neu, Bemerkung vollständig.
- Einmalbeträge nur anzeigen, wenn > 0. SPAR ohne „Stand vom“ und ohne %.
- UI-Texte deutsch und für unerfahrene Nutzer verständlich. Jede Fehlermeldung nennt den nächsten Schritt.

## Schritt 5 – Diff lesen
`git diff <basis>..HEAD -- src werkzeug .github electron-builder.yml package.json` vollständig lesen, nicht überfliegen. Bei mehr als ca. 300 geänderten Zeilen in `src` zusätzlich die Skill `code-review` (Stufe `high`) auf den Diff anwenden. Je Datei auf Folgendes achten:
- Fehlerpfade: offline, ohne Anmeldung, ohne Lizenz, leere Liste, abgebrochener Dialog, Graph 401/403/429/Timeout, beschädigte oder alte Daten ohne neues Feld.
- Zustand über Neustart: gespeichert, robust geladen, Standardwerte.
- Windows: Pfade, Umlaute, OneDrive-Ordner, mehrere Fenster, `.vtue` per Doppelklick.
- Mehrbenutzer: zwei Personen ändern gleichzeitig, Yjs-Zusammenführung, „wer ist hier“.
- Doppelte Logik, toter Code, Platzhalter, auskommentierte Blöcke, vergessene Debug-Schalter.

## Schritt 6 – Sehen statt glauben
Für jeden neuen oder geänderten Ablauf den passenden Schritt aus `npm run screenshots` laufen lassen. Die Liste „Neue/geänderte Bilder“ im Bericht **mit dem Read-Werkzeug ansehen** und mit dem freigegebenen Mockup derselben Seite vergleichen: Texte, Reihenfolge, Knöpfe, leere Zustände, Fehlermeldungen. Sparsam sein: Der Übergabe-Auslöser in CLAUDE.md greift bei mehr als 8 Bildern. Deshalb gezielt die Bilder neuer Abläufe ansehen, nicht alle.

## Schritt 7 – Sofort beheben, dann erneut prüfen (Schleife)
Für jedes ❌, 🟡, echte ⚠️ und jede falsche Angabe:
1. **Beheben** im kleinsten sinnvollen Schritt, nach CLAUDE.md: Tests für Logik, Screenshots für Oberfläche, Rechenlogik nur in `src/shared`, keine neue Abhängigkeit ohne echten Mehrwert.
2. **Ergänzen, was dazugehört:** Test, Hilfetext (`src/shared/hilfe/`), Einführungsschritt, Eintrag in `TESTS-AGENTUR.md` und `ANLEITUNG-AGENTUR.md` (falls betroffen, auch die PDFs), HANDOFF.md.
3. **Prüfen:** `node werkzeug/pruefen.mjs --schnell` und die betroffenen Tests. Vor dem Abschluss einmal vollständig (mit Build).
4. **Sichern:** committen mit „Prüfung: …“, vor dem Push `git pull --rebase origin <branch>`, dann pushen.

**Nicht selbst entscheiden**, sondern sammeln und am Ende per Auswahl-Rückfrage (max. 4 je Runde) stellen:
- Fachliche oder gestalterische Fragen, die eine Freigabe oder ein Mockup ändern würden. CLAUDE.md gilt: Bei Mockup-Feedback nur die betroffene Seite ändern, keine neuen Abläufe ohne Freigabe.
- Alles, was veröffentlicht oder nach außen geht: `[veroeffentlichen]`, Releases, Mails, Löschen von Daten.
- Umfang eines neuen Meilensteins.
- Nur in der Agentur prüfbar (echtes Microsoft 365, zwei PCs, Windows-Installer): als ⏸ mit Verweis auf `TESTS-AGENTUR.md`. Fehlt der Punkt dort, ihn ergänzen.

Wird die Behebung lang, gelten die Übergabe-Auslöser aus CLAUDE.md. Prompt für die neue Sitzung: „#überprüfen fortsetzen – Matrix und offene Punkte siehe HANDOFF.md ‚Prüfung …‘“.

## Schritt 8 – Abschluss
1. Endlauf: `node werkzeug/pruefen.mjs` mit Build und `node --test werkzeug/` → **0 Fehler**. Jede verbleibende Warnung ist begründet.
2. HANDOFF.md: Abschnitt `### Prüfung <Datum> (<Sitzung>)` anhängen mit
   - der Ergebniszeile des Skripts,
   - der kompakten Matrix,
   - der Liste „Behoben“ (je 1 Zeile mit Commit),
   - der Liste „Offen/Entscheidung nötig“,
   - der Liste „Nicht prüfbar hier“,
   - am Ende der Prüfmarke `<!-- pruefung: bis=<HEAD-Commit vor diesem HANDOFF-Commit> -->`.
   Gibt es ein aktuelles Übergabeprotokoll, auch dessen Angaben (Testanzahl, Version, Stand) korrigieren.
3. Committen und pushen. Gruppe B des Skripts muss danach grün sein.

## Schritt 9 – Antwort an den Nutzer
Der Nutzer liest auf dem iPad und ist kein Entwickler. Deshalb kurz und einfach, auf Deutsch:
- **Ampelzeile:** „Geprüft: X Punkte. ✅ Y erledigt · 🔧 Z gerade behoben · ⏸ N erst in der Agentur prüfbar · ❓ M brauchen deine Entscheidung“
- **Behoben:** je 1 Satz, was falsch war und was jetzt anders ist.
- **Nicht prüfbar:** was und wann (z. B. Montag in der Agentur).
- **Entscheidungen:** als Auswahl-Rückfrage (max. 4), mit einer Empfehlung als erster Option.
- Keine Dateilisten, keine Fachbegriffe ohne Erklärung.
