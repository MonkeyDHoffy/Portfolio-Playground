#!/bin/sh
# Spielt den Ordner site/ auf second.hoffja.de aus (vom PC aus, Git Bash).
# Fasst auf meinserver nur /opt/second an. Der vorhandene nginx-proxy erkennt den neuen Container selbst
# und holt das Zertifikat. Voraussetzung: Der DNS-Eintrag second.hoffja.de zeigt auf den Server.
# Rückweg auf dem Server: docker compose -f /opt/second/compose.yaml down
set -eu
cd "$(dirname "$0")/.."
[ -f site/index.html ] || { echo "site/ fehlt. Erst: node build.mjs"; exit 1; }

tar -czf - site -C betrieb compose.yaml nginx.conf | ssh meinserver 'set -eu
  mkdir -p /opt/second/neu
  rm -rf /opt/second/neu/*
  tar -xzf - -C /opt/second/neu
  # Inhalt im vorhandenen Ordner ersetzen. Den Ordner selbst nicht verschieben,
  # sonst zeigt der laufende Container weiter auf den alten Stand.
  mkdir -p /opt/second/site
  rm -rf /opt/second/site.alt
  cp -a /opt/second/site /opt/second/site.alt
  find /opt/second/site -mindepth 1 -delete
  cp -a /opt/second/neu/site/. /opt/second/site/
  cp /opt/second/neu/compose.yaml /opt/second/compose.yaml
  cp /opt/second/neu/nginx.conf /opt/second/nginx.conf
  docker compose -f /opt/second/compose.yaml up -d --force-recreate
  sleep 3
  docker exec second-web nginx -t
  docker exec second-web nginx -s reload
  sleep 5
  docker ps --filter name=second-web --format "{{.Names}} {{.Status}}"
  docker exec nginx-proxy nginx -t 2>&1 | tail -2'
echo "Fertig. Prüfen: https://second.hoffja.de (das Zertifikat braucht beim ersten Mal ein bis zwei Minuten)"
