# Phase 1 fertig

Alle vier Punkte aus Phase 1 sind abgeschlossen:

- `PLAN.md`: Palette mit zwölf Körperfarben, Akzentverteilung, Technik und Phasengrenze.
- `zielbild.png`: 2400 × 2440 px auf `#0D100F`, große Figur mit dem vorhandenen Fotokopf in 9-facher Vergrößerung sowie Posenreihe Walk, Wave, Jump und Talk in 8-facher Vergrößerung. Ohne Glättung. Die drei späteren Posen sind als Entwurf gekennzeichnet.
- `body_idle.png`: transparenter RGBA-Streifen, 96 × 56 px, zwei unterschiedliche Frames zu je 48 × 56 px.
- `body_walk.png`: transparenter RGBA-Streifen, 192 × 56 px, vier unterschiedliche Frames zu je 48 × 56 px in der Reihenfolge der Referenz.

Automatisch geprüft: PNG-Maße, Framezahl und unterschiedliche Frames, ausschließlich Palettenfarben, binäre Transparenz, Fußlinie y = 52, Kinnanker (24, 6 − lift), seitlicher Rand ohne abgeschnittene Pixel und unveränderte Referenzdateien. Zielbild und sämtliche sechs fertigen Körperframes zusätzlich vergrößert visuell geprüft.

`build_phase1.py` enthält die reproduzierbare Pixelzeichnung und die Prüfungen; `pruefung_phase1.json` dokumentiert deren Ergebnisse einschließlich Referenz-Prüfsummen. Ausführung mit Python und Pillow: `python build_phase1.py` (je nach Installation den direkten Python-Pfad verwenden).

**Angehalten nach Phase 1.** Keine Sprite-Streifen für Wave, Jump, Fall oder Talk erstellt. Phase 2 wartet auf Rückmeldung von Claude.
