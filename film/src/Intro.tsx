import { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { random, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import helvetiker from 'three/examples/fonts/helvetiker_bold.typeface.json';
import { C, SIZE, T, backOut, easeIn, easeOut, lerp, span } from './kit';

// Der große Vorspann: Flug durch einen Tunnel am Ladekabel der Seite entlang, dann schlagen drei Wörter ein.

const font = new FontLoader().parse(helvetiker as unknown as Parameters<FontLoader['parse']>[0]);

const RINGS = 36, GAP = 7, LOOP = RINGS * GAP, R = 5.4;
const STARS = 520;
const CABLE_Y = -4.1;

/** Tempo der Kamera je Bild: zieht an, bremst für die Wörter und legt zum Schluss noch einmal zu. */
function speed(f: number): number {
  if (f < T.ultra) return 0.12 + 5.2 * easeIn(f / T.ultra);
  const calm = lerp(5.3, 1.4, easeOut(span(f, T.ultra, T.ultra + 30)));
  const kick = [T.cool, T.d3, T.title].reduce((s, at) => s + (f >= at ? 2.2 * Math.pow(1 - span(f, at, at + 22), 2) : 0), 0);
  return calm + kick + 5 * easeIn(span(f, T.flash - 18, T.teapot));
}
const WAY: number[] = [];
for (let f = 0, d = 0; f <= T.teapot; f++) { WAY.push(d); d += speed(f); }

/** Stoß beim Einschlag eines Worts: klingt in einer halben Sekunde ab. */
const hit = (f: number, at: number) => (f < at + 7 ? 0 : Math.pow(1 - span(f, at + 7, at + 24), 2));

function glowTexture(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
function rayTexture(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 8; c.height = 128;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  const grad = g.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 8, 128);
  return new THREE.CanvasTexture(c);
}

/** Kamera steht im Ursprung und schaut in den Tunnel. Bei jedem Einschlag wackelt sie kurz. */
function Rig({ f }: { f: number }) {
  const camera = useThree((s) => s.camera);
  const shake = [T.ultra, T.cool, T.d3, T.title].reduce((s, at) => s + hit(f, at), 0);
  camera.position.set(Math.sin(f * 2.3) * 0.16 * shake, Math.cos(f * 2.9) * 0.14 * shake, 0);
  camera.rotation.set(0, 0, Math.sin(f * 0.02) * 0.05 + Math.sin(f * 3.1) * 0.012 * shake);
  return null;
}

function Tunnel({ f }: { f: number }) {
  const way = WAY[Math.min(f, T.teapot)], v = speed(f);
  const ring = useMemo(() => new THREE.TorusGeometry(R, 0.035, 6, 6), []);
  const glow = useMemo(glowTexture, []);
  const stars = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STARS * 6), 3));
    return g;
  }, []);
  // Sterne als Striche: je schneller, desto länger
  const pos = stars.getAttribute('position') as THREE.BufferAttribute;
  const len = Math.min(16, 0.25 + v * 1.7);
  for (let i = 0; i < STARS; i++) {
    const a = random(`a${i}`) * Math.PI * 2, r = 7 + random(`r${i}`) * 26;
    const z = -((((random(`z${i}`) * 170 - way) % 170) + 170) % 170);
    pos.setXYZ(i * 2, Math.cos(a) * r, Math.sin(a) * r, z);
    pos.setXYZ(i * 2 + 1, Math.cos(a) * r, Math.sin(a) * r, z - len);
  }
  pos.needsUpdate = true;
  const show = easeOut(span(f, 8, 50));

  return (
    <>
    <group rotation={[0, 0, f * 0.0035]}>
      {Array.from({ length: RINGS }, (_, i) => {
        const z = -((((i * GAP - way) % LOOP) + LOOP) % LOOP);
        const warm = i % 6 === 0;
        return (
          <mesh key={i} geometry={ring} position={[0, 0, z]} rotation={[0, 0, Math.PI / 6]}>
            <meshBasicMaterial color={warm ? C.tangerine : C.emerald} transparent opacity={(warm ? 0.95 : 0.7) * show} />
          </mesh>
        );
      })}
      <lineSegments geometry={stars}>
        <lineBasicMaterial color={C.paper} transparent opacity={0.55 * show} />
      </lineSegments>
    </group>
    {/* Ladekabel am Boden des Tunnels: rollt nicht mit, die Energie läuft der Kamera voraus */}
    {/* beginnt ein Stück vor der Kamera: Flächen, die durch die Kameraebene laufen, verdecken sonst Näheres */}
    <mesh position={[0, CABLE_Y, -(LOOP + 3) / 2]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.34, 0.34, LOOP - 3, 12, 40]} />
      <meshPhongMaterial color="#2c3833" specular="#7d8a84" shininess={30} />
    </mesh>
    <mesh position={[0, CABLE_Y + 0.33, -(LOOP + 3) / 2]}>
      <boxGeometry args={[0.16, 0.04, LOOP - 3, 1, 1, 40]} />
      <meshBasicMaterial color={C.tangerine} />
    </mesh>
    {Array.from({ length: 5 }, (_, i) => {
      const z = -(((f * 6.5 + i * 52) % 250) + 6);
      return (
        <mesh key={i} position={[0, CABLE_Y + 0.4, z]}>
          <planeGeometry args={[5, 5]} />
          <meshBasicMaterial map={glow} color={C.tangerine} transparent opacity={0.85 * show} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      );
    })}
    </>
  );
}

type WordProps = { text: string; size: number; depth: number };
function useWord({ text, size, depth }: WordProps) {
  return useMemo(() => {
    const g = new TextGeometry(text, { font, size, depth, curveSegments: 8, bevelEnabled: true, bevelThickness: size * 0.035, bevelSize: size * 0.022, bevelSegments: 3 });
    g.center();
    return g;
  }, [text, size, depth]);
}
/** Extrudierter Schriftzug: Front hell, Flanken in Tangerine */
function Word({ text, size, depth, opacity = 1 }: WordProps & { opacity?: number }) {
  const geo = useWord({ text, size, depth });
  return (
    <mesh geometry={geo}>
      <meshPhongMaterial attach="material-0" color={C.paper} specular="#ffffff" shininess={120} transparent opacity={opacity} />
      <meshPhongMaterial attach="material-1" color={C.tangerine} emissive={C.tangerine} emissiveIntensity={0.28} specular="#ffd9b0" shininess={60} transparent opacity={opacity} />
    </mesh>
  );
}

/** Ring, der beim Einschlag nach außen läuft */
function Shock({ f, at, z }: { f: number; at: number; z: number }) {
  const t = span(f, at + 7, at + 30);
  if (t <= 0 || t >= 1) return null;
  return (
    <mesh position={[0, 0.4, z]}>
      <torusGeometry args={[lerp(0.6, 12, easeOut(t)), 0.03, 6, 96]} />
      <meshBasicMaterial color={C.paper} transparent opacity={0.8 * (1 - t)} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
}

function Words({ f }: { f: number }) {
  const Z = -11, Y = 0.4;
  // 1 „ULTRA“: fällt von vorn ins Bild
  const a = f - T.ultra, aIn = backOut(span(a, 0, 9)), aOut = easeIn(span(a, 28, 36));
  // 2 „COOL“: schwingt wie eine Tür herein
  const b = f - T.cool, bIn = easeOut(span(b, 0, 10)), bOut = easeIn(span(b, 28, 36));
  // 3 „3D“: dreht sich aus
  const c = f - T.d3, cIn = easeOut(span(c, 0, 26)), cOut = easeIn(span(c, 29, 36));
  // 4 alle drei zusammen
  const d = f - T.title, dIn = backOut(span(d, 0, 12)), push = easeIn(span(f, T.flash - 14, T.teapot));
  return (
    <>
      {a >= 0 && a < 36 && (
        <group position={[0, Y, Z + aOut * 16]} scale={lerp(5, 1, aIn)} rotation={[lerp(-0.5, -0.06, aIn), 0.1 * Math.sin(a * 0.08), 0]}>
          <Word text="ULTRA" size={2.5} depth={1.1} opacity={Math.min(1, span(a, 0, 4) * 1.2) * (1 - aOut)} />
        </group>
      )}
      {b >= 0 && b < 36 && (
        <group position={[lerp(-9, 0, bIn), Y, Z + bOut * 16]} rotation={[0.04, lerp(-1.7, 0.16, backOut(span(b, 0, 14))), 0]}>
          <Word text="COOL" size={2.9} depth={1.3} opacity={Math.min(1, span(b, 0, 4) * 1.2) * (1 - bOut)} />
        </group>
      )}
      {c >= 0 && c < 36 && (
        <group position={[0, Y, Z + 1 + cOut * 16]} scale={lerp(0.2, 1, easeOut(span(c, 0, 12)))} rotation={[0.12, (1 - cIn) * Math.PI * 4 + 0.2, 0]}>
          <Word text="3D" size={4} depth={2.6} opacity={1 - cOut} />
        </group>
      )}
      {d >= 0 && (
        <group position={[0, Y, Z + push * 9.5]} scale={lerp(0.3, 1, dIn)} rotation={[0.05 * Math.sin(d * 0.05), 0.3 * Math.sin(d * 0.045) - 0.05, 0]}>
          <group position={[0, 1.55, 0]}><Word text="ULTRA COOL" size={1.45} depth={0.7} /></group>
          <group position={[0, -1.25, 0]} rotation={[0, d * 0.012, 0]}><Word text="3D" size={2.9} depth={1.8} /></group>
        </group>
      )}
      {[T.ultra, T.cool, T.d3, T.title].map((at) => <Shock key={at} f={f} at={at} z={Z - 1} />)}
    </>
  );
}

/** Funken, die beim Titel nach außen fliegen */
const SPARKS = 160;
function Sparks({ f }: { f: number }) {
  const glow = useMemo(glowTexture, []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3));
    return g;
  }, []);
  const t = span(f, T.title + 7, T.title + 50);
  if (t <= 0 || t >= 1) return null;
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const out = easeOut(t);
  for (let i = 0; i < SPARKS; i++) {
    const a = random(`sa${i}`) * Math.PI * 2, tilt = (random(`st${i}`) - 0.5) * 1.6, far = 5 + random(`sf${i}`) * 13;
    pos.setXYZ(i, Math.cos(a) * Math.cos(tilt) * far * out, 0.4 + Math.sin(a) * Math.cos(tilt) * far * out * 0.7, -11 + Math.sin(tilt) * far * out * 0.5);
  }
  pos.needsUpdate = true;
  return (
    <points geometry={geo}>
      <pointsMaterial map={glow} color={C.tangerine} size={0.55} sizeAttenuation transparent opacity={1 - t * t} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

/** Lichtfächer hinter dem Titel */
function Rays({ f }: { f: number }) {
  const tex = useMemo(rayTexture, []);
  const on = easeOut(span(f, T.title, T.title + 16));
  if (on <= 0) return null;
  return (
    <group position={[0, 0.4, -19]} rotation={[0, 0, f * 0.012]}>
      {Array.from({ length: 18 }, (_, i) => (
        <mesh key={i} rotation={[0, 0, (i / 18) * Math.PI * 2]}>
          <planeGeometry args={[i % 2 ? 1.1 : 2.2, 46]} />
          <meshBasicMaterial map={tex} color={i % 3 ? C.tangerine : C.emerald} transparent opacity={(i % 2 ? 0.2 : 0.11) * on} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} fog={false} />
        </mesh>
      ))}
    </group>
  );
}

function Lights({ f }: { f: number }) {
  const o = f * 0.07;
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[-4, 6, 8]} intensity={1.5} color={C.paper} />
      <pointLight position={[Math.cos(o) * 9, 3 + Math.sin(o * 0.7) * 2, -4]} intensity={2.4} decay={0} color={C.emerald} />
      <pointLight position={[-Math.cos(o * 0.8) * 8, -5, -5]} intensity={2} decay={0} color={C.tangerine} />
    </>
  );
}

export function Intro() {
  const f = useCurrentFrame();
  return (
    <ThreeCanvas
      width={SIZE.w} height={SIZE.h}
      camera={{ fov: 55, near: 0.1, far: 400, position: [0, 0, 0] }}
      gl={{ antialias: true }}
      onCreated={({ scene }) => { scene.background = new THREE.Color(C.night); scene.fog = new THREE.Fog(C.night, 14, 150); }}
    >
      <Rig f={f} />
      <Lights f={f} />
      <Tunnel f={f} />
      <Rays f={f} />
      <Words f={f} />
      <Sparks f={f} />
    </ThreeCanvas>
  );
}
