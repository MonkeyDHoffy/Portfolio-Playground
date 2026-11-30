import { Composition } from 'remotion';
import { Film } from './Film';
import { FPS, SIZE, T } from './kit';

/** „ultra coole 3d animation“: zehn Sekunden großer Vorspann, dann dreht sich zehn Sekunden eine Teekanne. */
export function Root() {
  return <Composition id="UltraCool" component={Film} durationInFrames={T.total} fps={FPS} width={SIZE.w} height={SIZE.h} />;
}
