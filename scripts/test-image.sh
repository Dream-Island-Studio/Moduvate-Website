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

fetch / | cmp - index.html
fetch /assets/moduvate.svg | cmp - assets/moduvate.svg
