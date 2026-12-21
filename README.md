# Moduvate

Statische Produktwebsite für Unterweisungen und Einarbeitung. Nginx liefert HTML, CSS und lokale Medien aus. Die Rechtstexte werden über die vorhandenen Einbettungen der IT-Recht Kanzlei geladen.

Der vorherige Website-Stand liegt auf dem Branch `archive/moduvate-website-2026-12-17`.

## Lokal starten

Mit Node.js ab Version 22.18 im Projektordner `node preview.mjs` ausführen und [die Vorschau](http://127.0.0.1:4173/) öffnen. Tests mit `node --test test.mjs` ausführen.

## Texte der Startseite pflegen

Die redaktionellen Texte in [`content/startseite.json`](content/startseite.json)
werden beim Docker-Build in die HTML-Vorlage eingesetzt. `node preview.mjs`
zeigt die Änderungen lokal. Die Werte sind Klartext und werden beim Rendern
HTML-escaped. Rechtsseiten und Produktbeispiele nutzen ihre bestehenden
Vorlagen. Der Redaktionszugang unter `/bearbeiten` ist noch nicht angebunden.

## Docker und Release

```bash
node --test test.mjs
docker build --platform linux/amd64 -t moduvate-website:check .
bash scripts/test-image.sh moduvate-website:check
```

Der Workflow **Website image** prüft Pull Requests und veröffentlicht getestete
Builds von `main` unter
`ghcr.io/dream-island-studio/moduvate-website:sha-<commit>` und `:stable`.
Das GHCR-Paket bleibt privat. STRATO lädt `stable` alle 15 Minuten mit
seinem vorhandenen Nur-Lesezugang. DNS und HTTPS liegen auf STRATO.

## Claude Code in der Cloud

In Claude Code eine Cloud-Umgebung **Moduvate Website** mit Netzwerkzugriff
**Limited** anlegen. Unter **Setup script** die Datei
[`.claude/cloud-setup.sh`](.claude/cloud-setup.sh) laden. Das Repository
`Dream-Island-Studio/Moduvate-Website` bei Sitzungsstart auswählen. Node.js und
Docker sind in der Anthropic-Cloud vorinstalliert. Die Setup-Datei prüft die
Werkzeuge. [`CLAUDE.md`](CLAUDE.md) beschreibt den Projektablauf für Claude.
Registry-Schreibzugriff bleibt bei GitHub Actions.
