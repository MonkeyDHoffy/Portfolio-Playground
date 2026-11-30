# Bomberjacke für hoffja.de – Phase 1 und Phase 2

**Aktueller Stand: Phase 2 fertig.** Die Palette und Konstruktionsangaben unten enthalten die freigegebenen Korrekturen. Das ursprüngliche `zielbild.png`, `build_phase1.py` und `pruefung_phase1.json` dokumentieren Phase 1; der aktuelle Generator ist `build_phase2.py`.

## Palette

Zwölf deckende Körperfarben, zusätzlich vollständige Transparenz. Die Fotokopf-Farben und der Hintergrund des Zielbilds gehören nicht zur Sprite-Palette.

| Farbe | Hex | Verwendung |
| --- | --- | --- |
| Dunkle Kontur | `#111713` | 1 px äußerer Umriss, keine schwarze Fläche |
| Anthrazit dunkel | `#202925` | Jackenschatten und Rippbündchen |
| Anthrazit | `#303B35` | Bomberjacke |
| Anthrazit hell | `#46564D` | Falten, Rippstruktur und Nähte |
| Randlicht | `#81968A` | Einzelne Pixel an Schultern und Rücken, Jeansnaht, Sneaker-Schatten und Sohlen |
| Emerald | `#10B981` | Offenes Kragenfutter, 1 px Streifen an Ärmel- und Saumbündchen |
| Tangerine | `#F58220` | Ein kleiner Reißverschluss-Zipper, kein Patch oder Logo |
| Weiß | `#F4F7F5` | T-Shirt und weiße Sneaker |
| Denim dunkel | `#22323D` | Hinteres Hosenbein, Jeansschatten |
| Denim vorne | `#355062` | Vorderes Hosenbein |
| Haut | `#E7B894` | Hals und Hände, aus der bisherigen Körperpalette |
| Hautschatten | `#CF9A76` | Hintere Hand, Hals- und Handschatten |

## Zeichnung und Bewegung

Die Pixel werden von Hand als ganzzahlige Rechtecke, Linien und abgestufte Polygone im endgültigen Raster **48 × 56 px** gesetzt. Kein Bildgenerator, keine geglätteten Formen, keine Verläufe, kein Herunterrechnen einer Illustration. `build_phase2.py` setzt die aktuelle Zeichnung reproduzierbar mit Pillow zusammen und verwendet die unveränderten Kopf- und Schrift-Hilfsfunktionen aus `build_phase1.py`. Es lädt nichts aus dem Internet und führt `referenz/walker.js` nicht aus.

Die kurze Jacke hat einen runden Strickkragen mit Emerald-Innenseite, gerippte Ärmelabschlüsse und einen gerippten Saum auf Hüfthöhe **y = 30** (bei Hit 0 und Land y = 31). Keine Revers: Unter dem flachen Rundkragen verlaufen die Reißverschlusskanten gerade. Direkt unter dem Rippbund ist Jeans sichtbar. Helles T-Shirt und Emerald-Futter bleiben am Kragen sichtbar. Der Zipper besteht aus wenigen Tangerine-Pixeln. Die Sneaker zeigen nach rechts; Schulter- und Rückenlicht halten die dunkle Silhouette auf `#0D100F` lesbar.

Körpermitte und Kopfanschluss **x = 24**, Kinnanker **(24, 6 − lift)**, Fußlinie des stehenden Fußes einschließlich Außenkontur **y = 52**. Oberhalb y = 6 erscheinen bei den fertigen Sprites ausschließlich Halspixel einschließlich Halskontur. Der Jackenkragen beginnt bei **y = 8 − lift**: genau zwei Halszeilen zwischen Kinnanker und Kragen. Auch erhobene Hände bleiben innerhalb dieser oberen Rastergrenze. Außenkonturen sind genau eine Rasterzelle breit, Transparenz ist binär (Alpha 0 oder 255).

Die Walk-Schrittauslenkung und Reihenfolge folgen `pose()` der Referenz im doppelten Raster: Ausfallschritt, Durchgang mit angehobenem hinterem Fuß, Gegenschritt, Durchgang mit angehobenem vorderem Fuß. Nur der schwingende Fuß steigt in den Durchgangsframes um vier Pixel. `lift = 1` hebt Hals, Kragen und Schultern um **eine** Zielrasterzeile; Hüfte und Fußlinie bleiben verankert. Wegen der kürzeren Jacke beginnen die Jeansbeine jetzt bereits auf y = 31. Die Arme schwingen innerhalb fester seitlicher Grenzen: Oberkörper einschließlich Arme und Kontur in allen vier Walk-Frames **x = 10 bis 37**. Der Jackenrumpf ist in Frames 0/2 beziehungsweise 1/3 pixelgleich; im Gegenschritt flattert nichts nach außen.

## Phase 1: Lieferung und Vorschau (Historie)

- `body_idle.png`: **96 × 56 px**, zwei Frames nebeneinander, RGBA.
- `body_walk.png`: **192 × 56 px**, vier Frames nebeneinander, RGBA.
- `zielbild.png`: **2400 × 2440 px**, Hintergrund `#0D100F`; große vollständige Figur **9×**, Körperdetail und Posenreihe **8×**, jeweils Nearest Neighbour.
- Der Fotokopf wird aus `head_jaw.webp` und `head_upper.webp` in der Referenz-Reihenfolge zusammengesetzt, mit geschlossenem Mundspalt dahinter wie in `drawHead()`. Die beiden Fotodateien bleiben unverändert. Keine Retusche, keine neu gezeichneten Augen oder Brauen. Kinnreferenz **(200.5, 500)**; Anzeigehöhe **56 Pixel**, etwa 1,2 × die Körperhöhe zwischen Kinnanker und Fußlinie. Die Vorschau skaliert auch den Fotokopf ohne Glättung.
- Die Posenreihe zeigt **walk, wave, jump, talk** mit aufgesetztem Fotokopf. Wave, Jump und Talk sind als **Entwurf** markierte Einzelansichten ausschließlich innerhalb des Zielbilds. In `walker.js` fehlen eigene Jump-/Talk-Gelenke; hier folgen die Vorschaugesten der Beschreibung im Auftrag (Arme hoch beziehungsweise vorderer Arm gestikuliert).
- `pruefung_phase1.json`: prüfbare Maße, Frameanker, Gelenke, Farbzahlen und SHA-256 der unveränderten Referenzen.

**Phasengrenze Phase 1:** Damals wurden ausschließlich Idle und Walk als Sprite-Streifen fertiggestellt. Phase 2 ist mit der aktuellen Rückmeldung freigegeben und abgeschlossen.

## Phase 2: Korrekturen und neue Posen

Zuerst wurden Idle und Walk korrigiert, exportiert und anhand von `kontrolle_korrekturen.png` in 8-facher Vergrößerung geprüft. Erst danach wurden die sechs neuen Posen gezeichnet. Die zusätzliche Denimfarbe ersetzt das bisherige Weiß schattiert `#B8C8C0`; dessen Aufgabe übernimmt das vorhandene Randlicht. Somit weiterhin **maximal zwölf deckende Farben** über alle Körperframes, zusätzlich Transparenz. Die Fotokopf-Farben zählen nicht zur Körperpalette.

| Sprite-Streifen | Frames | Maße | Bewegung |
| --- | ---: | --- | --- |
| `body_idle.png` | 2 | 96 × 56 | Atmung, lift 0/1 |
| `body_walk.png` | 4 | 192 × 56 | Feste Bomberform und Oberkörperbreite, Beine und Armschwung wechseln |
| `body_wave.png` | 2 | 96 × 56 | Vorderer Arm winkt mit zwei Handstellungen; Geste nach Referenz, Hände innerhalb des Rasters |
| `body_jump.png` | 1 | 48 × 56 | Beide Arme nach oben; Fußanker bleibt für die äußere Sprungbewegung auf y = 52 |
| `body_fall.png` | 1 | 48 × 56 | Arme seitlich ausgebreitet |
| `body_talk.png` | 2 | 96 × 56 | Vorderer Unterarm gestikuliert in zwei Stellungen |
| `body_hit.png` | 2 | 96 × 56 | 0: Treffer von oben, Knie eingeknickt, Schultern hochgezogen, Arme reflexartig hoch. 1: Schultern hinter der Hüfte, nach hinten kippend, Arme rudern asymmetrisch |
| `body_land.png` | 1 | 48 × 56 | Hocke mit deutlich nach außen gebeugten Knien und Armen seitlich zum Ausbalancieren |

Alle **15 Frames** sind RGBA mit binärer Transparenz, jeweils 48 × 56 px, ohne Glättung. Hit und Land beugen die Knie über ausdrücklich gesetzte Hüft-, Knie- und Knöchelpunkte. Dabei bleibt der geforderte Kinnanker fest; bei Hit 1 ist die Hüfte gegenüber den Schultern nach rechts versetzt, sodass der Körper nach hinten kippt.

`zielbild_phase2.png`: **2240 × 4160 px**, alle 15 Frames mit dem unveränderten Fotokopf, in einem Raster mit vier Spalten, **exakt 8-fach** mit Nearest Neighbour auf `#0D100F`. Der Kopf wird wie in Phase 1 aus den beiden unveränderten Referenzebenen zusammengesetzt und am Kinnanker angesetzt. `kontrolle_phase2.png` zeigt zusätzlich alle Körper ohne Kopf in 8-facher Vergrößerung (**1840 × 2400 px**).

`pruefung_phase2.json` dokumentiert Maße, Framezahlen, Gelenke, Kinnanker, Kragenhöhe, Saumhöhe, Walk-Breite, die zwölf Farben und Referenz-Prüfsummen. Der Generator prüft unterschiedliche Frames, ausschließlich Palettenfarben, binäre Transparenz, Fußlinie y = 52, Kinnanschluss, Kragenbeginn, freie seitliche Ränder und die unveränderten Referenzdateien gegen die Prüfsummen aus Phase 1. Zielbild und Körperübersicht werden zusätzlich visuell geprüft.

Reproduktion mit Python und Pillow: `python build_phase2.py`; in dieser Umgebung ist der funktionierende Interpreter `C:\Users\jonek\AppData\Local\Programs\Python\Python313\python.exe`. `build_phase1.py` bleibt als historische Zeichnung erhalten und würde beim direkten Ausführen wieder die alten Idle-/Walk-Dateien schreiben; für aktuelle Exporte ausschließlich `build_phase2.py` verwenden.

**Anhalten nach Phase 2.** Keine Website-Integration und keine weiteren Posen beauftragt.
