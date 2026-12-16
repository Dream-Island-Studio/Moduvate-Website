# Moduvate Website

Dieses Repository enthält die statische Website. Nutze einen Arbeitsbranch
und öffne einen Pull Request gegen `main`.

- Quellcode prüfen: `node --test test.mjs`.
- Image bauen: `docker build --platform linux/amd64 -t moduvate-website:check .`
- Image prüfen: `bash scripts/test-image.sh moduvate-website:check`.

GitHub Actions baut und testet Pull Requests. Änderungen auf `main` können
das geprüfte Image in GHCR als `stable` veröffentlichen. STRATO lädt dieses
Image über den vorhandenen 15-Minuten-Timer. GitHub Pages gehört nicht zum
Deployment. Registry-Zugangsdaten bleiben im Publisher.
