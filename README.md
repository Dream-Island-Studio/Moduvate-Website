# Moduvate

Deutschsprachige Produktvorschau mit interaktivem Modulkatalog und Sparrechner. Alle Website-Ressourcen liegen lokal vor. Ein Build oder Paketdownload ist nicht erforderlich.

## Lokal starten

Mit Node.js ab Version 22.18 im Projektordner `node preview.mjs` ausführen und [die Vorschau](http://127.0.0.1:4173/) öffnen. Mit Strg+C beenden. Tests mit `node --test test.mjs` ausführen.

## Pflege

- `modules.js` enthält die 48 geplanten Module. Die ersten vier erscheinen auf der Startseite. Die Beispiele in `app.js` sind fiktiv.
- `index.html` enthält die Beispielwerte. `calculator.js` vergleicht die monatlichen Lizenzkosten und zieht die Umstellungskosten im ersten Jahr einmal ab. Der mögliche Zeitgewinn wird separat ausgewiesen.
- Merkliste und Modulideen werden unter `moduvate-1` im lokalen Browserspeicher abgelegt. Es gibt keine Konten und kein Backend.
- `assets/moduvate.svg` enthält die unveränderte Wortmarke. Icons und Diagrammbalken stammen aus VectorCraft. Die beiden mit OpenAI ImageGen erzeugten Illustrationen sind direkt am Bild gekennzeichnet. Die Inter-Lizenz liegt neben der Schriftdatei.

## Vor einer Veröffentlichung

Preise und Verfügbarkeit bestätigen, Anbieterangaben und Datenschutzhinweise für das tatsächliche Hosting ergänzen und die absolute URL des Vorschaubilds in den Open-Graph-Daten setzen. Für statisches Hosting genügen `index.html`, `style.css`, `app.js`, `modules.js`, `calculator.js` und der Ordner `assets`.
