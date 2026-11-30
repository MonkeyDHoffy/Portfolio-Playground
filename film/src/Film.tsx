import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import './fonts';
import { Intro } from './Intro';
import { Teapot } from './Teapot';
import { C, T, easeOut, span } from './kit';

/** Blitz bei jedem Einschlag, am Ende wird das Bild ganz weiß. */
function Flash() {
  const f = useCurrentFrame();
  const hits = [T.ultra, T.cool, T.d3, T.title].reduce((s, at) => Math.max(s, f >= at + 7 ? 0.75 * Math.pow(1 - span(f, at + 7, at + 14), 2) : 0), 0);
  const white = Math.pow(span(f, T.flash, T.teapot - 3), 1.6);
  return (
    <>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 46%, rgba(244, 247, 245, 0.95) 0%, rgba(244, 247, 245, 0.35) 38%, transparent 72%)', opacity: hits }} />
      <AbsoluteFill style={{ background: C.paper, opacity: white }} />
    </>
  );
}

/** Waagerechter Lichtstreifen über dem Titel, wie von einer Kinolinse */
function Streak() {
  const f = useCurrentFrame();
  const t = span(f, T.title + 6, T.title + 40);
  if (t <= 0 || t >= 1) return null;
  const grow = easeOut(span(f, T.title + 6, T.title + 18)), fade = 1 - Math.pow(t, 2);
  const line = (h: number, blur: number, o: number): React.CSSProperties => ({
    position: 'absolute', left: '50%', top: '47%', width: `${grow * 130}%`, height: h, translate: '-50% -50%', opacity: o * fade, filter: `blur(${blur}px)`,
    background: 'linear-gradient(90deg, transparent, rgba(245, 130, 32, 0.9) 22%, rgba(244, 247, 245, 1) 50%, rgba(245, 130, 32, 0.9) 78%, transparent)',
  });
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen' }}>
      <div style={line(46, 22, 0.45)} />
      <div style={line(4, 1.5, 0.95)} />
    </AbsoluteFill>
  );
}

/** Kinobalken und Randschatten: nur im Vorspann. */
function Cinema() {
  const f = useCurrentFrame();
  const bar = 76 * easeOut(span(f, 0, 24));
  return (
    <>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 48%, rgba(0, 0, 0, 0.6) 100%)' }} />
      <AbsoluteFill style={{ background: '#000', opacity: 1 - span(f, 2, 34) }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: '#000' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: '#000' }} />
    </>
  );
}

function End() {
  const f = useCurrentFrame();
  const on = Math.min(span(f, 8, 20), 1 - span(f, 44, 58));
  return (
    <AbsoluteFill style={{ background: '#000', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 600, fontStyle: 'italic', fontSize: 44, letterSpacing: '0.02em', color: C.paper, opacity: on }}>fin.</div>
    </AbsoluteFill>
  );
}

export function Film() {
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <Sequence durationInFrames={T.teapot}>
        <Intro />
        <Streak />
        <Cinema />
        <Flash />
      </Sequence>
      <Sequence from={T.teapot} durationInFrames={T.end - T.teapot}>
        <Teapot />
      </Sequence>
      <Sequence from={T.end}>
        <End />
      </Sequence>
    </AbsoluteFill>
  );
}
