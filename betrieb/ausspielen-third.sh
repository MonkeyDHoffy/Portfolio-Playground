#!/bin/sh
# Baut die Seite und spielt sie als Vorschau auf third.hoffja.de aus (vom PC aus, Git Bash).
# Fasst auf meinserver nur /opt/third an, hoffja.de bleibt unberührt. Der vorhandene nginx-proxy erkennt
# den Container selbst und holt das Zertifikat. Voraussetzung: Der DNS-Eintrag third.hoffja.de zeigt auf den Server.
# Rückweg auf dem Server: docker compose -f /opt/third/compose.yaml down
set -eu
cd "$(dirname "$0")/.."

# Pakete nur holen, wenn sie fehlen. npm ci scheitert, solange die lokale Vorschau läuft und Dateien sperrt.
[ -d node_modules ] || npm ci --no-audit --no-fund
npm run build
test -f dist/index.html

tar -czf - -C dist . | ssh meinserver 'set -eu
  mkdir -p /opt/third/neu /opt/third/site
  find /opt/third/neu -mindepth 1 -delete
  tar -xzf - -C /opt/third/neu
  test -f /opt/third/neu/index.html
  # Inhalt im vorhandenen Ordner ersetzen. Den Ordner selbst nicht verschieben,
  # sonst zeigt der laufende Container weiter auf den alten Stand.
  rm -rf /opt/third/site.alt
  cp -a /opt/third/site /opt/third/site.alt
  find /opt/third/site -mindepth 1 -delete
  cp -a /opt/third/neu/. /opt/third/site/'
# github-abruf.mjs: Skript des Containers third-github, der die Zahlen für das GitHub-Fenster holt (compose.yaml)
scp -q betrieb/third/compose.yaml betrieb/third/nginx.conf betrieb/third/github-abruf.mjs meinserver:/opt/third/
ssh meinserver 'set -eu
  docker compose -f /opt/third/compose.yaml up -d --force-recreate
  sleep 3
  docker exec third-web nginx -t
  docker ps --filter name=third- --format "{{.Names}} {{.Status}}"
  docker exec nginx-proxy nginx -t 2>&1 | tail -2'
echo "Fertig. Prüfen: https://third.hoffja.de (das Zertifikat braucht beim ersten Mal ein bis zwei Minuten)"
