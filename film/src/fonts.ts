import { continueRender, delayRender } from 'remotion';
import archivo from '../../public/assets/fonts/archivo.woff2';
import fira from '@fontsource/fira-code/files/fira-code-latin-500-normal.woff2';

// Schriften der Seite: Archivo für Überschriften, Fira Code für Technisches. Das Rendern wartet, bis sie geladen sind.
const wait = delayRender('Schriften laden');
Promise.all([
  new FontFace('Archivo', `url(${archivo})`, { weight: '100 900' }).load(),
  new FontFace('Fira Code', `url(${fira})`, { weight: '500' }).load(),
]).then((faces) => {
  for (const f of faces) (document.fonts as unknown as { add(face: FontFace): void }).add(f);
  continueRender(wait);
}).catch((err) => {
  console.error('Schrift fehlt', err);
  continueRender(wait);
});
