# Moduvate Website

Dieses Repository enthält die öffentliche statische Website. Nutze einen
Arbeitsbranch und öffne einen Pull Request gegen `main`.

- Quellcode prüfen: `node --test test.mjs`.
- Image bauen: `docker build --platform linux/amd64 -t moduvate-website:check .`
- Image prüfen: `bash scripts/test-image.sh moduvate-website:check`.
- Website-Inhalte, Navigation, mobile Darstellung und relevante Interaktionen
  prüfen. Vor öffentlicher Freigabe Anbieterangaben, Datenschutz,
  Preis- und Produktangaben sowie Vorschaubild-URLs abstimmen.

Nach einem freigegebenen Merge baut und prüft der vorhandene Workflow den
`main`-Commit. Erfolgreiche Builds werden im **privaten** Paket
`ghcr.io/dream-island-studio/moduvate-website` als `sha-<vollständiger Commit>`
und für den aktuellen Main-Commit zusätzlich als `stable` veröffentlicht.
STRATO lädt `stable` alle 15 Minuten mit einem separaten Nur-Lesezugang.

Deployment, Timer, DNS, Firewall und Caddy werden im Infrastrukturprojekt
verwaltet. Für die Website-Entwicklung genügen das vorhandene Dockerfile und
der Release-Workflow. Zugangsdaten gehören weder ins Repo noch ins Image.
