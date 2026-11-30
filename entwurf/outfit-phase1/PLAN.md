# Phase 1 – Bomberjacke für hoffja.de

## Palette

Zwölf deckende Körperfarben, zusätzlich vollständige Transparenz. Die Fotokopf-Farben und der Hintergrund des Zielbilds gehören nicht zur Sprite-Palette.

| Farbe | Hex | Verwendung |
| --- | --- | --- |
| Dunkle Kontur | `#111713` | 1 px äußerer Umriss, keine schwarze Fläche |
| Anthrazit dunkel | `#202925` | Jackenschatten, Rippbündchen, hinteres Hosenbein |
| Anthrazit | `#303B35` | Bomberjacke |
| Anthrazit hell | `#46564D` | Falten, Rippstruktur und Nähte |
| Randlicht | `#81968A` | Einzelne Pixel an Schultern und Rücken |
| Emerald | `#10B981` | Offenes Kragenfutter, 1 px Streifen an Ärmel- und Saumbündchen |
| Tangerine | `#F58220` | Ein kleiner Reißverschluss-Zipper, kein Patch oder Logo |
| Weiß | `#F4F7F5` | T-Shirt und weiße Sneaker |
| Weiß schattiert | `#B8C8C0` | Shirtkragen, Schnürung und Sneaker-Sohlen |
| Denim | `#293B47` | Dunkle Jeans, vorderes Bein |
| Haut | `#E7B894` | Hals und Hände, aus der bisherigen Körperpalette |
| Hautschatten | `#CF9A76` | Hintere Hand, Hals- und Handschatten |

## Zeichnung und Bewegung

Die Pixel werden von Hand als ganzzahlige Rechtecke, Linien und abgestufte Polygone im endgültigen Raster **48 × 56 px** gesetzt. Kein Bildgenerator, keine geglätteten Formen, keine Verläufe, kein Herunterrechnen einer Illustration. `build_phase1.py` setzt diese Zeichnung reproduzierbar mit Pillow zusammen. Es lädt nichts aus dem Internet und führt `referenz/walker.js` nicht aus.

Die kurze Jacke hat einen offenen Rippkragen, gerippte Ärmelabschlüsse und einen gerippten Saum. Helles T-Shirt und Emerald-Futter bleiben am Kragen sichtbar. Der Zipper besteht aus wenigen Tangerine-Pixeln. Die Sneaker zeigen nach rechts; Schulter- und Rückenlicht halten die dunkle Silhouette auf `#0D100F` lesbar.

Körpermitte **x = 24**, Kinnanker **(24, 6 − lift)**, Fußlinie des stehenden Fußes einschließlich Außenkontur **y = 52**. Oberhalb y = 6 erscheinen bei den fertigen Sprites ausschließlich Halspixel einschließlich Halskontur. Der Jackenkragen beginnt erst bei y = 12 − lift. Außenkonturen sind genau eine Rasterzelle breit, Transparenz ist binär (Alpha 0 oder 255).

Die Gelenke für Idle und Walk werden aus `pose()` der Referenz übernommen: x- und y-Koordinaten sowie Schrittauslenkung werden verdoppelt; `lift = 1` hebt Hals und Oberkörper entsprechend dem Auftrag um **eine** Zielrasterzeile. Hüfte und Fußlinie bleiben verankert. Walk-Reihenfolge: Ausfallschritt, Durchgang mit angehobenem hinterem Fuß, Gegenschritt, Durchgang mit angehobenem vorderem Fuß. Nur der schwingende Fuß steigt in den Durchgangsframes um vier Pixel. Die Arme schwingen wie in der Vorlage gegenläufig zu den Beinen.

## Lieferung und Vorschau

- `body_idle.png`: **96 × 56 px**, zwei Frames nebeneinander, RGBA.
- `body_walk.png`: **192 × 56 px**, vier Frames nebeneinander, RGBA.
- `zielbild.png`: **2400 × 2440 px**, Hintergrund `#0D100F`; große vollständige Figur **9×**, Körperdetail und Posenreihe **8×**, jeweils Nearest Neighbour.
- Der Fotokopf wird aus `head_jaw.webp` und `head_upper.webp` in der Referenz-Reihenfolge zusammengesetzt, mit geschlossenem Mundspalt dahinter wie in `drawHead()`. Die beiden Fotodateien bleiben unverändert. Keine Retusche, keine neu gezeichneten Augen oder Brauen. Kinnreferenz **(200.5, 500)**; Anzeigehöhe **56 Pixel**, etwa 1,2 × die Körperhöhe zwischen Kinnanker und Fußlinie. Die Vorschau skaliert auch den Fotokopf ohne Glättung.
- Die Posenreihe zeigt **walk, wave, jump, talk** mit aufgesetztem Fotokopf. Wave, Jump und Talk sind als **Entwurf** markierte Einzelansichten ausschließlich innerhalb des Zielbilds. In `walker.js` fehlen eigene Jump-/Talk-Gelenke; hier folgen die Vorschaugesten der Beschreibung im Auftrag (Arme hoch beziehungsweise vorderer Arm gestikuliert).
- `pruefung_phase1.json`: prüfbare Maße, Frameanker, Gelenke, Farbzahlen und SHA-256 der unveränderten Referenzen.

**Phasengrenze:** Es werden ausschließlich Idle und Walk als Sprite-Streifen fertiggestellt. Keine Wave-, Jump-, Fall- oder Talk-Streifen, keine Website-Integration. Phase 2 beginnt erst nach Rückmeldung.
