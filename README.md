# Moduvate

Deutschsprachige Vorschau für Unterweisungen, Lernmanagement und Kundenakademie mit interaktivem Modulkatalog und Sparrechner. Alle Website-Ressourcen liegen lokal vor. Ein Build oder Paketdownload ist nicht erforderlich.

Die vorherige allgemeine Plattformvorschau liegt auf dem Branch `codex/plattform-v1`.

## Lokal starten

Mit Node.js ab Version 22.18 im Projektordner `node preview.mjs` ausführen und [die Vorschau](http://127.0.0.1:4173/) öffnen. Mit Strg+C beenden. Tests mit `node --test test.mjs` ausführen.

## Pflege

- `modules.js` enthält die 48 geplanten Module. Die ersten drei sind die Schwerpunkte der Startseite. Die Teilnehmenden und Kursbeispiele in `app.js` und `index.html` sind fiktiv.
- `index.html` enthält die Beispielwerte. `calculator.js` vergleicht die monatlichen Lizenzkosten und zieht die Umstellungskosten im ersten Jahr einmal ab. Der mögliche Zeitgewinn wird separat ausgewiesen.
- Merkliste und Modulideen werden unter `moduvate-1` im lokalen Browserspeicher abgelegt. Es gibt keine Konten und kein Backend.
- `assets/moduvate.svg` enthält die unveränderte Wortmarke. Themenillustrationen, Icons und Diagrammbalken stammen aus VectorCraft. Die beiden mit OpenAI ImageGen erzeugten Fotos sind direkt am Bild gekennzeichnet. Die Inter-Lizenz liegt neben der Schriftdatei.

## Vor einer Veröffentlichung

Preise und Verfügbarkeit bestätigen, Anbieterangaben und Datenschutzhinweise für das tatsächliche Hosting ergänzen und die absolute URL des Vorschaubilds in den Open-Graph-Daten setzen. Für statisches Hosting genügen `index.html`, `style.css`, `app.js`, `modules.js`, `calculator.js` und der Ordner `assets`.

## Docker und Release

```bash
node --test test.mjs
docker build --platform linux/amd64 -t moduvate-website:check .
bash scripts/test-image.sh moduvate-website:check
```

Der Workflow **Website image** prüft Pull Requests und veröffentlicht getestete
Builds von `main` unter
`ghcr.io/dream-island-studio/moduvate-website:sha-<commit>` und `:stable`.
Das GHCR-Paket bleibt **privat**. GitHub Actions veröffentlicht mit dem
Workflow-Token. STRATO lädt das geprüfte `linux/amd64`-Image mit einem
separaten Nur-Lesezugang über den aktiven 15-Minuten-Timer
`moduvate-website-update.timer`. Der Container `moduvate-website` bedient
lokal `http://127.0.0.1:8080/`. Caddy ist für die öffentlichen Domains
zuständig. Der lokale Erststart ist laut Betriebsübergabe bestätigt. Die
öffentliche HTTPS-Erreichbarkeit und ein weiterer automatischer Versionswechsel
werden vom Infrastrukturteam geprüft.

## Claude Code in der Cloud

In Claude Code eine Cloud-Umgebung **Moduvate Website** mit Netzwerkzugriff
**Limited** anlegen. Unter **Setup script** die Datei
[`.claude/cloud-setup.sh`](.claude/cloud-setup.sh) laden. Das Repository
`Dream-Island-Studio/Moduvate-Website` bei Sitzungsstart auswählen. Node.js und
Docker sind in der Anthropic-Cloud vorinstalliert. Die Setup-Datei prüft die
Werkzeuge. [`CLAUDE.md`](CLAUDE.md) beschreibt den Projektablauf für Claude.
Registry-Schreibzugriff bleibt bei GitHub Actions.
