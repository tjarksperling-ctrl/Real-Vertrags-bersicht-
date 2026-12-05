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
- Mehr als 10 Min hinter dem Plan → Wahl-Tests (3.2, 3.6, 3.7, 3.8) weglassen. Ein Problem dauert länger als 10 Min → notieren, **Diagnose kopieren**, weitermachen.
- Weitere PCs: je ca. 25–30 Min (Liste 2), auch an einem anderen Tag.

Am Ende des Hefts: **Hilfe bei Problemen** (Fehlermeldung → was tun).

## Was passiert hier eigentlich? (einfach erklärt)

- **Die App** („Vertragsübersicht“) ist ein ganz normales Windows-Programm. Sie wird einmal installiert und aktualisiert sich danach **von selbst** (sie fragt beim Start im Internet, ob es eine neuere Version gibt).
- **Microsoft 365 / Entra:** Damit die App E-Mails über Outlook senden und Termine eintragen darf, muss Microsoft die App einmal „kennen“. Das nennt man **App-Registrierung**. Man macht sie im Microsoft-Verwaltungsbereich **Entra** – so wie man einem neuen Mitarbeiter einen Ausweis ausstellt.
- **Die zwei Nummern (IDs):** Bei der App-Registrierung vergibt Microsoft zwei lange Nummern: die **Anwendungs-ID** (der „Ausweis“ der App) und die **Verzeichnis-ID** (die „Hausnummer“ Ihrer Agentur bei Microsoft). Diese tippen Sie am Montag einmal je PC in die App. Geheim sind sie nicht – es sind keine Passwörter.
- **Administratorzustimmung:** Ein Administrator bestätigt einmal für alle: „Diese App darf das.“ Ohne diesen Klick kommt beim Anmelden eine Fehlermeldung.
- **SharePoint-Ordner + OneDrive:** Alle Kunden liegen in **einem gemeinsamen Ordner** der Agentur (SharePoint = Ablage der Agentur im Internet). Das Programm **OneDrive** holt diesen Ordner auf jeden PC und gleicht Änderungen automatisch ab. So sehen alle dieselben Kunden – ganz ohne eigenen Server.
- **Copilot:** Die KI von Microsoft. Nur mit der Zusatzlizenz **„Microsoft 365 Copilot“** kann die App Unterlagen (z. B. einen Versicherungsschein als PDF) einlesen. Ohne Lizenz funktioniert **alles andere** genauso.
- **SmartScreen-Warnung:** Windows warnt bei Programmen ohne gekaufte digitale Unterschrift („Zertifikat“). Die App hat noch keine – deshalb einmal **„Trotzdem ausführen“**. Das ist erwartet und kein Virus-Fund.

## Was Sie mitbringen bzw. bereitlegen

- [ ] Dieses Heft ausgedruckt, **Liste 2 einmal je PC** (z. B. 2 PCs = 2 Blätter), Liste 3 einmal.
- [ ] Kugelschreiber.
- [ ] Je Person: **E-Mail-Adresse und Passwort** des Agentur-Kontos und das **Handy** (für die Bestätigung per Authenticator-App/SMS).
- [ ] Zugang einer Person mit **Microsoft-365-Administrator**-Rechten (für Liste 1).
- [ ] Ein **Beispiel-PDF** eines Versicherungsscheins (nur für den Copilot-Test, keine echten Kundendaten nötig).
- [ ] Alle PCs: Windows 10 oder 11, Internet, Outlook-Postfach vorhanden.

## Download-Adresse der App

<https://github.com/tjarksperling-ctrl/vertragsuebersicht-updates/releases/latest>

Dort unter **Assets** die Datei **`Vertragsuebersicht-Setup-0.3.1.exe`** (oder höher) herunterladen. Kein GitHub-Konto nötig.
