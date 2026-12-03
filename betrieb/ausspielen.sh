#!/bin/sh
# Spielt die bisherige hoffja.de (Vite-Bau) auf meinserver aus.
# Fasst auf dem Server nur den Ordner der Portfolio-Seite an und legt vorher eine Sicherung an.
# Aufruf aus Git Bash: sh betrieb/ausspielen.sh
set -eu

ZIEL="${ZIEL:-/opt/webserver/portfolio-html}"

cd "$(dirname "$0")/.."

npm ci --no-audit --no-fund
npm run build
test -f dist/index.html

# Nur weitermachen, wenn im Ziel wirklich die Portfolio-Seite liegt.
if ! ssh meinserver "test -f '$ZIEL/index.html' && grep -q 'Jannik Hoff' '$ZIEL/index.html'"; then
  echo "Abbruch: $ZIEL sieht nicht nach der Portfolio-Seite aus." >&2
  exit 1
fi

STEMPEL="$(date +%Y%m%d-%H%M%S)"

# Neue Dateien werden über die alten gelegt. Es wird nichts gelöscht.
tar -C dist -czf - . | ssh meinserver "set -eu
  cp -a '$ZIEL' '$ZIEL.alt-$STEMPEL'
  tar -xzf - -C '$ZIEL'
  test -f '$ZIEL/index.html'"

echo "Fertig. Sicherung auf dem Server: $ZIEL.alt-$STEMPEL"
echo "Zurück: ssh meinserver \"cp -a '$ZIEL.alt-$STEMPEL/.' '$ZIEL/'\""
