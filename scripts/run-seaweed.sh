#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)"
BIN="$ROOT/.seaweed/bin/weed"
DATA_DIR="$ROOT/.seaweed/data"

if [ ! -x "$BIN" ]; then
  echo "Seaweed binary not found. Run ./scripts/install-seaweed.sh first." >&2
  exit 1
fi

exec "$BIN" server -dir="$DATA_DIR" -s3 -s3.port=8333
