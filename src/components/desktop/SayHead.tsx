import { useEffect, useRef } from 'react';
import { createHead, type Head } from '../../game/head';
import { keepPainted } from '../../lib/repaint';

const ASSETS = '/assets/game/';
const W = 84, H = 100;   // Zeichenfläche in doppelter Auflösung, im Bild 42 × 50 px

/**
 * Kopf der Figur neben ihrem Satz im Bildschirm (Handy und Tablet: Dort gibt es keinen Schreibtisch mit der Figur).
 * Er redet so lange mit, wie die Sprechblase am Schreibtisch für denselben Satz bräuchte.
 */
export function SayHead({ on, text }: { on: boolean; text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const kit = useRef<Head | null>(null);
  const talkUntil = useRef(0);

  useEffect(() => {
    if (!on || !text) return;
    talkUntil.current = performance.now() + Math.min(3200, text.length * 30);
    kit.current?.nudge(0.5);
  }, [on, text]);

  useEffect(() => {
    const c = ref.current, g = c?.getContext('2d');
    // Auf breiten Bildschirmen ist die Zeile ausgeblendet: Dann wird auch nichts geladen oder gezeichnet
    if (!on || !c || !g || !c.offsetParent) return;
    const head = (kit.current ??= createHead(ASSETS));
    head.state.look = { x: 0.35, y: -0.1 };
    let raf = 0, last = 0, syl = 0, sylLen = 0.16, amp = 0.7;
    const paint = () => { g.clearRect(0, 0, W, H); head.draw(g, W / 2 - 3, H - 3, H - 22); };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (!head.ready()) return;
      let open = 0;
      if (now < talkUntil.current) {
        syl += dt / sylLen;
        if (syl >= 1) { syl -= 1; sylLen = 0.11 + Math.random() * 0.15; amp = 0.4 + Math.random() * 0.6; }
        open = Math.sin(syl * Math.PI) * amp;
      }
      head.state.target = open;
      head.update(dt, 0);
      paint();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [on]);

  return <canvas ref={ref} className="wos-say-head" width={W} height={H} aria-hidden />;
}

const PIC = 64;         // Zeichenfläche des kleinen Kopfbilds, im Bild halb so groß

/**
 * Kleines rundes Kopfbild neben dem Namen (Stories am Handy). Steht still: gezeichnet, sobald das Foto geladen ist,
 * und noch einmal, wenn der Browser die Fläche geleert hat (lib/repaint.ts).
 */
export function HeadPic() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current, g = c?.getContext('2d');
    if (!c || !g) return;
    const head = createHead(ASSETS);
    let timer = 0, tries = 0;
    const paint = () => {
      window.clearTimeout(timer);
      if (!head.ready()) { if (tries++ < 80) timer = window.setTimeout(paint, 120); return; }
      g.clearRect(0, 0, PIC, PIC);
      head.draw(g, PIC / 2, PIC + 3, PIC * 1.12);
    };
    paint();
    const release = keepPainted(c, paint);
    return () => { window.clearTimeout(timer); release(); };
  }, []);
  return <canvas ref={ref} className="wsy-head" width={PIC} height={PIC} aria-hidden />;
}
