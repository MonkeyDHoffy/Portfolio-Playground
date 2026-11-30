# Phase 2 fertig

Idle und Walk zuerst korrigiert: höchstens 2 px Hals, runder Strickkragen ab y = 8 − lift mit Emerald-Innenseite, kurzer Bomber-Rippbund auf Hüfthöhe um y = 30, Jeans direkt darunter. Hinteres Bein `#22323D`, vorderes `#355062`. Alle vier Walk-Frames haben dieselbe Oberkörperbreite; die Jacke flattert im Gegenschritt nicht aus.

Alle acht Sprite-Streifen sind fertig, RGBA, transparent, pro Frame 48 × 56 px:

- `body_idle.png`: 2 Frames, 96 × 56 px.
- `body_walk.png`: 4 Frames, 192 × 56 px.
- `body_wave.png`: 2 Frames, 96 × 56 px.
- `body_jump.png`: 1 Frame, 48 × 56 px.
- `body_fall.png`: 1 Frame, 48 × 56 px.
- `body_talk.png`: 2 Frames, 96 × 56 px.
- `body_hit.png`: 2 Frames, 96 × 56 px. Treffer von oben mit eingeknickten Knien, hochgezogenen Schultern und hochgerissenen Armen; anschließend nach hinten kippend mit rudernden Armen.
- `body_land.png`: 1 Frame, 48 × 56 px. Hocke mit gebeugten Knien und seitlichen Armen zum Ausbalancieren.

`zielbild_phase2.png` zeigt alle 15 Frames mit dem unveränderten Fotokopf, exakt 8-fach ohne Glättung auf `#0D100F` (2240 × 4160 px). `PLAN.md` enthält die aktualisierte Palette mit zwölf Farben sowie Konstruktion, Lieferung und Reproduktion.

Geprüft: Maße und Framezahlen, unterschiedliche Frames, binäre Transparenz, zwölf Palettenfarben, Füße y = 52, Kinnanker (24, 6 − lift), Kragen ab y = 8 − lift, gleichbleibende Walk-Oberkörperbreite und unveränderte Referenz-Prüfsummen. Vergrößerte Körperübersicht und Zielbild zusätzlich visuell geprüft. Ergebnisse: `pruefung_phase2.json`; Generator: `build_phase2.py`.

**Angehalten nach Phase 2.**
