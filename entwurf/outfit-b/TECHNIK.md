# Option B · Overshirt / Shacket

## Raster und Dateien

Transparente RGBA-PNGs; jedes Frame ist 96 × 112 px groß. Die Frames stehen ohne Zwischenraum von links nach rechts. Die Figur und die Schuhe orientieren sich nach rechts; der unveränderte Fotokopf behält seine ursprüngliche Blickrichtung. Körpermitte und Kopfanker liegen bei x = 48. Die tiefste sichtbare Sohlenzeile ist in jedem Frame exakt y = 104, einschließlich der Kantenglättung. Unterhalb bleiben alle Pixel transparent. Bei angezogenen Beinen erreicht jeweils nur der tiefere Fuß diese Referenzlinie.

| Datei | Frames | PNG-Maße |
| --- | ---: | --- |
| `body_idle.png` | 2 | 192 × 112 |
| `body_walk.png` | 4 | 384 × 112 |
| `body_wave.png` | 2 | 192 × 112 |
| `body_jump.png` | 1 | 96 × 112 |
| `body_fall.png` | 1 | 96 × 112 |
| `body_talk.png` | 2 | 192 × 112 |
| `body_hit.png` | 2 | 192 × 112 |
| `body_land.png` | 1 | 96 × 112 |

## Kopfmaß und Proportionen

**Kopfhöhe für die Website: konstant 82 px im Körperraster**, entsprechend 73,21 % der Framehöhe von 112 px. Dieser Wert bezeichnet die vollständige Original-Bildfläche von 407 × 516 px und ist direkt als `HEAD_H = 82` verwendbar, wenn Körper und Kopf in Einheiten des 96 × 112-Rasters gezeichnet werden. Nicht den bisherigen Pixelkörper-Faktor von vier zusätzlich anwenden.

Im neutralen Stand beträgt die Körperhöhe vom Kinn bis zur Fußlinie `104 − 8 = 96 px`. Damit ist das Verhältnis **82 / 96 = 0,854**. In der zweiten Atemphase sind es 82 / 97 = 0,845. Der Körper nutzt den verfügbaren Rasterraum stärker aus als zuvor; Rumpf und Schultern sind breiter, der Hals ist kurz. Aufgrund des auf 112 px begrenzten Körperrasters muss auch die bisherige nominale Kopfhöhe von 110,4 px angepasst werden.

Die Originale enthalten transparente Ränder. Bei Alpha ≥ 128 reicht die gemeinsame sichtbare Kopffläche von x = 15 bis 393 und y = 4 bis 499. Glatt skaliert sind das etwa **60,23 px sichtbare Breite und 78,82 px sichtbare Höhe**. Die nominale Breite der gesamten Bildfläche beträgt 64,68 px. Die Rumpfschultern sind rund 54 px breit (90 % der sichtbaren Kopfbreite); einschließlich der gerundeten Ärmelansätze ergeben sich etwa 56,5 px (94 %). Weiter außen liegende Ellenbogen und Hände zählen nicht zur Schulterbreite.

Zwischen Kinnanker und Kragen beziehungsweise Shirt liegen maximal etwa **3 px sichtbare Halshaut**. Der Kopf behält in allen Posen die gleiche Größe. Bei Sprung, Treffer und Landung steigt das Verhältnis zur vertikal zusammengedrückten Körperhöhe entsprechend der Pose; die Figur erhält dabei keinen künstlich schrumpfenden Kopf.

## Kinnanker je Frame

Frame-Indizes sind nullbasiert. Die y-Werte wurden aus den fertigen PNGs gelesen: oberste Zeile mit Alpha > 0 in den acht lokalen Spalten x = 44–51. Eine zweite Messung mit Alpha ≥ 128 liefert dieselben Werte. Oberhalb dieser Zeile sind alle acht Spalten vollständig transparent; auch kleine Filterränder wurden entfernt.

| Datei | Frame | Kinnanker (x, y) | Kinn bis Sohle | Kopf / Körper | Pose |
| --- | ---: | --- | ---: | ---: | --- |
| `body_idle.png` | 0 | (48, 8) | 96 px | 0,854 | neutral |
| `body_idle.png` | 1 | (48, 7) | 97 px | 0,845 | 1 px Atemhebung; Füße fest |
| `body_walk.png` | 0 | (48, 8) | 96 px | 0,854 | Schritt, vorderes Bein voraus |
| `body_walk.png` | 1 | (48, 8) | 96 px | 0,854 | Durchgang, hinterer Fuß angehoben |
| `body_walk.png` | 2 | (48, 8) | 96 px | 0,854 | Gegenschritt, hinteres Bein voraus |
| `body_walk.png` | 3 | (48, 8) | 96 px | 0,854 | Durchgang, vorderer Fuß angehoben |
| `body_wave.png` | 0 | (48, 8) | 96 px | 0,854 | erhobene offene Hand rechts neben dem Kinn |
| `body_wave.png` | 1 | (48, 8) | 96 px | 0,854 | zweite Handstellung |
| `body_jump.png` | 0 | (48, 18) | 86 px | 0,953 | Knie hoch, Füße angezogen, beide Arme hoch |
| `body_fall.png` | 0 | (48, 8) | 96 px | 0,854 | längere Beinhaltung, Arme seitlich |
| `body_talk.png` | 0 | (48, 8) | 96 px | 0,854 | offene Hand gestikuliert |
| `body_talk.png` | 1 | (48, 8) | 96 px | 0,854 | höherer Unterarm |
| `body_hit.png` | 0 | (48, 22) | 82 px | 1,000 | Oberkörper 14 px tiefer, Schultern hoch, Knie gebeugt |
| `body_hit.png` | 1 | (48, 14) | 90 px | 0,911 | Rückwärtsneigung, ein Fuß frei, beide Arme rudern |
| `body_land.png` | 0 | (48, 26) | 78 px | 1,051 | Oberkörper 18 px tiefer, kompakte Hocke |

Beim Walk bleiben Kopfanker, Rumpf und Schulterbreite konstant. Beine und Armschwung wechseln; die gesamte Außenkontur einschließlich der bewegten Hände und Schuhe kann sich dabei natürlich verändern. Winkhände liegen oberhalb der Schultern seitlich neben dem unteren Kopfbereich, innerhalb des Körperframes. Hit 0 ist die Reaktion auf einen Schlag von oben; ein fallender Gegenstand gehört nicht zum Körper-Sprite. Für Sprung und Fall setzt die Website zusätzlich die Weltposition der gesamten Figur; die lokale Fußreferenz bleibt 104.

## Fotokopf zusammensetzen und positionieren

Originale ausschließlich lesen: `../referenz/head_upper.webp` und `../referenz/head_jaw.webp`, beide 407 × 516 px. In einer separaten transparenten Bildfläche gleicher Größe zuerst die Mundspalt-Füllung `fillRect(75, 396, 251, 9)` in `#3A1416` zeichnen, dann `head_jaw`, dann `head_upper`, jeweils unverändert bei (0, 0). Das entspricht `drawHead()` aus der Referenz. Beide Teile vor dem Skalieren bei Originalauflösung zusammensetzen und anschließend gemeinsam glatt skalieren. So entsteht keine Linie durch getrennt gefilterte Alpha-Kanten. Der Bereich x = 100–299, y = 395–405 wurde auf vollständig geschlossene Deckung geprüft. Gesicht, Augen und Haare wurden nicht nachgezeichnet oder retuschiert.

Quellanker: **CHIN = (200,5; 500)**, HH = 516. Für einen Körpermaßstab `S` in Bildschirm-Pixeln je Rasterpixel:

```js
const chinScreenX = bodyScreenLeft + 48 * S;
const chinScreenY = bodyScreenTop + anchorY * S;
const headScale = (82 / 516) * S;

ctx.save();
ctx.translate(chinScreenX, chinScreenY);
ctx.rotate(headAngle); // normalerweise 0; Hit 1 in der Vorschau: -18°
ctx.scale(headScale, headScale);
ctx.translate(-200.5, -500);
ctx.imageSmoothingEnabled = true;
ctx.imageSmoothingQuality = 'high';
ctx.drawImage(composedOriginalHead, 0, 0, 407, 516);
ctx.restore();
```

`headAngle` ist in Radiant; −18° entsprechen `-Math.PI / 10`. Die Neigung für Hit 1 ist eine optionale passende Kopfrotation zur bereits im Sprite enthaltenen Rückwärtsneigung. Der Anker bleibt auch dort (48, 14). Der Kopf ragt über das transparente Körperframe nach oben hinaus: im Stand liegt die ursprüngliche Bildoberkante bei `8 − 500 × 82 / 516 = −71,46`. Beim Compositing dafür Platz lassen und den Kopf nicht auf 96 × 112 px beschneiden. Körper-Sprites enthalten keine Fotokopf-Pixel.

## Palette

| Verwendung | Hex |
| --- | --- |
| Hemdjacke | `#3D4B42` |
| Jackenschatten, Kragen, Ärmelbündchen | `#303D35` |
| einzelner Emerald-Knopf | `#10B981` |
| Shirt und vordere Sneaker | `#F4F7F5` |
| Chino, dunkler und kühler als vorher | `#59635E` |
| Chinoschatten | `#454F49` |
| Chino-Lichtnaht, vorn / hinten | `#7A877E` / `#59665D` |
| Haut / Hautschatten | `#E7B894` / `#CF9A76` |
| Kontur | `#111715` |
| Schulterlicht | `#87978F` |
| dezente Jackennähte | `#77867C` |
| weitere Knöpfe / Manschettenknopf | `#91A095` / `#9BA79E` |
| Sneaker hinten / Sohle / Schnürung | `#E1E9E4` / `#D5DFD9` / `#9CA9A2` |
| Vorschau-Hintergrund | `#0D100F` |

Tangerine `#F58220` bleibt als erlaubter Website-Akzent verfügbar; Option B verwendet es nicht. Alle Körperflächen sind flach, ohne Verläufe, Logos oder Marken.

## Vorschau, Reproduktion und Prüfung

`zielbild.png` ist 3100 × 3370 px groß: alle 15 Frames mit direkt aus den Originaldateien zusammengesetztem Fotokopf, einheitlicher Maßstab mit rund 500 px Standhöhe, darunter eine vollständige Reihe mit rund 200 px Standhöhe und ein Vergleich der bisherigen und neuen Option B bei gleicher Gesamtfigurhöhe. Komprimierte Posen fallen bei gleichem Maßstab entsprechend niedriger aus. Auch der Vorher-Kopf verwendet die geschlossene, gemeinsam skalierte Fotomontage.

Reproduktion aus dem Projektordner: `node b_final/render-b.mjs`. Benötigt werden nur Node.js und das lokal installierte Google Chrome unter `C:/Program Files/Google/Chrome/Application/chrome.exe`. Es werden keine Internet-Skripte oder Pakete geladen und kein Referenzcode ausgeführt. Die eigenen SVG-Körper werden sechsfach gerastert und hochwertig verkleinert; die Tafel wird zweifach gerastert. Die Fotoköpfe werden direkt aus den Originalpixeln skaliert, ohne Umweg über das kleine Körperraster.

Automatisch geprüft: alle acht PNG-Maße, 15 Frames, transparente Ränder, geglättete Alpha-Kanten, unterschiedliche Animationsframes, Kinnanker sowohl mit Alpha > 0 als auch Alpha ≥ 128, keine Kontamination durch Hände/Kragen oberhalb des Halses, tiefste Sohlenzeile 104 und geschlossene Fotokopf-Naht. Die Messwerte stehen in `pruefung.json`. Stand, Aktion und Tafel wurden zusätzlich visuell geprüft.

SHA-256 der unveränderten Fotodateien; vor und nach dem abschließenden Render identisch:

```text
head_upper.webp  0CB7A845F9A00E099B04BB689C867DC7DABA21BDB81F8642FA769BBAE3422886
head_jaw.webp    760EA5C3DD6FC1450C5D73AD513978157A523977F4E07B6D03A279C81012B0C8
```
