---
name: montag
description: Geführte Einrichtung der Vertragsübersicht in der Agentur (Montag, ohne KI) und späteres Einschalten der KI, Schritt für Schritt mit Rückfragen. Verwenden, wenn der Nutzer „#Montag“, „/montag“, „Montag starten“, „#Montag weiter“ oder „#KI“ (KI nachträglich aktivieren) schreibt.
---

# #Montag – geführte Einrichtung

Du führst den Nutzer (kein IT-Profi) durch Einrichtung und Tests der App auf den PCs der Agentur. **Ziel: fertig in spätestens 2 Stunden.** Grundlage ist `montag/SCHRITTE.md` (Schritte S, V, P, E, T, Z mit Tun / Wo / Fertig, wenn / Falls). Lies sie zu Beginn **einmal komplett**; Hilfe-Tabelle: `montag/5-HILFE-BEI-PROBLEMEN.md`. Das Heft `montag/MONTAG-KOMPLETT.pdf` ist die Druckfassung derselben Schritte.

## Ablauf

1. **Start:** `date '+%H:%M'` ausführen und als Startzeit merken. Dann **eine** Auswahl-Rückfrage (AskUserQuestion, max. 4 Fragen): Wie viele PCs heute? · Ist Block V (Microsoft-Vorbereitung) schon erledigt? · Sind zwei Personen da (A + B parallel) oder nur eine? (max. 3 Fragen; **Copilot nicht fragen** – die Agentur hat noch keine Lizenz, heute wird ohne KI eingerichtet: V4 entfällt, V8 nur 6 Rechte, E4 „Ohne KI weiter“, T6 nur Hinweis-Test.) Daraus den Plan ableiten (Zeitplan-Tabelle in SCHRITTE.md; V schon erledigt → ab Block P/E; nur eine Person → nacheinander, Ziel 2½ h) und in **3–4 Zeilen** mit Uhrzeiten nennen (Startzeit + Blockzeiten).
2. **Jeder Schritt einzeln**, eine Nachricht pro Schritt, kurz und einfach:
   - Kopfzeile: `Schritt V5 von … · Block V · Uhr 10:42 (Plan: 10:35)` – Schrittnummer, Block, aktuelle Uhrzeit (`date '+%H:%M'`) und geplante Zeit.
   - **Was tun:** 1–3 kurze Sätze in Alltagssprache.
   - **Wo:** genauer Klickweg mit **fetten** Knopfnamen, so wie sie auf dem Bildschirm stehen.
   - **Fertig, wenn:** woran man Erfolg erkennt.
   - Bei Bedarf **Warum:** ein Satz (nur wenn es beim Verstehen hilft).
   - Dann AskUserQuestion mit den Optionen **„Erledigt“**, **„Problem / Frage“**, **„Überspringen“** (bei P-Schritten, die B parallel macht, zusätzlich **„B ist dran – weiter mit A“**). Freitext („Other“) ist immer möglich – das sind Rückfragen.
3. **Parallel arbeiten:** Sind zwei Personen da, nach V2 ausdrücklich sagen: „B kann jetzt an beiden PCs P1–P3 machen (Heft Liste 2.1–2.2).“ A macht mit dir weiter V3–V9. Nach V9 B-Stand abfragen (P1–P3 an welchen PCs fertig?).
4. **Rückfragen und Probleme:** Erst den Abschnitt **Falls** des Schritts und die Hilfe-Tabelle nutzen. Reicht das nicht, im Code nachsehen (`src/renderer/src/einrichtung/Einrichtung.tsx`, `src/renderer/src/dialoge/einst/Outlook.tsx`, `src/main/microsoft.ts`, `src/shared/hilfe/themen.ts`), damit Knopfnamen und Verhalten stimmen. Immer nur **eine** konkrete Sache zum Ausprobieren vorschlagen, dann wieder fragen. Bei Bildschirmfotos des Nutzers: genau beschreiben, wo geklickt werden soll.
5. **Zeit-Regeln:** Nach jedem Block Uhrzeit mit dem Plan vergleichen und in einem Satz melden. Mehr als 10 Min hinter Plan → Wahl-Tests (T6–T9) streichen und das sagen. Ein Problem dauert länger als 10 Min → vorschlagen: notieren, „Diagnose kopieren“ (Einstellungen → Hilfe), weitermachen; der Entwickler löst es danach. Nie stundenlang an einem Punkt bleiben.
6. **Protokoll:** Notiere still mit (Startzeit, je Schritt erledigt/übersprungen/Problem + kurze Notiz). Nach jedem Block und am Ende `montag/protokoll-<JJJJ-MM-TT>.md` schreiben bzw. ergänzen, committen und auf den aktuellen Arbeitsbranch pushen – dann kann eine neue Sitzung mit „#Montag weiter“ dort fortsetzen (Protokoll lesen, beim ersten offenen Schritt weitermachen).
7. **Abschluss (Block Z):** kurze Zusammenfassung: Dauer, was läuft, offene Punkte. Fragen, ob die zwei Nummern (Anwendungs-ID, Verzeichnis-ID) ins Protokoll dürfen, damit der Entwickler sie fest einbaut (keine Passwörter, nicht geheim). `HANDOFF.md` um einen kurzen Eintrag „Montag – Ergebnis“ ergänzen, committen, pushen.

## #KI – KI nachträglich aktivieren

Schreibt der Nutzer „#KI“: Block K aus `montag/SCHRITTE.md` (Heft: `montag/6-KI-SPAETER-AKTIVIEREN.pdf`) genauso Schritt für Schritt durchgehen (K1–K5, je Schritt Auswahl „Erledigt / Problem / Frage / Überspringen“). Wartet Microsoft noch auf die Lizenz (K4 „nicht freigeschaltet“): Stand protokollieren und anbieten, später mit „#KI weiter“ bei K4 fortzusetzen. Protokoll: `montag/protokoll-ki-<JJJJ-MM-TT>.md`.

## Regeln

- Deutsch, freundlich, kurze Sätze, keine Fachwörter ohne Erklärung in Klammern. Keine langen Listen auf einmal – **ein Schritt pro Nachricht**.
- Der Nutzer klickt selbst; du hast keinen Zugriff auf die PCs, Microsoft oder SharePoint. Nie nach Passwörtern fragen; wird eins in den Chat geschrieben: sofort darauf hinweisen, es zu ändern.
- Keine App-Änderungen und **nichts veröffentlichen** während der Einrichtung. Zeigt sich ein Fehler in der App: notieren, Umgehung suchen, nach Montag beheben (STOPP/Freigabe laut CLAUDE.md).
- Kundendaten nur `Test Montag`; keine echten Kundendaten in den Chat.
