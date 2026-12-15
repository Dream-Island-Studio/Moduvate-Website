# Moduvate

Deutschsprachige Vorschau für Unterweisungen, Lernmanagement und Kundenakademie mit interaktivem Modulkatalog und Sparrechner. Alle Website-Ressourcen liegen lokal vor. Ein Build oder Paketdownload ist nicht erforderlich.

Auf `codex/spielerisches-lernen` lässt sich die Lagerunterweisung als Ben Kaya auf Deutsch oder Englisch durchspielen. Danach zeigt die Teamübersicht den geänderten Status und einen fiktiven Beispielnachweis als Textdatei. Die Kundenakademie enthält eine zweite Übung zu Projektrollen. Die Demos laufen nur im Browser und werden beim Neuladen zurückgesetzt. Der [Wettbewerbsvergleich](docs/wettbewerb.md) nennt die Anregungen und Quellen.

## Individuelle Lösungen und Lernpfad

In der Vorschau wählst du einen Einsatzbereich, einen Namen und eine Akzentfarbe. Zielgruppe, Kurstitel und Stationen sind pro Einsatzbereich anpassbar. Ein lokales Logo in PNG, JPEG oder WebP bis 2 MB lässt sich ergänzen. Das herunterladbare Textbriefing enthält die ausgewählten Anforderungen und einen beispielhaften Kursplan. Es enthält keine Bilddaten und wird nicht versendet. Es werden keine Integrationen eingerichtet.

Der Lernpfad vergibt pro abgeschlossener Station einen Stern. Er bleibt nur bis zum Neuladen erhalten. Wer Bens Nachweis zurücksetzt, setzt auch den Stern dieser Station zurück.

## Lokal starten

Mit Node.js ab Version 22.18 im Projektordner `node preview.mjs` ausführen und [die Vorschau](http://127.0.0.1:4173/) öffnen. Mit Strg+C beenden. Tests mit `node --test test.mjs` ausführen.

## Pflege

- `modules.js` enthält die 48 geplanten Module. Die ersten drei sind die Schwerpunkte der Startseite. Die Teilnehmenden und Kursbeispiele in `app.js` und `index.html` sind fiktiv.
- `index.html` enthält die Beispielwerte. `calculator.js` vergleicht die monatlichen Lizenzkosten und zieht die Umstellungskosten im ersten Jahr einmal ab. Der mögliche Zeitgewinn wird separat ausgewiesen.
- Merkliste und Modulideen werden unter `moduvate-1` im lokalen Browserspeicher abgelegt. Es gibt keine Konten und kein Backend.
- `assets/moduvate.svg` enthält die unveränderte Wortmarke. Themenillustrationen, Icons und Diagrammbalken stammen aus VectorCraft. Die mit OpenAI ImageGen erzeugten Illustrationen und Fotos sind direkt am Bild gekennzeichnet. Die Inter-Lizenz liegt neben der Schriftdatei.

## Vor einer Veröffentlichung

Preise und Verfügbarkeit bestätigen, Anbieterangaben und Datenschutzhinweise für das tatsächliche Hosting ergänzen und die absolute URL des Vorschaubilds in den Open-Graph-Daten setzen. Für statisches Hosting genügen `index.html`, `style.css`, `app.js`, `modules.js`, `planner.js`, `calculator.js` und der Ordner `assets`.
