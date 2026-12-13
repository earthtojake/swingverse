#!/bin/sh
set -eu
cd "$(dirname "$0")"
docker compose version >/dev/null
if [ ! -s deploy/game.tar.gz ] || [ "${1:-}" = "--build" ]; then
  npm ci
  [ -s out/pack.bin ] || npm run pack
  if [ ! -s out/sound/rooftops.mp3 ] || [ ! -s out/sound/crossings.mp3 ]; then
    npm run sound
  fi
  npm run build -- --mode public
  mkdir -p deploy
  tar -czf deploy/game.tar.gz -C out/public index.html assets scene
fi
docker compose up -d --force-recreate --wait --wait-timeout 90
printf '%s\n' 'Tehran is listening on http://0.0.0.0:9772/ (use your server IP from another device).'
