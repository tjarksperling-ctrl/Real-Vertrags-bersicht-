# CLAUDE.md – Vertragsübersicht

Desktop-App (Windows, zusätzlich Mac) für eine Versicherungsagentur: Vertragsübersicht je Kunde in zwei Fassungen „Aktuell“ und „Neu“, hochwertiger PDF-Export. Neutral, Apple-Stil, extrem einfach. Details: `STAND.md` (Briefing + Entscheidungen), `PLAN.md` (freigegebener Plan), `HANDOFF.md` (letzter Stand).

## Arbeitsregeln
- Phasen: 1 Rückfragen ✅ · 2 Plan ✅ · 3 Mockups (statisches HTML in `/mockups`) ✅ · 4 Umsetzung in Meilensteinen (M1–M4, M5a, M5b und M5c ohne Zertifikat freigegeben; offen: echte Tests mit Microsoft 365, Signatur). Nach jeder Phase/jedem Meilenstein: STOPP, Freigabe abwarten.
- Kein App-Code vor Phase 4. Bei Mockup-Feedback nur die betroffene Seite ändern.
- Rückfragen immer zum Antippen (Auswahl-Dialog, max. 4 je Runde).
- Token-effizient: kurze Zusammenfassungen, keine kompletten Dateien im Chat, Abhängigkeiten nur mit echtem Mehrwert.
- Kommunikation und UI-Texte auf Deutsch. Am Ende einer Sitzung `HANDOFF.md` aktualisieren.
- **Prüfung `#überprüfen`:** Schreibt der Nutzer `#überprüfen`, die Skill `pruefen` vollständig ausführen (`.claude/skills/pruefen/SKILL.md`). Gefundene Fehler und Lücken **sofort beheben** und erneut prüfen, nicht nur melden. Auch ohne Aufforderung vor jedem STOPP, jeder Fertigmeldung und jeder Freigabeliste `node werkzeug/pruefen.mjs` laufen lassen: Bei ❌ gibt es keinen STOPP. Die Schutz-Tests (`src/shared/rechnen/invarianten.test.ts`, `src/main/copilot.datenschutz.test.ts`) nie abschwächen, bei neuer Rechenlogik oder neuem Datenweg erweitern.
- **Automatische Übergabe an einen neuen Chat (Pflicht, ohne Rückfrage):** Den Kontextstand kann man nicht messen – deshalb feste Auslöser. Übergeben, sobald **einer** zutrifft: (1) eine nummerierte Aufgabe aus dem Auftrag/Übergabeprotokoll ist fertig, (2) seit Sitzungsbeginn wurden mehr als 8 Bilder/Screenshots angesehen, (3) ca. 15 % Kontext erreicht (geschätzt), (4) eine Warnung zu Kontext/Zusammenfassung erscheint. Ablauf: Tests/Typprüfung/Build grün → Übergabeprotokoll (nächste Teilnummer) mit Prompt in `HANDOFF.md` → committen + pushen → `create_session` (gleiches Repo, gleicher Branch als `source_revision` und `outcome_branch`, Prompt aus dem Protokoll) → auf das Ergebnis warten und die Sitzungs-ID in `HANDOFF.md` notieren → eigene geplante Aufgabe löschen → STOPP. Bilder sparsam ansehen (nur zur Kontrolle neuer Abläufe). Schlägt `create_session` fehl: dem Nutzer melden, nicht still weiterarbeiten.

## Technik
Electron + React + TypeScript · dnd-kit · Yjs (CRDT) · MSAL + Microsoft Graph · Vitest · electron-builder/-updater.
Code: `src/shared/` reine Logik ohne Electron/React (`modell/`, `rechnen/`, `fassung/`, `editor/`, `pdf/`), Tests `*.test.ts` daneben; `npm test`, `npm run typecheck`. App: `src/main` (Electron), `src/preload`, `src/renderer` (React; Stil = Kopie von `mockups/style.css` + `app.css`); Build mit electron-vite (`npm run build`, `npm run start`), Screenshots `npm run screenshots`, Test-Installer `npm run installer` (electron-builder, `electron-builder.yml`). Desktop-Datei `.vtue`: `src/main/vtue.ts`. Updates: `src/main/update.ts` + `src/shared/update/`, Auslieferung `.github/workflows/auslieferung.yml` (Anleitung `ANLEITUNG-AUSLIEFERUNG.md`), App-Symbol `node werkzeug/app-symbol.mjs` → `build/`. M5b: Ablage/gemeinsamer Ordner `src/main/ablage*.ts`, Microsoft (MSAL, Graph, Outlook) `src/main/microsoft*.ts`, Copilot `src/main/copilot.ts`, reine Logik `src/shared/mitarbeit|microsoft|ki/`, Einrichtung `ANLEITUNG-MICROSOFT.md`. Rechenlogik nur dort, nie in UI/PDF duplizieren.
Mehrbenutzer **M2**: Yjs-Datei je Person und Dokument im per OneDrive synchronisierten SharePoint-Ordner, konfliktfrei zusammengeführt, offlinefähig, kein Server. KI-Import über Microsoft 365 Copilot (Chat-API, beta).

## Fachregeln (verbindlich)
- 4 Bereiche, einzeln an-/abwählbar: VERS, SPAR, DARL, AV. Untergruppen (Name + Symbol) und Verträge: anlegen, umbenennen, löschen, Drag & Drop.
- Beträge intern als ganze Cent, leeres Feld = `null` (zählt 0). Runden „sichtbar stimmig“: exakter Jahresbetrag, einmal je Untergruppe kaufmännisch gerundet (Jahr/12); Bereich = Σ UG-Summen, Gesamt = Σ aktive Bereiche, Vorteile/Jahr = Monat × 12.
- Zahlweise → Monat: ÷1/3/6/12. „Einmalig“ nie in Monatssummen; Einmalbeträge separat, nur anzeigen wenn > 0.
- Summen: VERS Beitrag/Monat (+Einmal) · SPAR Untergruppe Sparrate/Monat, Bereich Gesamtvermögen (Guthaben+Wertentw.), Sparrate/Monat, Einmal · DARL Rate/Monat (UG nur Rate), Bereich + Gesamtrestschuld · AV Beitrag/Monat (+Einmal).
- Gesamt/Monat über alle aktiven Bereiche. Danach optional „Vorteile“ (Stichpunkte + autom. Ersparnis/Mehrbeitrag Monat/Jahr; nur Neu/Beide).
- AV-Leistung = Betrag + Art (Rente mtl./Kapital/Guthaben/Todesfall), Laufzeit = Enddatum. SPAR ohne „Stand vom“, ohne %.
- Bemerkung mehrzeilig, nie abgeschnitten (auch PDF).
- Sync Aktuell → Neu über `quelleId`; aus = nichts rückwirkend; in Neu gelöschte Elemente nicht wieder anlegen.
- PDF: nur Kopfzeile (Vertragsübersicht · Kunde · Aktuell/Neu · Datum; Übersichtstitel nur optional). Ersparnis/Differenz nur, wenn „Ersparnis anzeigen“ an ist (App + PDF). „Beide“ = Aktuell, dann Neu, Vergleichsseite optional.
- Kundendaten: nur Name. Unterlagen nur auswerten, nicht speichern. Name vor KI-Versand entfernen.
- Datei „Stand einfrieren“: `.vtue`, optional verschlüsselt, Doppelklick öffnet eigenes Fenster.
