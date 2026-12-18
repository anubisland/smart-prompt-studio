#!/usr/bin/env bash
# Build and deploy to https://prompt.elwazir.org (self-hosted Caddy on the TrueNAS box).
set -euo pipefail
cd "$(dirname "$0")/.."

SLUG=prompt
HOST=admin@ssh.elwazir.org
DEST=/mnt/ZFS/elwazir-apps/www/$SLUG
SSH_CMD='ssh -o ProxyCommand="cloudflared access ssh --hostname %h"'

npm ci
npm run build

OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT
rsync -a --exclude='.*' --exclude='*.map' --exclude='*.env' --exclude='*.pem' --exclude='*.key' dist/ "$OUT/"

if [[ ! -f "$OUT/index.html" ]]; then
  echo "refusing to deploy: index.html missing from build output" >&2
  exit 1
fi

eval "$SSH_CMD" "$HOST" "mkdir -p '$DEST'"
rsync -az --delete -e "$SSH_CMD" "$OUT/" "$HOST:$DEST/"
echo "deployed to https://$SLUG.elwazir.org/"
