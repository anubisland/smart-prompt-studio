#!/usr/bin/env bash
# Build and deploy to https://prompt.elwazir.org (self-hosted Caddy on the TrueNAS box).
set -euo pipefail
cd "$(dirname "$0")/.."

SLUG=prompt
HOST=ssh.elwazir.org
DEST=/mnt/ZFS/elwazir-apps/www/$SLUG

npm ci
npm run build

OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT
rsync -a --exclude='.*' --exclude='*.map' --exclude='*.env' --exclude='*.pem' --exclude='*.key' dist/ "$OUT/"

if [[ ! -f "$OUT/index.html" ]]; then
  echo "refusing to deploy: index.html missing from build output" >&2
  exit 1
fi

# mktemp is 0700 and macOS rsync has no --chmod: make everything world-readable for Caddy.
chmod -R u=rwX,go=rX "$OUT"
# Refuse symlinks: they could point outside the staged tree once on the server.
links=$(find "$OUT" -type l)
[ -z "$links" ] || { echo "symlinks in staged output; refusing to deploy:" >&2; echo "$links" >&2; exit 1; }

ssh "$HOST" "mkdir -p '$DEST'"
rsync -az --safe-links --delete-excluded --delete -e ssh "$OUT/" "$HOST:$DEST/"
echo "deployed to https://$SLUG.elwazir.org/"
