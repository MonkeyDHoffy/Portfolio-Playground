# Video „ultra coole 3d animation“

Quelle des Videos, das im Monitor-Desktop der Seite liegt (`src/components/desktop/Film.tsx`).
Gebaut mit Remotion und Three.js. Dieser Ordner gehört nicht zum Build der Website: Die Seite lädt nur die
fertigen Dateien `public/assets/clips/ultra-coole-3d-animation.mp4` und `.jpg`.

## Ablauf des Videos

| Bilder | Inhalt | Datei |
| --- | --- | --- |
| 0–299 | Vorspann: Flug am Ladekabel entlang, „ULTRA“, „COOL“, „3D“, Titel, weißer Blitz | `src/Intro.tsx` |
| 300–599 | Eine Teekanne dreht sich einmal um sich selbst | `src/Teapot.tsx` |
| 600–659 | „fin.“ | `src/Film.tsx` |

Zeitpunkte, Farben und Größe stehen in `src/kit.ts`. Jedes Bild hängt nur von seiner Nummer ab.

## Neu rendern

Braucht Node und ffmpeg.

```sh
npm ci
npm run studio   # Vorschau im Browser
npm run build    # Video und Standbild neu erzeugen und nach public/assets/clips legen
```

`npm run build` rendert erst eine Vorlage in hoher Qualität (`out/master.mp4`) und rechnet daraus die Datei
für die Website (1280 × 720, 30 Bilder je Sekunde, ohne Ton, etwa 3 MB). Das Standbild ist Bild 262.
Auf einem Rechner ohne Grafikkarte dauert das etwa eine Minute.

Remotion ist für Einzelpersonen und Firmen bis drei Personen kostenlos (Lizenz auf remotion.dev).
