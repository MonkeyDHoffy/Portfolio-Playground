# hoffja.de, Entwurf „Modulkiste“

Entwurf für die neue Portfolio-Seite. Vorschau: https://second.hoffja.de (nicht für Suchmaschinen).
Die bisherige Seite liegt weiter auf dem Zweig `main`.

## Aufbau

- `src/data.mjs`: alle Texte und Projekte. Hier ändern.
- `build.mjs`: baut daraus die statische Seite nach `site/`. Keine Abhängigkeiten.
- `src/styles/main.css`: Gestaltung. Dunkler Emerald-Grund, weiße Schrift, Tangerine als Akzent.
- `src/js/main.js`: Modulkiste und Konsole, Kurzfassung, Kontakt-Ablauf, Spotlight und Aura.
- `src/js/flug.js`: Minispiel „Jannik hebt ab“. Der Highscore landet im Nachrichtenfeld.
- `betrieb/`: Dateien für den Server und `ausspielen.sh`.

## Bauen und ansehen

    node build.mjs
    npx serve site

## Ausspielen

    sh betrieb/ausspielen.sh

Das Skript lädt `site/` per SSH nach `/opt/second` auf meinserver und startet dort einen kleinen
nginx-Container. Der vorhandene nginx-proxy übernimmt Domain und Zertifikat.

## Noch offen im Entwurf

- Das Kontaktformular verschickt in der Vorschau nichts. Auf hoffja.de sendet es über die vorhandene Mail-API.
- Der Knopf „Lebenslauf“ zeigt noch auf den alten Lebenslauf.
- Clips zu den Projekten und Spielen fehlen noch.
- Impressum und Datenschutz verlinken auf die bisherige Seite.
- Nur Deutsch.

Schriften: Archivo und IBM Plex Mono (beide SIL Open Font License), liegen in `src/assets/fonts`.
