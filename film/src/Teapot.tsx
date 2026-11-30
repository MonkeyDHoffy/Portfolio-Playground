import { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { TeapotGeometry } from 'three/examples/jsm/geometries/TeapotGeometry.js';
import { C, SIZE, T } from './kit';

// Nach dem Vorspann: eine Teekanne, das klassische Testobjekt der 3D-Grafik. Sie dreht sich einmal um sich selbst.
// Keine Effekte, kein Schnitt, feste Kamera.

const TURN = T.end - T.teapot;

// Die Kamera schaut auf den Ursprung (Vorgabe des Canvas). Die Szene liegt deshalb um diese Höhe tiefer,
// statt die Kamera nachträglich auszurichten: Das erste Bild nach dem Schnitt stimmt dann sofort.
const AIM = 1.05;

export function Teapot() {
  const f = useCurrentFrame();
  const angle = (f / TURN) * Math.PI * 2;
  const pot = useMemo(() => {
    const g = new TeapotGeometry(1, 14);
    g.computeBoundingBox();
    g.translate(0, -(g.boundingBox as THREE.Box3).min.y, 0);
    return g;
  }, []);
  const label: React.CSSProperties = { position: 'absolute', bottom: 34, fontFamily: '"Fira Code", monospace', fontWeight: 500, fontSize: 22, color: 'rgba(244, 247, 245, 0.62)' };
  return (
    <AbsoluteFill>
      <ThreeCanvas
        width={SIZE.w} height={SIZE.h}
        camera={{ fov: 30, near: 0.1, far: 100, position: [0, 3.1 - AIM, 8.6] }}
        gl={{ antialias: true }}
        onCreated={({ scene }) => { scene.background = new THREE.Color('#0a0d0c'); }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 6, 5]} intensity={1.7} />
        <group position={[0, -AIM, 0]} rotation={[0, angle, 0]}>
          <mesh geometry={pot} position={[0, 0.12, 0]}>
            <meshLambertMaterial color="#c9d1cc" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[2.5, 2.5, 0.12, 64]} />
            <meshLambertMaterial color={C.deep} />
          </mesh>
          {/* Marke am Rand, damit man die Drehung des Tellers sieht */}
          <mesh position={[2.25, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.09, 20]} />
            <meshBasicMaterial color={C.tangerine} />
          </mesh>
        </group>
      </ThreeCanvas>
      <div style={{ ...label, left: 40 }}>teapot.obj</div>
      <div style={{ ...label, right: 40, fontVariantNumeric: 'tabular-nums' }}>{String(Math.round((f / TURN) * 360)).padStart(3, '0')}°</div>
    </AbsoluteFill>
  );
}
