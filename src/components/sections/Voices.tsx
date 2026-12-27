import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { voices } from '../../data/voices';
import { ConfirmPopup } from '../ui/ConfirmPopup';
import { ReactiveHeading } from '../ui/ReactiveHeading';
import { EdgeGlow } from '../ui/EdgeGlow';
import { calmMotion } from '../../lib/motion';

const AUTOPLAY_SPEED = 42;
const DRAG_THRESHOLD_PX = 16;
const INERTIA_FALLOFF = 3.2;
const SWIPE_DIRECTION_MIN_VELOCITY = 40;
/** So oft steht die Kartenreihe hintereinander, damit das Laufband auch sehr breite Fenster lückenlos füllt. */
const COPIES = 4;
/** So viele Durchläufe hat die Animation des Laufbands. Sie startet in der Mitte und reicht in jede Richtung für Tage. */
const LAPS = 20000;
/** Zugriff der Zeiger-Ereignisse auf das Laufband (siehe Effekt in Voices). */
type Band = { read: () => void; place: () => void; sync: () => void };
const IDLE_BAND: Band = { read: () => {}, place: () => {}, sync: () => {} };

export function Voices() {
  const { t, lang } = useLang();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const lastFrameRef = useRef(0);
  const offsetRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const lastPointerXRef = useRef(0);
  const lastPointerYRef = useRef(0);
  const lastPointerTimeRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isHoveringRef = useRef(false);
  const hoverResumeSpeedRef = useRef(AUTOPLAY_SPEED);
  const didDragRef = useRef(false);
  const inertiaVelocityRef = useRef(0);
  const autoplaySpeedRef = useRef(AUTOPLAY_SPEED);
  const suppressClickUntilRef = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);
  const isVisibleRef = useRef(true);
  const bandRef = useRef<Band>(IDLE_BAND);
  const [isDragging, setIsDragging] = useState(false);
  const marqueeVoices = Array.from({ length: COPIES }, () => voices).flat();

  const [liPopup, setLiPopup] = useState<{
    open: boolean; url: string; name: string; company: boolean; anchorEl: HTMLElement | null;
  }>({ open: false, url: '', name: '', company: false, anchorEl: null });

  const openLiPopup = (url: string, name: string, company: boolean, el: HTMLElement) => {
    setLiPopup({ open: true, url, name, company, anchorEl: el });
  };
  const closeLiPopup = () => setLiPopup(s => ({ ...s, open: false }));

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    // Das Laufband ist eine Animation, die der Browser selbst abspielt (transform, ohne Arbeit im Haupt-Thread).
    // Von Hand bewegt wird es nur beim Ziehen und im Nachlauf danach. Die Stelle steckt in der Zeit der Animation:
    // ein Durchlauf (loopWidth) dauert `dur`. Sie startet in der Mitte von LAPS Durchläufen, damit sie in beide
    // Richtungen laufen kann, ohne ans Ende zu kommen.
    let anim: Animation | null = null;
    // „Weniger Bewegung“: Das Band läuft nicht von allein (lib/motion.ts). Ziehen und der Nachlauf danach bleiben.
    const own = () => (calmMotion() ? 0 : autoplaySpeedRef.current);
    let aligned = false;      // das stehende Band ist einmal ausgerichtet
    // Länge eines Durchlaufs: vom Anfang der ersten Reihe bis zum Anfang ihrer ersten Wiederholung
    let loopWidth = 0;
    let dur = 0;
    let raf = 0;

    /** Stelle aus der Animation lesen (px, 0 … loopWidth). */
    const read = () => {
      if (!anim || !dur) return;
      const t = Number(anim.currentTime) || 0;
      offsetRef.current = ((((t % dur) + dur) % dur) / dur) * loopWidth;
    };
    /** Stelle in die Animation schreiben. */
    const place = () => {
      if (!anim || !loopWidth) return;
      offsetRef.current = ((offsetRef.current % loopWidth) + loopWidth) % loopWidth;
      anim.currentTime = dur * (LAPS / 2) + (offsetRef.current / loopWidth) * dur;
    };
    const stopLoop = () => { cancelAnimationFrame(raf); raf = 0; lastFrameRef.current = 0; };

    /** Nachlauf nach dem Ziehen: läuft Bild für Bild, bis der Schwung weg ist, dann übernimmt wieder die Animation. */
    const loop = (time: number) => {
      raf = 0;
      if (!lastFrameRef.current) lastFrameRef.current = time;
      const dt = Math.min((time - lastFrameRef.current) / 1000, 0.032);
      lastFrameRef.current = time;
      offsetRef.current += (own() + inertiaVelocityRef.current) * dt;
      inertiaVelocityRef.current *= Math.exp(-INERTIA_FALLOFF * dt);
      if (Math.abs(inertiaVelocityRef.current) < 4) inertiaVelocityRef.current = 0;
      place();
      if (inertiaVelocityRef.current !== 0) raf = requestAnimationFrame(loop);
      else sync();
    };

    /** Stellt ein, wer das Laufband gerade bewegt: niemand, der Nachlauf oder die Animation. */
    const sync = () => {
      if (!anim) return;
      const speed = own();
      const swing = inertiaVelocityRef.current;
      // Es steht: außer Sicht, beim Ziehen und unter dem Cursor
      if (!isVisibleRef.current || isDraggingRef.current || (speed === 0 && swing === 0)) {
        stopLoop();
        if (anim.playState !== 'paused') anim.pause();
        return;
      }
      if (swing !== 0) {
        if (anim.playState !== 'paused') { anim.pause(); read(); }
        if (!raf) raf = requestAnimationFrame(loop);
        return;
      }
      stopLoop();
      const rate = speed < 0 ? -1 : 1;
      if (anim.playbackRate !== rate) anim.playbackRate = rate;
      if (anim.playState !== 'running') anim.play();
    };

    const build = () => {
      const first = track.children[0] as HTMLElement | undefined;
      const again = track.children[voices.length] as HTMLElement | undefined;
      const width = first && again ? again.offsetLeft - first.offsetLeft : 0;
      if (anim && width === loopWidth) return;
      // Bei neuer Breite an derselben Stelle weitermachen (anteilig)
      read();
      const part = loopWidth > 0 ? offsetRef.current / loopWidth : 0;
      stopLoop();
      anim?.cancel();
      anim = null;
      loopWidth = width;
      if (width <= 0) return;
      dur = (width / AUTOPLAY_SPEED) * 1000;
      offsetRef.current = part * width;
      anim = track.animate(
        [{ transform: 'translateX(0)' }, { transform: `translateX(${-width}px)` }],
        { duration: dur, iterations: LAPS, easing: 'linear' },
      );
      anim.pause();
      anim.onfinish = () => { place(); sync(); };
      place();
      // Steht das Band, beginnt die erste Karte bündig mit der Überschrift statt halb im Verlauf am Rand
      if (calmMotion() && !aligned && again) {
        aligned = true;
        const edge = track.parentElement?.parentElement?.getBoundingClientRect().left ?? 0;
        const now = Math.min(...[first, again].map((el) => el!.getBoundingClientRect().left).filter((x) => x >= edge - width / 2));
        offsetRef.current += now - edge;
        place();
      }
      sync();
    };

    build();
    const sizeWatch = new ResizeObserver(build);
    sizeWatch.observe(track);
    bandRef.current = { read, place, sync };

    return () => {
      bandRef.current = IDLE_BAND;
      sizeWatch.disconnect();
      stopLoop();
      anim?.cancel();
      anim = null;
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const obs = new IntersectionObserver(
      ([entry]) => { isVisibleRef.current = entry.isIntersecting; bandRef.current.sync(); },
      { threshold: 0 }
    );
    obs.observe(section);
    return () => obs.disconnect();
  }, []);

  useEffect(() => () => document.body.classList.remove('voice-card-hovered'), []);

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    pointerIdRef.current = e.pointerId;
    didDragRef.current = false;
    inertiaVelocityRef.current = 0;
    bandRef.current.read();
    bandRef.current.sync();
    dragStartXRef.current = e.clientX;
    dragStartYRef.current = e.clientY;
    dragStartOffsetRef.current = offsetRef.current;
    lastPointerXRef.current = e.clientX;
    lastPointerYRef.current = e.clientY;
    lastPointerTimeRef.current = e.timeStamp;
  };

  const moveDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;

    const dx = e.clientX - dragStartXRef.current;
    const dy = e.clientY - dragStartYRef.current;
    if (!didDragRef.current && Math.abs(dx) >= DRAG_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) + 2) {
      didDragRef.current = true;
      isDraggingRef.current = true;
      setIsDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      bandRef.current.sync();
    }

    if (didDragRef.current) {
      offsetRef.current = dragStartOffsetRef.current - dx;
      bandRef.current.place();
      const dt = (e.timeStamp - lastPointerTimeRef.current) / 1000;
      if (dt > 0) {
        const pointerDx = e.clientX - lastPointerXRef.current;
        const sampleVelocity = -(pointerDx / dt);
        inertiaVelocityRef.current = inertiaVelocityRef.current * 0.35 + sampleVelocity * 0.65;
      }
    }

    lastPointerXRef.current = e.clientX;
    lastPointerYRef.current = e.clientY;
    lastPointerTimeRef.current = e.timeStamp;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;

    if (didDragRef.current) {
      isDraggingRef.current = false;
      setIsDragging(false);
      const totalDx = lastPointerXRef.current - dragStartXRef.current;
      const velocity = inertiaVelocityRef.current;
      let direction = 0;

      if (Math.abs(velocity) >= SWIPE_DIRECTION_MIN_VELOCITY) {
        direction = Math.sign(velocity);
      } else if (Math.abs(totalDx) >= DRAG_THRESHOLD_PX) {
        direction = -Math.sign(totalDx);
      }

      if (direction !== 0) {
        // Unter der Maus steht das Band: Dann gilt die neue Richtung, sobald die Maus es wieder freigibt
        const speed = direction * Math.abs(AUTOPLAY_SPEED);
        if (isHoveringRef.current) hoverResumeSpeedRef.current = speed;
        else autoplaySpeedRef.current = speed;
      }

      suppressClickUntilRef.current = Date.now() + 260;
    } else {
      inertiaVelocityRef.current = 0;
    }
    bandRef.current.sync();

    pointerIdRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore release errors from edge cases
      }
    }
  };

  const cancelDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    pointerIdRef.current = null;
    inertiaVelocityRef.current = 0;
    bandRef.current.sync();
  };

  const pauseAutoplayOnHover = () => {
    if (isHoveringRef.current) return;
    isHoveringRef.current = true;
    hoverResumeSpeedRef.current = autoplaySpeedRef.current === 0 ? AUTOPLAY_SPEED : autoplaySpeedRef.current;
    autoplaySpeedRef.current = 0;
    inertiaVelocityRef.current = 0;
    bandRef.current.sync();
  };

  const resumeAutoplayAfterHover = () => {
    if (!isHoveringRef.current) return;
    isHoveringRef.current = false;
    autoplaySpeedRef.current = hoverResumeSpeedRef.current || AUTOPLAY_SPEED;
    bandRef.current.sync();
  };

  return (
    // Ebene 3: Die Bahn der Wackelkopf-Figur (game/stage.js, Ebene 2) läuft hinter den Karten durch
    <section className="voices-section" ref={sectionRef} style={{ padding: '40px 40px', position: 'relative', zIndex: 3 }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, color: 'rgba(255,255,255,0.5)' }}>
          <ReactiveHeading text={t('voices.title')} style={{ fontSize: 'clamp(1.8rem, 4.2vw, 3rem)', margin: '0' }} />
        </div>

        <div
          className={`voices-marquee-viewport${isDragging ? ' is-dragging' : ''}`}
          style={{ marginTop: -74, marginBottom: -90 }}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={cancelDrag}
          onMouseEnter={pauseAutoplayOnHover}
          onMouseLeave={resumeAutoplayAfterHover}
        >
          <div
            ref={trackRef}
            className="voices-marquee-track"
          >
            {marqueeVoices.map((v, i) => (
              <figure
                key={`${v.id}-${i}`}
                className={`voice-card${v.profileUrl && !v.wink ? ' voice-card-link' : ''}`}
                aria-hidden={i >= voices.length ? true : undefined}
                onMouseEnter={() => document.body.classList.add('voice-card-hovered')}
                onMouseLeave={() => document.body.classList.remove('voice-card-hovered')}
                onClick={(e) => {
                  if (!v.profileUrl || v.wink) return;
                  if (Date.now() < suppressClickUntilRef.current) return;
                  openLiPopup(v.profileUrl, v.sender, !!v.avatar.logo, e.currentTarget as HTMLElement);
                }}
              >
                <EdgeGlow />
                <blockquote className="voice-quote">{v.text[lang]}</blockquote>
                <figcaption className="voice-who">
                  <span className={`voice-avatar${v.avatar.logo ? ' is-logo' : ''}`} style={v.avatar.logo ? undefined : { background: v.avatar.color }}>
                    {v.avatar.image ? (
                      <img src={v.avatar.image} alt="" loading="lazy" />
                    ) : (
                      v.avatar.initials
                    )}
                  </span>
                  <span>
                    <span className="voice-name">
                      {v.sender}
                      {v.wink && <span className="voice-wink" title="AI-generated">😉</span>}
                    </span>
                    <span className={`voice-src${v.profileUrl && !v.wink ? ' is-li' : ''}`}>
                      {v.source ? v.source[lang] : v.profileUrl && !v.wink ? 'LinkedIn ↗' : t('voices.wink')}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        .voices-marquee-viewport {
          width: calc(100vw - 80px);
          margin-left: 50%;
          transform: translateX(-50%);
          overflow: hidden;
          /* viel Luft oben und unten, damit der Schein der Karten weich ausläuft statt abgeschnitten zu werden */
          padding: 90px 0;
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 60px, #000 calc(100% - 60px), transparent 100%);
          -webkit-mask-composite: source-in;
          mask-image: linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 60px, #000 calc(100% - 60px), transparent 100%);
          mask-composite: intersect;
          touch-action: pan-y;
          cursor: grab;
          user-select: none;
        }
        .voices-marquee-viewport.is-dragging {
          cursor: grabbing;
        }
        .voices-marquee-track {
          display: flex;
          gap: 16px;
          width: max-content;
          will-change: transform;
        }
        .voice-card {
          position: relative;
          isolation: isolate;
          flex-shrink: 0;
          width: min(380px, 78vw);
          margin: 0;
          padding: 24px;
          border-radius: 16px;
          background: #121a16;
          display: grid;
          grid-template-rows: 1fr auto;
          gap: 18px;
        }
        .voice-card-link { cursor: pointer; }
        .voice-quote {
          margin: 0;
          font-size: 16px;
          line-height: 1.55;
          color: rgba(244,247,245,0.9);
        }
        .voice-who { display: flex; align-items: center; gap: 12px; }
        .voice-avatar {
          width: 48px; height: 48px; border-radius: 50%; flex: none; overflow: hidden;
          display: flex; align-items: center; justify-content: center;
          color: #000; font-family: var(--ff-mono); font-weight: 700; font-size: 14px;
          box-shadow: 0 0 0 2px var(--emerald);
        }
        .voice-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .voice-avatar.is-logo { width: 96px; border-radius: 0; box-shadow: none; }
        .voice-avatar.is-logo img { object-fit: contain; }
        .voice-name { display: block; font-weight: 700; font-size: 15px; line-height: 1.2; }
        .voice-wink { margin-left: 6px; font-size: 13px; }
        .voice-src {
          display: block; font-family: var(--ff-mono); font-size: 11.5px;
          letter-spacing: 0.04em; text-transform: uppercase; color: rgba(244,247,245,0.55);
        }
        .voice-src.is-li { color: var(--emerald); }
        @media (max-width: 860px) {
          .voices-section {
            padding: 28px 20px !important;
          }
          .voices-marquee-track {
            gap: 12px;
          }
          .voice-card {
            width: min(84vw, 380px);
          }
        }
        @media (max-width: 640px) {
          .voices-marquee-viewport {
            width: 100%;
            margin-left: 0;
            transform: none;
            -webkit-mask-image: none;
            mask-image: none;
          }
          .voices-marquee-track {
            gap: 10px;
          }
          .voice-card {
            width: min(86vw, 340px);
            padding: 20px;
          }
        }
      `}</style>

      <ConfirmPopup
        isOpen={liPopup.open}
        anchorEl={liPopup.anchorEl}
        icon="💼"
        title={t(liPopup.company ? 'popup.siteTitle' : 'popup.liTitle')}
        message={
          liPopup.company
            ? lang === 'de'
              ? `Du wirst zur Website von ${liPopup.name} weitergeleitet.`
              : `You'll be redirected to the ${liPopup.name} website.`
            : lang === 'de'
            ? `Du wirst zum LinkedIn-Profil von ${liPopup.name} weitergeleitet.`
            : `You'll be redirected to ${liPopup.name}'s LinkedIn profile.`
        }
        confirmLabel={t(liPopup.company ? 'popup.siteConfirmBtn' : 'popup.liConfirmBtn')}
        cancelLabel={t('popup.cancel')}
        confirmHref={liPopup.url}
        onConfirm={closeLiPopup}
        onCancel={closeLiPopup}
      />
    </section>
  );
}
