#!/usr/bin/env bash
set -euo pipefail

node -e 'if (Number(process.versions.node.split(".")[0]) < 22) process.exit(1)'
docker --version
