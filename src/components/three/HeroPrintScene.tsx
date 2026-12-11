'use client';

import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Grid3X3, Move3D, Play } from 'lucide-react';

type HeroMatKey = 'carbon' | 'resin' | 'titanium';

const MAT_PRESETS: Record<
  HeroMatKey,
  { label: string; hud: string; color: string; metalness: number; roughness: number; opacity: number }
> = {
  carbon: {
    label: 'Carbon Nylon',
    hud: 'PA12 CARBON',
    color: '#222630',
    metalness: 0.35,
    roughness: 0.52,
    opacity: 1,
  },
  resin: {
    label: 'Clear Resin',
    hud: 'CLEAR RESIN',
    color: '#67e8f9',
    metalness: 0.1,
    roughness: 0.14,
    opacity: 0.76,
  },
  titanium: {
    label: 'Brushed Titanium',
    hud: 'TI6AL4V TITANIUM',
    color: '#b4becd',
    metalness: 0.88,
    roughness: 0.25,
    opacity: 1,
  },
};

function TurbineImpeller({
  matKey,
  wireframe,
  clipPlane,
  printProgressRef,
  onLayerChange,
}: {
  matKey: HeroMatKey;
  wireframe: boolean;
  clipPlane: THREE.Plane;
  printProgressRef: React.MutableRefObject<number>;
  onLayerChange: (layer: number) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const lastReportedLayer = useRef(-1);

  const preset = MAT_PRESETS[matKey];

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: preset.color,
      metalness: preset.metalness,
      roughness: preset.roughness,
      transparent: preset.opacity < 1,
      opacity: preset.opacity,
      wireframe,
      side: THREE.DoubleSide,
      clippingPlanes: [clipPlane],
      clipShadows: true,
    });
  }, [preset, wireframe, clipPlane]);

  const blades = useMemo(() => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2), []);
  const ribs = useMemo(() => Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2), []);

  useFrame((_, delta) => {
    if (printProgressRef.current < 1) {
      printProgressRef.current = Math.min(1, printProgressRef.current + delta * 0.28);
      const yHeight = -0.78 + printProgressRef.current * 1.75;
      clipPlane.constant = yHeight;
      if (ringRef.current) {
        ringRef.current.position.y = yHeight;
        ringRef.current.visible = printProgressRef.current < 0.99;
      }
      const layer = Math.round(printProgressRef.current * 800);
      if (layer !== lastReportedLayer.current) {
        lastReportedLayer.current = layer;
        onLayerChange(layer);
      }
    } else if (ringRef.current) {
      ringRef.current.visible = false;
    }
  });

  return (
    <group>
      {/* Base disc */}
      <mesh position={[0, -0.55, 0]} material={material}>
        <cylinderGeometry args={[2.1, 2.2, 0.28, 48]} />
      </mesh>
      {/* Central hub cone */}
      <mesh position={[0, 0.08, 0]} material={material}>
        <cylinderGeometry args={[0.45, 0.95, 1.35, 36]} />
      </mesh>
      {/* Top collar ring */}
      <mesh position={[0, 0.74, 0]} rotation={[Math.PI / 2, 0, 0]} material={material}>
        <torusGeometry args={[0.42, 0.08, 14, 32]} />
      </mesh>
      {/* 12 Swept Turbine Blades */}
      {blades.map((angle, i) => (
        <mesh
          key={`blade-${i}`}
          position={[Math.cos(angle) * 1.15, -0.02, Math.sin(angle) * 1.15]}
          rotation={[0, -angle + 0.42, 0.22]}
          material={material}
        >
          <boxGeometry args={[1.45, 0.85, 0.09]} />
        </mesh>
      ))}
      {/* Outer flange notches */}
      {ribs.map((angle, i) => (
        <mesh
          key={`rib-${i}`}
          position={[Math.cos(angle) * 2.08, -0.42, Math.sin(angle) * 2.08]}
          rotation={[0, -angle, 0]}
          material={material}
        >
          <boxGeometry args={[0.18, 0.16, 0.08]} />
        </mesh>
      ))}
      {/* Glowing Laser Scanline Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.78, 0]}>
        <ringGeometry args={[1.95, 2.25, 64]} />
        <meshBasicMaterial color="#FF5500" side={THREE.DoubleSide} transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

export default function HeroPrintScene() {
  const [matKey, setMatKey] = useState<HeroMatKey>('carbon');
  const [wireframe, setWireframe] = useState(false);
  const [layer, setLayer] = useState(0);
  const printProgressRef = useRef(0);
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), -0.8), []);

  const handleReplay = () => {
    printProgressRef.current = 0;
    clipPlane.constant = -0.8;
    setLayer(0);
  };

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-xl border border-outline-variant bg-surface-low shadow-2xl sm:h-[490px]">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [3.2, 2.5, 4.1], fov: 42 }}
        gl={{ antialias: true, localClippingEnabled: true }}
      >
        <color attach="background" args={['#0E1015']} />
        <ambientLight intensity={0.7} color="#dce6f5" />
        <directionalLight position={[5, 8, 6]} intensity={1.4} color="#ffffff" />
        <pointLight position={[-4, 2.5, -3]} intensity={18} distance={16} color="#FF5500" />
        <pointLight position={[4, -1, -4]} intensity={10} distance={16} color="#00E5FF" />

        <gridHelper args={[9, 18, '#363C4A', '#1a1e28']} position={[0, -0.82, 0]} />

        <TurbineImpeller
          matKey={matKey}
          wireframe={wireframe}
          clipPlane={clipPlane}
          printProgressRef={printProgressRef}
          onLayerChange={setLayer}
        />

        <OrbitControls enablePan={false} autoRotate autoRotateSpeed={1.2} minDistance={2.8} maxDistance={9} />
      </Canvas>

      {/* Top-Left Layer Status HUD */}
      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-md border border-outline-variant bg-surface/85 px-3 py-1.5 backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-primary scan-pulse" />
        <span className="font-mono text-[11px] font-medium tracking-wide text-on-surface">
          LAYER {String(layer).padStart(3, '0')} / 800 &bull; {MAT_PRESETS[matKey].hud}
        </span>
      </div>

      {/* Top-Right Viewport Controls */}
      <div className="absolute right-3 top-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-1 rounded-md border border-outline-variant bg-surface/85 px-2.5 py-1.5 font-mono text-[11px] text-on-surface-variant backdrop-blur-md transition hover:border-primary hover:text-on-surface"
        >
          <Play className="h-3.5 w-3.5 text-primary" />
          <span className="hidden sm:inline">Print Sim</span>
        </button>
        <button
          type="button"
          onClick={() => setWireframe((w) => !w)}
          title="Toggle Wireframe"
          className={`inline-flex items-center justify-center rounded-md border bg-surface/85 p-1.5 backdrop-blur-md transition ${
            wireframe
              ? 'border-cyan-accent text-cyan-accent'
              : 'border-outline-variant text-on-surface-variant hover:border-cyan-accent hover:text-cyan-accent'
          }`}
        >
          <Grid3X3 className="h-4 w-4" />
        </button>
      </div>

      {/* Bottom-Left Drag Hint */}
      <div className="pointer-events-none absolute bottom-3 left-3 hidden items-center gap-1.5 rounded border border-outline-variant/70 bg-surface/75 px-2.5 py-1 font-mono text-[10px] text-on-surface-variant backdrop-blur-sm sm:flex">
        <Move3D className="h-3.5 w-3.5 text-cyan-accent" />
        <span>DRAG TO ORBIT &bull; SCROLL TO ZOOM</span>
      </div>

      {/* Bottom-Right Material Switcher */}
      <div className="absolute bottom-3 right-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-outline-variant bg-surface/90 p-1 backdrop-blur-md">
        {(Object.keys(MAT_PRESETS) as HeroMatKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setMatKey(key)}
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition ${
              matKey === key
                ? 'bg-primary font-semibold text-surface'
                : 'font-medium text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {MAT_PRESETS[key].label}
          </button>
        ))}
      </div>
    </div>
  );
}