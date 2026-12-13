#!/bin/sh
set -eu
cd "$(dirname "$0")"
docker compose version >/dev/null
if [ ! -s out/public/index.html ] || [ "${1:-}" = "--build" ]; then
  npm ci
  [ -s out/pack.bin ] || npm run pack
  if [ ! -s out/sound/rooftops.mp3 ] || [ ! -s out/sound/crossings.mp3 ]; then
    npm run sound
  fi
  npm run build -- --mode public
fi
chmod -R a+rX out/public
docker compose up -d --wait --wait-timeout 90
printf '%s\n' 'Tehran is listening on http://0.0.0.0:9772/ (use your server IP from another device).'
