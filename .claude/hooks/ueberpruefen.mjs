#!/usr/bin/env node
/**
 * Hook „UserPromptSubmit“: Schreibt der Nutzer #überprüfen (auch #ueberpruefen, #Überprüfen, #prüfen),
 * bekommt Claude die feste Anweisung, die Skill `pruefen` vollständig auszuführen.
 * Liest die Hook-Eingabe (JSON) von stdin; gibt nur bei Treffer etwas aus. Fehler blockieren nie.
 */
let roh = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (d) => (roh += d));
process.stdin.on('end', () => {
  try {
    const { prompt = '' } = JSON.parse(roh || '{}');
    if (!/#\s*(?:(?:ü|ue|u)berpr(?:ü|ue|u)f(?:en|ung)|pr(?:ü|ue)fen)\b/i.test(prompt)) return;
    process.stdout.write(
      [
        'Der Nutzer hat #überprüfen geschrieben. Führe jetzt die Skill `pruefen` (.claude/skills/pruefen/SKILL.md) vollständig aus –',
        'alle Schritte, mit Abdeckungsmatrix und Belegen. Gefundene Fehler und Lücken sofort beheben und danach erneut prüfen,',
        'bis nichts mehr offen ist, was ohne Entscheidung des Nutzers lösbar ist. Text nach #überprüfen im Prompt grenzt den Umfang ein.',
      ].join(' '),
    );
  } catch {
    // nie blockieren
  }
});
