# Moduvate

Deutschsprachige Vorschau für Unterweisungen, Lernmanagement und Kundenakademie mit interaktivem Modulkatalog und Sparrechner. Alle Website-Ressourcen liegen lokal vor. Ein Build oder Paketdownload ist nicht erforderlich.

Auf `codex/lernplattform-v2` lässt sich die Lagerunterweisung als Ben Kaya auf Deutsch oder Englisch durchspielen. Danach zeigt die Teamübersicht den geänderten Status und einen fiktiven Beispielnachweis als Textdatei. Die Kundenakademie enthält eine zweite Übung zu Projektrollen. Die Demos laufen nur im Browser und werden beim Neuladen zurückgesetzt. Der [Wettbewerbsvergleich](docs/wettbewerb.md) nennt die Anregungen und Quellen.

## Lokal starten

Mit Node.js ab Version 22.18 im Projektordner `node preview.mjs` ausführen und [die Vorschau](http://127.0.0.1:4173/) öffnen. Mit Strg+C beenden. Tests mit `node --test test.mjs` ausführen.

## Pflege

- `modules.js` enthält die 48 geplanten Module. Die ersten drei sind die Schwerpunkte der Startseite. Die Teilnehmenden und Kursbeispiele in `app.js` und `index.html` sind fiktiv.
- `index.html` enthält die Beispielwerte. `calculator.js` vergleicht die monatlichen Lizenzkosten und zieht die Umstellungskosten im ersten Jahr einmal ab. Der mögliche Zeitgewinn wird separat ausgewiesen.
- Merkliste und Modulideen werden unter `moduvate-1` im lokalen Browserspeicher abgelegt. Es gibt keine Konten und kein Backend.
- `assets/moduvate.svg` enthält die unveränderte Wortmarke. Themenillustrationen, Icons und Diagrammbalken stammen aus VectorCraft. Die mit OpenAI ImageGen erzeugten Fotos sind direkt am Bild gekennzeichnet. Die Inter-Lizenz liegt neben der Schriftdatei.

## Vor einer Veröffentlichung

Preise und Verfügbarkeit bestätigen, Anbieterangaben und Datenschutzhinweise für das tatsächliche Hosting ergänzen und die absolute URL des Vorschaubilds in den Open-Graph-Daten setzen. Für statisches Hosting genügen `index.html`, `style.css`, `app.js`, `modules.js`, `calculator.js` und der Ordner `assets`.
