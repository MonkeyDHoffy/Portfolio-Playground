# Option B – Sitzen und Tippen

Die Figur sitzt nach rechts zum Terminal. Outfit, flache Flächen, geglättete Konturen und Palette entsprechen `../b_final/`: Overshirt `#3D4B42`, Schatten `#303D35`, Chino `#59635E` / `#454F49`, Sneaker `#F4F7F5`, Haut `#E7B894` / `#CF9A76`, Emerald `#10B981`. Der Stuhl verwendet Anthrazit/Graphit mit einer kleinen Emerald-Naht. Tastenkappen sind ohne Beschriftung, mit dezenten Emerald-Akzenten.

## Dateien und Raster

Alle vier Ebenen sind transparente RGBA-PNGs. Ein Pixel entspricht genau einem Rasterpixel aus `b_final/`; beim Zusammensetzen alle Ebenen mit demselben Faktor skalieren.

| Datei | Frames | PNG-Maße | Inhalt |
| --- | ---: | --- | --- |
| `chair.png` | 1 | 84 × 116 px | Dreiviertel-Seitenansicht, Lehne, Sitz, Gasfeder, fünf Speichen und fünf Rollen |
| `keyboard.png` | 1 | 48 × 25 px | Flache Tastatur in leichter Draufsicht |
| `body_sit.png` | 1 | 96 × 112 px | Ruhige Sitzpose, Hände auf Tastaturhöhe |
| `body_type.png` | 3 | 288 × 112 px | Drei Frames à 96 × 112 px, horizontal ohne Zwischenraum |

Die Körper-PNGs enthalten ausschließlich den Körper. Fotokopf, Stuhl, Tastatur, Tisch und Monitor sind nicht hineingerechnet. Tisch und Monitor sind nur in der Vorschau enthalten. Alle vier Ebenen besitzen vollständig transparente Außenränder.

## Sitz-, Hand- und Tastaturanker

Koordinaten beginnen jeweils links oben. Die folgenden Positionen beziehen sich auf das lokale Körperframe von 96 × 112 px, unabhängig von seiner Position im Spritesheet.

| Bezug | In der jeweiligen Ebene | Im Körperkoordinatensystem |
| --- | --- | --- |
| Hüftkontakt / Sitzauflage | Stuhl **(50, 73)** | Körper **(43, 73)**, in allen Frames fest |
| Stuhl-Bildursprung | Stuhl (0, 0) | **(−7, 0)** |
| Tastatur-Bildursprung | Tastatur (0, 0) | **(59, 44)** |
| Tastenreferenz unter den Fingern | Tastatur **(25, 7)** | Körper **(84, 51)** |

Damit gilt exakt: `chairLeft = bodyLeft + (43 − 50) × S`, `chairTop = bodyTop + (73 − 73) × S`. Die Hüftauflage liegt auf der Sitzfläche; die Oberschenkel gehen nach rechts, die Unterschenkel nach unten. Becken, Beine und Füße bleiben beim Tippen fest. Die tiefste Körperzeile einschließlich Alpha-Kanten ist wie bei `b_final/` y = 104. Die Rollen reichen im gemeinsamen Koordinatensystem bis y = 114.

Die hintere Tastaturkante läuft ungefähr von Körper (61, 52) nach (94, 48); die vordere bis (104, 56) und (70, 60). Die Tastatur darf rechts über das Körperframe hinausragen. Sie ist eine eigene Ebene und darf nicht auf dessen 96 px Breite beschnitten werden. Der transparente Rand der Tastatur gehört zu den angegebenen Bildmaßen und Offsets.

| Pose / Frame | Hinteres Handgelenk | Vorderes Handgelenk |
| --- | --- | --- |
| Sitzen 0 | (80, 46) | (73, 49) |
| Tippen 0 | (80, 45) | (73, 49) |
| Tippen 1 | (80, 46) | (73, 47,5) |
| Tippen 2 | (80, 45,5) | (73, 48,5) |

Die Finger reichen von den Handgelenken nach rechts und leicht nach unten zur Tastenfläche. Vorder- und Hinterhand wechseln sich ab; Unterarme folgen. Beim zweiten Tippframe sinken Hals und Schultern um 1 px, das Becken bleibt fest. Die Hände bleiben weit unterhalb des Halsansatzes.

## Kinnanker und Fotokopf

Die Anker wurden aus den fertigen PNGs gemessen: oberste Zeile mit Alpha > 0 in den lokalen Spalten x = 44–51. Alpha ≥ 128 liefert dieselben Werte. Oberhalb davon sind alle acht Spalten vollständig transparent.

| Datei | Frame (nullbasiert) | Quellrechteck (x, y, w, h) | Kinnanker |
| --- | ---: | --- | --- |
| `body_sit.png` | 0 | (0, 0, 96, 112) | **(48, 8)** |
| `body_type.png` | 0 | (0, 0, 96, 112) | **(48, 8)** |
| `body_type.png` | 1 | (96, 0, 96, 112) | **(48, 9)** |
| `body_type.png` | 2 | (192, 0, 96, 112) | **(48, 8)** |

Kopfgröße und Montage entsprechen `b_final/TECHNIK.md`: `HEAD_H = 82` Rasterpixel, Quellbild 407 × 516 px, Quell-Kinnanker **(200,5; 500)**. Die unveränderten Originale `../referenz/head_jaw.webp` und `../referenz/head_upper.webp` zunächst bei Originalauflösung gemeinsam zusammensetzen: Mundspaltfüllung `fillRect(75, 396, 251, 9)` in `#3A1416`, dann Jaw, dann Upper. Erst diese gemeinsame Fläche glatt auf die Anzeigegröße skalieren. Die Originaldateien werden ausschließlich gelesen. Gesicht und Haare werden nicht nachgezeichnet.

Die Kopfrotation bleibt in allen vier Posen 0. Der Kopf folgt dem jeweiligen gemessenen Kinnanker. Bei y = 8 liegt seine nominale Bildoberkante bei etwa y = −71,46, bei y = 9 bei −70,46. Für den Kopf deshalb oberhalb des Körperframes Platz lassen. Er wird nicht auf 96 × 112 px beschnitten.

## Ebenenreihenfolge und Einbau

Reihenfolge von hinten nach vorn: **Stuhl → optionaler Tisch → Körper → Fotokopf → Tastatur**. Die Tastaturvorderkante überdeckt einen kleinen Teil der Fingerspitzen und verbindet Hände und Tasten optisch. Eine Tischplatte kann unter der Tastatur bei etwa y = 58–65 verlaufen. Im Beispiel ist `head` die zuvor bei Originalauflösung zusammengesetzte Kopf-Fläche; alle Bilder sind bereits geladen.

```js
// left/top: Bildschirmposition der linken oberen Ecke des Körperframes.
// S: Bildschirm-Pixel je Rasterpixel, für alle Ebenen identisch.
const frame = typing ? Math.floor(elapsedMs / 110) % 3 : 0;
const chinY = typing && frame === 1 ? 9 : 8;
const sheet = typing ? bodyType : bodySit;

ctx.save();
ctx.translate(left, top);
ctx.scale(S, S);
ctx.imageSmoothingEnabled = true;
ctx.imageSmoothingQuality = 'high';
ctx.drawImage(chair, -7, 0, 84, 116);
// Optional: Tisch an dieser Stelle zeichnen.
ctx.drawImage(sheet, frame * 96, 0, 96, 112, 0, 0, 96, 112);

ctx.save();
ctx.translate(48, chinY);
ctx.scale(82 / 516, 82 / 516);
ctx.translate(-200.5, -500);
ctx.drawImage(head, 0, 0, 407, 516);
ctx.restore();

ctx.drawImage(keyboard, 59, 44, 48, 25);
ctx.restore();
```

Empfohlener Loop: **0 → 1 → 2 → 0**, je 110 ms, Gesamtdauer 330 ms. Auch der Übergang 2 → 0 enthält nur eine kleine Handbewegung; Hals/Schultern stehen in beiden Frames bei y = 8. Ohne Terminalaktivität `body_sit.png` anzeigen. Bei eingeschränkter Bewegung ebenfalls die Ruhepose verwenden.

## Vorschau und Prüfung

`zielbild.png` (2720 × 1260 px) zeigt Ruhepose und alle drei Tippframes nebeneinander: oben mit etwa 500 px Figurhöhe, unten mit etwa 200 px. Hintergrund `#0D100F`. Der Maßstab beträgt oben ungefähr 2,85 und unten 1,14 Bildschirm-Pixel je Rasterpixel. Der Fotokopf wird direkt aus der original aufgelösten Montage skaliert. Körper, Stuhl und Tastatur kommen in der Vorschau aus den tatsächlich gelieferten PNGs. Tisch und dunkler Monitorrahmen mit angedeutetem Terminal dienen nur der Wirkung und sind keine zusätzlichen Liefer-Ebenen. `pruefung_detail.png` zeigt die Montage größer zur Sichtprüfung.

Reproduktion aus dem Projektordner:

```powershell
node sitz/render-sitz.mjs
```

Benötigt nur Node.js und das bereits lokal vorhandene Chrome unter `C:/Program Files/Google/Chrome/Application/chrome.exe`. Keine externen Skripte, Pakete oder Downloads. Die Zeichnungen werden wie in `b_final/` sechsfach gerastert und hochwertig verkleinert; die Vorschau zweifach. `render-sitz.mjs` schreibt nur seine eigenen Ergebnisse in `sitz/` und verwendet ein separates temporäres Browserprofil.

`pruefung.json` protokolliert die tatsächlichen PNG-Maße, vier Körperframes, Kinnanker bei zwei Alpha-Schwellen, transparente Außenränder, geglättete Kanten und die geschlossene Kopfnaht. Für sämtliche Loop-Übergänge werden unterschiedliche Handpixel und unveränderte Pixel ab y = 72 geprüft. Die Montage und beide Vorschaugrößen wurden visuell geprüft.

SHA-256 der Fotokopf-Originale, vor und nach dem Render identisch:

```text
head_upper.webp  0CB7A845F9A00E099B04BB689C867DC7DABA21BDB81F8642FA769BBAE3422886
head_jaw.webp    760EA5C3DD6FC1450C5D73AD513978157A523977F4E07B6D03A279C81012B0C8
```
