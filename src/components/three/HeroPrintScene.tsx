'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type MatKey = 'pla' | 'abs' | 'metal';

const PRESETS: Record<
  MatKey,
  { label: string; color: string; metalness: number; roughness: number; clearcoat: number }
> = {
  pla: { label: 'PLA', color: '#E9E2D2', metalness: 0, roughness: 0.42, clearcoat: 0.25 },
  abs: { label: 'ABS', color: '#1B1E25', metalness: 0.05, roughness: 0.28, clearcoat: 0.7 },
  metal: { label: 'Metal', color: '#B9965B', metalness: 1, roughness: 0.26, clearcoat: 0 },
};

/* Half-profile of a turned queen (radius, height). Revolved with a lathe. */
const PROFILE: [number, number][] = [
  [0, 0], [0.9, 0], [1.18, 0.03], [1.22, 0.1], [1.2, 0.2], [1.05, 0.27], [0.8, 0.3],
  [0.78, 0.36], [0.92, 0.42], [0.95, 0.5], [0.8, 0.58], [0.58, 0.85], [0.44, 1.3],
  [0.38, 1.75], [0.42, 2.1], [0.55, 2.2], [0.7, 2.26], [0.72, 2.33], [0.62, 2.4],
  [0.56, 2.5], [0.7, 2.75], [0.82, 3.0], [0.8, 3.08], [0.55, 3.06], [0, 3.0],
];

const HEIGHT = 3.4; // incl. crown and finial
const CENTER = 1.65; // vertical centre of the piece
const REVEAL_DELAY = 0.35;
const REVEAL_TIME = 4.2;

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const tex = pmrem.fromScene(room, 0.04).texture;
    scene.environment = tex;
    scene.environmentIntensity = 0.9;
    return () => {
      scene.environment = null;
      tex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Queen({ matKey, reduced }: { matKey: MatKey; reduced: boolean }) {
  const size = useThree((s) => s.size);
  const rootRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const capRef = useRef<THREE.Mesh>(null);

  const { geometry, samples } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      PROFILE.map(([x, y]) => new THREE.Vector3(x, y, 0)),
      false,
      'centripetal'
    );
    const pts = curve.getPoints(360).map((v) => new THREE.Vector2(Math.max(v.x, 0.0001), v.y));
    return { geometry: new THREE.LatheGeometry(pts, 200), samples: pts };
  }, []);

  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 100), []);

  const make = (clip: boolean) => {
    const p = PRESETS[matKey];
    return new THREE.MeshPhysicalMaterial({
      color: p.color,
      metalness: p.metalness,
      roughness: p.roughness,
      clearcoat: p.clearcoat,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide,
      clippingPlanes: clip ? [plane] : [],
    });
  };
  const solid = useMemo(() => make(true), [matKey, plane]); // eslint-disable-line react-hooks/exhaustive-deps
  const cap = useMemo(() => make(false), [matKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const spikes = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return [Math.cos(a) * 0.69, Math.sin(a) * 0.69] as const;
      }),
    []
  );

  useFrame((state) => {
    const root = rootRef.current;
    const spin = spinRef.current;
    if (!root || !spin) return;

    const a = size.width / size.height;
    const s = a < 0.9 ? 0.62 : a < 1.3 ? 0.8 : 1.1;
    const x = a < 0.9 ? 0 : Math.min(3.0, 1.32 * a);
    const y = a < 0.9 ? 1.1 : 0;
    root.position.set(x, y, 0);
    root.scale.setScalar(s);

    // One-time rise on load.
    const raw = reduced ? 1 : Math.min(1, Math.max(0, (state.clock.elapsedTime - REVEAL_DELAY) / REVEAL_TIME));
    const e = easeInOut(raw);
    const h = e * (HEIGHT + 0.05) - 0.02; // local height of the cut
    plane.constant = raw >= 1 ? 100 : y + s * (h - CENTER);

    const showing = raw > 0 && raw < 1;
    if (ringRef.current && capRef.current) {
      // Cut ring/cap follow the silhouette radius at height h.
      let r = 0.0001;
      for (const v of samples) {
        if (v.y >= h) {
          r = v.x;
          break;
        }
        r = v.x;
      }
      if (h > 3.02) r = Math.max(0.0001, 0.8 * (1 - (h - 3.02) / 0.5));
      ringRef.current.visible = showing;
      capRef.current.visible = showing;
      ringRef.current.position.y = h;
      capRef.current.position.y = h;
      ringRef.current.scale.set(r, r, r);
      capRef.current.scale.set(r, r, 1);
    }

    spin.rotation.y = (reduced ? 0.5 : state.clock.elapsedTime * 0.16) + state.pointer.x * 0.5;
  });

  return (
    <group ref={rootRef}>
      <group position={[0, -CENTER, 0]}>
        <group ref={spinRef}>
          <mesh geometry={geometry} material={solid} />

          {/* Crown */}
          {spikes.map(([x, z], i) => (
            <group key={i}>
              <mesh position={[x, 3.2, z]} material={solid}>
                <coneGeometry args={[0.1, 0.3, 24]} />
              </mesh>
              <mesh position={[x, 3.4, z]} material={solid}>
                <sphereGeometry args={[0.07, 24, 24]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 3.1, 0]} material={solid}>
            <cylinderGeometry args={[0.05, 0.07, 0.12, 20]} />
          </mesh>
          <mesh position={[0, 3.22, 0]} material={solid}>
            <sphereGeometry args={[0.16, 28, 28]} />
          </mesh>

          {/* Fine line where the part is being formed */}
          <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} visible={false}>
            <torusGeometry args={[1, 0.006, 8, 160]} />
            <meshBasicMaterial color="#E8CC94" transparent opacity={0.9} />
          </mesh>
          <mesh ref={capRef} rotation={[-Math.PI / 2, 0, 0]} material={cap} visible={false}>
            <circleGeometry args={[1, 96]} />
          </mesh>
        </group>

        <ContactShadows
          position={[0, -0.01, 0]}
          opacity={0.6}
          scale={7}
          blur={2.8}
          far={2.4}
          resolution={512}
          color="#000000"
        />
      </group>
    </group>
  );
}

export default function HeroPrintScene() {
  const [matKey, setMatKey] = useState<MatKey>('pla');
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <>
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.7, 9], fov: 30 }}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl }) => {
            gl.localClippingEnabled = true;
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
          }}
        >
          <Studio />
          <ambientLight intensity={0.25} />
          <directionalLight position={[4, 6, 5]} intensity={1.8} color="#FFF1DC" />
          <directionalLight position={[-5, 3, -4]} intensity={1.6} color="#8FB4FF" />
          <Queen matKey={matKey} reduced={reduced} />
        </Canvas>
      </div>

      <div className="absolute right-4 top-24 z-20 sm:right-6 lg:bottom-10 lg:right-8 lg:top-auto">
        <div role="group" aria-label="Preview material" className="flex items-center gap-6">
          <span className="text-xs text-on-surface-variant">Material</span>
          {(Object.keys(PRESETS) as MatKey[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={matKey === key}
              onClick={() => setMatKey(key)}
              className={`border-b pb-1 text-sm transition ${
                matKey === key
                  ? 'border-primary text-on-surface'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
