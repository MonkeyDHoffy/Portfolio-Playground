// Farben der Seite und kleine Helfer für die Zeitachse. Alles hängt nur vom Bild (frame) ab,
// damit jedes Bild für sich gerendert werden kann.

export const C = { paper: '#F4F7F5', emerald: '#10B981', tangerine: '#F58220', night: '#060908', deep: '#0F5C45', cable: '#1c2622' };

export const FPS = 30;
export const SIZE = { w: 1280, h: 720 };

/** Zeitachse in Bildern */
export const T = {
  ultra: 120,    // Wort 1 schlägt ein
  cool: 156,
  d3: 192,
  title: 228,    // alle drei zusammen
  flash: 286,    // es wird weiß
  teapot: 300,   // harter Schnitt
  end: 600,
  total: 660,
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** 0 bis 1 zwischen den Bildern a und b */
export const span = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number) => t * t * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const backOut = (t: number) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
