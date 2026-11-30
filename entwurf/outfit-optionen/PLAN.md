# Outfit-Optionen

## A · Clean Bomber

**Palette:** Jacke `#303936`, Jackenschatten und Bündchen `#252D2A`, Emerald-Futter `#10B981`, Tangerine-Zipper `#F58220`, Shirt und Sneaker `#F4F7F5`, Denim `#29353D`, Denimschatten `#202B32`.

**Idee:** Ein kurzer, weich gerundeter Bomber bewahrt den vertrauten Look und wirkt durch glatte Flächen, schmale Farbakzente und dunkles Denim ruhiger und erwachsener.

## B · Overshirt / Shacket

**Palette:** Hemdjacke `#3D4B42`, Jackenschatten und Kragen `#303D35`, einzelner Emerald-Knopf `#10B981`, Shirt und Sneaker `#F4F7F5`, Chino `#6A6D60`, Chinoschatten `#55594E`.

**Idee:** Das offene, etwas längere Overshirt mit Hemdkragen und Brusttasche verbindet einen entspannten Tech-Alltag mit der klaren Silhouette einer Chino.

## C · Rollkragen + Tech-Jacke

**Palette:** Tech-Jacke `#374044`, Jackenschatten und Kragen `#293236`, Rollkragen `#1C2423`, feine Emerald-Ziplinie `#10B981`, Jogger `#252E2C`, Joggerschatten und Hosenbündchen `#1D2523`, Sneaker `#F4F7F5`.

**Idee:** Ein dunkler Rollkragen, eine geschlossene technische Jacke und schmale Jogger ergeben eine reduzierte, moderne Silhouette mit einer einzigen feinen Emerald-Linie.

## Gemeinsame Gestaltung und Lieferung

- Hintergrund der Vergleichstafel: `#0D100F`; ruhige Nebenflächen: `#151A18`.
- Feine Körperkontur: `#111715`; dezentes Schulterlicht: `#87978F` beziehungsweise `#97A49D` bei C.
- Haut an Hals und Händen: `#E7B894`, flacher Schatten `#CF9A76`; Sneaker-Sohle: `#D5DFD9`. Weitere Nahtdetails verwenden entsättigte Grau- und Grüntöne.
- Eigene SVG-Zeichnungen ohne Verläufe, Logos oder Marken; flache Schatten und geglättete Kanten.
- `option_a_idle.png`, `option_b_idle.png`, `option_c_idle.png`: jeweils transparenter RGBA-Streifen mit 192 × 112 px, zwei Frames zu 96 × 112 px von links nach rechts.
- Körpermitte x = 48, Fußlinie y = 104; Kinnanker im ersten Frame (48, 12), im zweiten Frame (48, 8), entsprechend der Atembewegung der Referenz. Die Beine und die Fußlinie bleiben fest.
- `optionen.png`: 1500 × 1240 px, oben alle drei Figuren etwa 600 px hoch, darunter jeweils etwa 200 px hoch.
- Der Fotokopf wird direkt aus den unveränderten Originalen `referenz/head_jaw.webp` und `referenz/head_upper.webp` zusammengesetzt und glatt skaliert. Er wird weder nachgezeichnet noch auf das Körperraster reduziert. Der Kopf ist etwa 1,2-mal so hoch wie der Körper; Schuhe und Körperhaltung orientieren sich nach rechts.
- Reproduzierbare Zeichnung und PNG-Ausgabe: `node render-optionen.mjs` mit lokal installiertem Google Chrome. SVG-Rasterung in sechsfacher Auflösung für die Sprites, anschließend hochwertige Verkleinerung; die Vergleichstafel wird in doppelter Auflösung gerastert.

Geprüft: PNG-Maße, transparente Hintergründe, teiltransparente geglättete Kanten, unterschiedliche Idle-Frames, feste Fußlinie und die Vergleichstafel in beiden Darstellungsgrößen. Weitere Posen erst nach Auswahl.
