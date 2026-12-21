#!/usr/bin/env bash
set -euo pipefail

image=${1:?Usage: bash scripts/test-image.sh IMAGE}
container=$(docker run -d "$image")
trap 'docker rm -f "$container" >/dev/null' EXIT

fetch() {
  docker exec "$container" wget -Y off -qO- "http://127.0.0.1$1"
}

for attempt in {1..10}; do
  if fetch / >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

expected_home=$(node scripts/render-home.mjs)
fetch / | cmp - <(printf '%s\n' "$expected_home")
fetch /assets/moduvate.svg | cmp - assets/moduvate.svg
for page in impressum datenschutz agb; do
  fetch "/$page" | cmp - "$page.html"
done
fetch /favicon.svg | cmp - favicon.svg
fetch /style.css | cmp - style.css
fetch /startseite.css | cmp - startseite.css
fetch /assets/unterweisung.webp | cmp - assets/unterweisung.webp
fetch /assets/iso-7010-m004.svg | cmp - assets/iso-7010-m004.svg
fetch /einsatzbereiche.js | cmp - einsatzbereiche.js
for name in moduvate dream-island-studio; do
  fetch "/assets/$name.png" | cmp - <(base64 -d "assets/$name.png.b64")
done
