# Zehn freundliche Augen-Optionen

Die Übersicht `augen_optionen.png` enthält die Optionen 1–10 im 5 × 2-Raster, rechts Kachel 0 als Referenz und unten dieselben zehn Köpfe mit 120 px Höhe. Jede große Kachel ist 446 × 605 px groß; der Fotokopf wird mit seinen unveränderten 407 × 516 px eingesetzt. Hintergrund: `#0d100f`.

## Gemeinsames Koordinaten- und Zeichenmodell

- Alle Werte in Kopf-Pixeln, vor jeder Skalierung. Augenmitten links `(136,248)`, rechts `(263,254)`; Brauenanker links `(132,197)`, rechts `(268,202)`. Links/rechts bezeichnet die Bildseite.
- Foto: geschlossener Mund, Unterkiefer zuerst, Oberkopf darüber; Mundfläche wie in walker.js dahinter. Die Quelldateien bleiben unverändert. Nur die gezeichneten Augen-/Lid- und Brauenflächen liegen darüber. Keine Filter oder Retusche des übrigen Fotos.
- Overlays werden mit Pillow bei 4× Auflösung gezeichnet und mit Lanczos auf 407 × 516 px reduziert. Das Foto selbst bleibt in der großen Darstellung in Originalauflösung. Der separat beigelegte Generator `zeichne_optionen.py` enthält alle Kurven und Parameter.
- Neue Optionen: Sklera `#f2eee4`, Pupille `#211810`, Lidkontur `#594132`, grafische Haut/Lider `#d0a586`, Lichtpunkte `#ffffff`. Natürlich grüne Iris: Grundton `#5E8A5A`, dunkler Rand `#3E5E3C`, hellere Innenzone `#7E9E70`. Konzentrische, flache Farbzonen: voller Irisradius für den Rand, `88 %` für den Grundton, `68 %` für die Innenzone; bei Punktaugen entsprechend beide Ellipsenradien skalieren, ohne getrennte Pupille. Keine schwarze Außenfassung, keine zusätzlichen Schatten. Die deckende grafische Lidbasis ist eine Ellipse mit Radien `(35,22)` um jedes Auge; sie verdeckt das Fotoauge auch bei schmalen Öffnungen und Punktaugen. Kachel 0 bleibt unverändert.
- Iris und Pupille sind Kreise mit angegebenen Radien, Mittelpunkt relativ zur Augenmitte `(+0.8,+0.6)`; ein kleiner Lichtpunkt bei `(-3.7,-4)`, Radius `2.1`. Alle Inhalte auf die Augenöffnung clippen. Die abgebildete Blickrichtung ist bei allen Varianten ruhig und nahezu mittig.

### Lidkurven

Für Mandelaugen mit `r=rx`, oberer Höhe `t` und unterer Höhe `b` ist die lokale Öffnung:

```text
M(-r,0)
C(-0.55r,-4t/3; +0.55r,-4t/3; +r,0)    // Oberlid
C(+0.55r,+4b/3; -0.55r,+4b/3; -r,0)    // Unterlid
Z
```

Ovale und Punktaugen verwenden Ellipsen mit horizontalem Radius `rx` und vertikalem Radius `ry`; Option 10 verwendet einen durch das Oberlid beschnittenen Kreis. Lidstriche haben runde Enden. `t` und `b` geben die tatsächlichen Kurvenhöhen an, keine Kontrollpunktabstände.

### Brauenkurven

Jede Braue ist eine quadratische Kurve relativ zum festen Anker. `s=-1` links und `s=+1` rechts. Mit halber Spannweite `L`, Bogenparameter `A`, äußerem Abfall `D` und Strichdicke `w`:

```text
M(-s*L,-D/2) Q(s*3,-A; s*L,+D/2)
```

Einfarbige Brauen, runde Enden und Übergänge. Die Zusatzrotation um den Anker beträgt bei allen Varianten `0°`. Der Winkel der Sehne von innen nach außen ist `atan(D/(2L))` in Bildkoordinaten, positiv nach unten; die linken und rechten Brauen sind gespiegelt. `A` beschreibt den Kontrollpunkt, die tatsächliche Bogenhöhe ist kleiner.

## Optionen

### 1. Entspannt

Kleine Mandelaugen und flache Brauen vermitteln einen gelassenen, zugänglichen Blick.

- **Augen/Lider:** Mandelöffnung `rx=28, t=17, b=14` gemäß obiger Kurve; Irisradius `16`, Pupillenradius `9`. Konturstärke `2.4`.
- **Farben:** Iris bzw. Punktauge: Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; Braue `#624a36`; übrige Farben wie oben.
- **Brauen:** `L=31, A=9, D=3, w=7`; Zusatzrotation `0°`, Sehnenwinkel innen → außen `2.77°` abwärts (gespiegelt).
- **Blinzeln:** obere und untere Öffnungskurve gemeinsam zur unten beschriebenen Schlusskurve führen; Hautbasis bleibt stehen.

### 2. Augenlächeln

Die angehobenen Unterlider lassen den Blick warm mitlächeln, ohne die Augen aufzureißen.

- **Augen/Lider:** Mandelöffnung `rx=29, t=18, b=13` gemäß obiger Kurve; Irisradius `17`, Pupillenradius `9`. Konturstärke `2.6`. Zusätzliches lächelndes Unterlid: `M(-29,13) Q(0,-1;29,13)`, dadurch Scheitel `y=6`; unterhalb Hautfüllung, Lidstrich `1.8`, auf die Augenöffnung clippen.
- **Farben:** Iris bzw. Punktauge: Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; Braue `#69503a`; übrige Farben wie oben.
- **Brauen:** `L=32, A=12, D=4, w=7.5`; Zusatzrotation `0°`, Sehnenwinkel innen → außen `3.58°` abwärts (gespiegelt).
- **Blinzeln:** obere und untere Öffnungskurve gemeinsam zur unten beschriebenen Schlusskurve führen; Hautbasis bleibt stehen.

### 3. Zufrieden

Halb geschlossene Augen und sanfte Bögen wirken entspannt und zufrieden.

- **Augen/Lider:** Mandelöffnung `rx=29, t=8, b=10` gemäß obiger Kurve; Irisradius `16`, Pupillenradius `9`. Konturstärke `2.7`.
- **Farben:** Iris bzw. Punktauge: Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; Braue `#654e39`; übrige Farben wie oben.
- **Brauen:** `L=30, A=8, D=2, w=6.5`; Zusatzrotation `0°`, Sehnenwinkel innen → außen `1.91°` abwärts (gespiegelt).
- **Blinzeln:** obere und untere Öffnungskurve gemeinsam zur unten beschriebenen Schlusskurve führen; Hautbasis bleibt stehen.

### 4. Punkt & Ruhe

Grüne, leicht ovale Punktaugen und kurze Brauen reduzieren den Ausdruck auf ruhige Freundlichkeit.

- **Augen/Lider:** Grüne Ellipse `rx=8.5, ry=10.5`, Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; keine Sklera, keine getrennte Iris/Pupille, keine offene Kontur. Lichtpunkt `(-2.5,-3)`, Radius `1.5`. Geschlossene Lidkurve unverändert `#38291e`.
- **Farben:** Iris bzw. Punktauge: Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; Braue `#654d37`; übrige Farben wie oben.
- **Brauen:** `L=24, A=7, D=2, w=6.5`; Zusatzrotation `0°`, Sehnenwinkel innen → außen `2.39°` abwärts (gespiegelt).
- **Blinzeln:** obere und untere Öffnungskurve gemeinsam zur unten beschriebenen Schlusskurve führen; Hautbasis bleibt stehen.

### 5. Warme Ovale

Schmale Ovale mit großer grüner Iris wirken aufmerksam und weich, ohne einen großen weißen Augenrand.

- **Augen/Lider:** Ellipse `rx=21`, oberer vertikaler Radius `25`, unterer vertikaler Radius `23`; Irisradius `17`, Pupillenradius `10.5`. Konturstärke `2.2`.
- **Farben:** Iris bzw. Punktauge: Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; Braue `#604832`; übrige Farben wie oben.
- **Brauen:** `L=28, A=10, D=3, w=7`; Zusatzrotation `0°`, Sehnenwinkel innen → außen `3.07°` abwärts (gespiegelt).
- **Blinzeln:** obere und untere Öffnungskurve gemeinsam zur unten beschriebenen Schlusskurve führen; Hautbasis bleibt stehen.

### 6. Sanfter Lidstrich

Eine breite, flache Mandelform mit betontem Oberlid gibt dem Gesicht einen erwachsenen, ruhigen Ausdruck.

- **Augen/Lider:** Mandelöffnung `rx=32, t=13, b=10` gemäß obiger Kurve; Irisradius `15`, Pupillenradius `8.5`. Konturstärke `1.4`. Oberlid separat mit Stärke `3.3` betonen.
- **Farben:** Iris bzw. Punktauge: Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; Braue `#65503a`; übrige Farben wie oben.
- **Brauen:** `L=33, A=6, D=2, w=5.5`; Zusatzrotation `0°`, Sehnenwinkel innen → außen `1.74°` abwärts (gespiegelt).
- **Blinzeln:** obere und untere Öffnungskurve gemeinsam zur unten beschriebenen Schlusskurve führen; Hautbasis bleibt stehen.

### 7. Offen & zugewandt

Leicht zur Gesichtsmitte angehobene Brauen öffnen den Ausdruck und vermitteln freundliches Interesse.

- **Augen/Lider:** Mandelöffnung `rx=27, t=19, b=15` gemäß obiger Kurve; Irisradius `17`, Pupillenradius `9.5`. Konturstärke `2.3`.
- **Farben:** Iris bzw. Punktauge: Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; Braue `#664d36`; übrige Farben wie oben.
- **Brauen:** `L=31, A=10, D=10, w=7`; Zusatzrotation `0°`, Sehnenwinkel innen → außen `9.16°` abwärts (gespiegelt).
- **Blinzeln:** obere und untere Öffnungskurve gemeinsam zur unten beschriebenen Schlusskurve führen; Hautbasis bleibt stehen.

### 8. Weiche Brauen

Breitere, einfarbige Brauen mit runden Enden geben den kleinen Augen einen warmen, markanten Rahmen.

- **Augen/Lider:** Mandelöffnung `rx=26, t=17, b=13` gemäß obiger Kurve; Irisradius `16`, Pupillenradius `9`. Konturstärke `2.4`.
- **Farben:** Iris bzw. Punktauge: Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; Braue `#6a5139`; übrige Farben wie oben.
- **Brauen:** `L=33, A=12, D=3, w=11`; Zusatzrotation `0°`, Sehnenwinkel innen → außen `2.60°` abwärts (gespiegelt).
- **Blinzeln:** obere und untere Öffnungskurve gemeinsam zur unten beschriebenen Schlusskurve führen; Hautbasis bleibt stehen.

### 9. Leise Gelassenheit

Schmale Augen und fast waagerechte, feine Brauen vermitteln eine unaufgeregte, klare Präsenz.

- **Augen/Lider:** Mandelöffnung `rx=30, t=11, b=10` gemäß obiger Kurve; Irisradius `15`, Pupillenradius `8.5`. Konturstärke `1.8`.
- **Farben:** Iris bzw. Punktauge: Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; Braue `#654d38`; übrige Farben wie oben.
- **Brauen:** `L=30, A=4, D=0, w=4`; Zusatzrotation `0°`, Sehnenwinkel innen → außen `0.00°` abwärts (gespiegelt).
- **Blinzeln:** obere und untere Öffnungskurve gemeinsam zur unten beschriebenen Schlusskurve führen; Hautbasis bleibt stehen.

### 10. Vertraut, weicher

Die runde Grundform der heutigen Augen bleibt erkennbar, mit weniger Sklera, mehr Lid und leichteren Brauen.

- **Augen/Lider:** Kreis `r=26`, Irisradius `18`, Pupillenradius `10`. Entspanntes Oberlid bei `y=-10` relativ zur Augenmitte: sichtbare Öffnung ist der Kreisteil darunter. Die Lidkante reicht von `x=-24` bis `+24`; Konturstärke `2.5`. Zweiter Lichtpunkt bei `(+4.5,+4)`, Radius `1`.
- **Farben:** Iris bzw. Punktauge: Grundton `#5E8A5A`, Rand `#3E5E3C`, Innenzone `#7E9E70`; Braue `#614832`; übrige Farben wie oben.
- **Brauen:** `L=33, A=11, D=4, w=9`; Zusatzrotation `0°`, Sehnenwinkel innen → außen `3.47°` abwärts (gespiegelt).
- **Blinzeln:** obere und untere Öffnungskurve gemeinsam zur unten beschriebenen Schlusskurve führen; Hautbasis bleibt stehen.

## Blinzeln und kleine Darstellung

Für den normierten Verschluss `q` von 0 (offen) bis 1 (geschlossen) an jedem Kurvenpunkt `(x,y)` die Zielkurve `c(x)=2−4·(1−(x/rx)²)` verwenden und `y(q)=(1−q)·y+q·c(x)` setzen. Ober- und Unterlid konvergieren so vollständig; auch die runde Variante wird über ihre beschnittene Öffnung interpoliert. Die Öffnung ist stets die Clipmaske für Sklera, Iris, Pupille und Reflexe. Bei `q=1` keine Augenfüllung mehr zeichnen, sondern nur die geschlossene Lidkurve. Bei Punktaugen dieselbe Maske benutzen und am Ende eine dunkle Schlusskurve mit Stärke `2.5` zeichnen. Die Brauen bleiben unabhängig.

Für Option 2 bleibt das zusätzliche Unterlid innerhalb der interpolierten Clipmaske. Ein Blinkzyklus kann wie in der Referenz mit `q=sin(π·phase)` über 160 ms laufen; Abstand z. B. 2.2–6.2 s. Blickbewegung sanft begrenzen, etwa ±2 px horizontal/±1 px vertikal, und ausschließlich Iris/Pupille/Reflexe verschieben. Extreme Auslenkung und stark federnde Pupillen würden die ruhige Wirkung wieder abschwächen.

Die Miniaturreihe zeigt 120 px **Kopfhöhe**. In walker.js ist der Kopfanteil nominell `34/56` der Figurhöhe: 140–300 px Figurhöhe entsprechen deshalb etwa 85–182 px Kopfhöhe. Die Zeichnung wurde ergänzend bei 85 und 182 px sowie mit halbem und vollständigem Lidschluss kontrolliert. Beim Skalieren durchgehend Subpixelkoordinaten und Kantenglättung verwenden. Kleine Lichtpunkte dürfen in der Miniatur verschwinden; Lidkontur, Pupille und Brauen sollen lesbar bleiben.

## Kachel 0: heutiger Stand

Aus dem gelesenen Canvas-Code nachgebaut; walker.js wurde nicht ausgeführt. Statischer Vergleich mit `head.open=0`, `head.blink=0`, `head.squint=0`, Brauenhub 0 und zentrierter Iris `(e.x,e.y)=(0,0)`. Die dynamische Federbewegung ist im Standbild nicht dargestellt.

- Augenradius `ER=33`, Irisradius `IR=19`, Pupillenradius `PR=9`; Schatten bei `(+2,+4)`, Radius `35`, `rgba(40,25,15,0.25)`.
- Sklera radial `#ffffff → #f4f2ec (75 %) → #d9d5cb`, Fokus `(-8,-10)`; Iris radial `#3b2414 → #7a5230 (55 %) → #4a2f1a`, Pupille `#120c08`. Pillow nähert die Canvas-Radialverläufe mit konzentrischen Farbbändern an.
- Lichtpunkte bei `(-7,-7)`, Radius `6`, und `(+6,+6)`, Radius `2.6`, Weiß mit 95 % Deckkraft. Oberlid deckt 20 % des Augendurchmessers ab, Kante `y=-19.8`, Haut `#dcae8b`, Strich `#5a3a28`, Stärke `3`. Unterlidkreis bei `(0,53.46)`, Radius `31.35`. Augenaußenkontur `#1d1d1b`, Stärke `4`.
- Brauen je Anker: `M(-s·39,0) Q(s·6,-13; s·39,6)`, doppelt gestrichen: außen `28 / #1d1d1b`, innen `20 / #4a3020`, runde Enden; Sehnenwinkel `4.40°` abwärts, gespiegelt.

## Reproduktion und Integrität

`zeichne_optionen.py` verwendet ausschließlich lokale Referenzdateien, Python-Standardbibliothek und das bereits vorhandene Pillow. Es lädt keinen Code aus dem Internet. SHA-256 der drei Referenzdateien wird vor und nach dem Zeichnen geprüft.
