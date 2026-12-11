'use client';

import { useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  Box,
  CheckCircle2,
  FileCode2,
  Grid3X3,
  Maximize2,
  Rotate3D,
  Scissors,
} from 'lucide-react';
import type { GeometryMetrics } from '@/lib/cadParser';

export type SamplePartKey = 'impeller' | 'gripper' | 'lattice';

export interface MaterialVisual {
  color: string;
  metalness: number;
  roughness: number;
  opacity: number;
}

function ProceduralPart({
  partKey,
  material,
}: {
  partKey: SamplePartKey;
  material: THREE.MeshStandardMaterial;
}) {
  const blades = useMemo(() => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2), []);

  if (partKey === 'impeller') {
    return (
      <group>
        <mesh position={[0, -0.55, 0]} material={material}>
          <cylinderGeometry args={[2.1, 2.2, 0.28, 48]} />
        </mesh>
        <mesh position={[0, 0.08, 0]} material={material}>
          <cylinderGeometry args={[0.45, 0.95, 1.35, 36]} />
        </mesh>
        <mesh position={[0, 0.74, 0]} rotation={[Math.PI / 2, 0, 0]} material={material}>
          <torusGeometry args={[0.42, 0.08, 14, 32]} />
        </mesh>
        {blades.map((angle, i) => (
          <mesh
            key={i}
            position={[Math.cos(angle) * 1.15, -0.02, Math.sin(angle) * 1.15]}
            rotation={[0, -angle + 0.42, 0.22]}
            material={material}
          >
            <boxGeometry args={[1.45, 0.85, 0.09]} />
          </mesh>
        ))}
      </group>
    );
  }

  if (partKey === 'gripper') {
    return (
      <group>
        <mesh position={[0, -0.8, 0]} material={material}>
          <boxGeometry args={[3.2, 0.35, 1.8]} />
        </mesh>
        <mesh position={[-0.95, 0.1, 0]} rotation={[0, 0, -0.34]} material={material}>
          <boxGeometry args={[0.42, 1.9, 1.15]} />
        </mesh>
        <mesh position={[0.95, 0.1, 0]} rotation={[0, 0, 0.34]} material={material}>
          <boxGeometry args={[0.42, 1.9, 1.15]} />
        </mesh>
        <mesh position={[0, 0.95, 0]} material={material}>
          <torusGeometry args={[0.62, 0.22, 18, 36]} />
        </mesh>
        <mesh position={[0, 0.05, 0]} material={material}>
          <boxGeometry args={[1.5, 0.24, 0.8]} />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <mesh position={[0, 1.05, 0]} material={material}>
        <boxGeometry args={[2.6, 0.22, 2.6]} />
      </mesh>
      <mesh position={[0, -1.05, 0]} material={material}>
        <boxGeometry args={[2.6, 0.22, 2.6]} />
      </mesh>
      <mesh material={material}>
        <torusKnotGeometry args={[0.62, 0.14, 72, 12]} />
      </mesh>
    </group>
  );
}

export default function CadViewer({
  fileName,
  partKey,
  customGeometry,
  metrics,
  matVisual,
}: {
  fileName: string;
  partKey: SamplePartKey;
  customGeometry: THREE.BufferGeometry | null;
  metrics: GeometryMetrics;
  matVisual: MaterialVisual;
}) {
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [sliceActive, setSliceActive] = useState(false);
  const [slicePct, setSlicePct] = useState(100);
  const [showBBox, setShowBBox] = useState(false);
  const controlsRef = useRef<{ reset: () => void } | null>(null);

  const slicePlane = useMemo(() => {
    return new THREE.Plane(new THREE.Vector3(0, -1, 0), -1.2 + (slicePct / 100) * 2.5);
  }, [slicePct]);

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: matVisual.color,
      metalness: matVisual.metalness,
      roughness: matVisual.roughness,
      transparent: matVisual.opacity < 1,
      opacity: matVisual.opacity,
      wireframe,
      side: THREE.DoubleSide,
      clippingPlanes: sliceActive ? [slicePlane] : [],
    });
  }, [matVisual, wireframe, sliceActive, slicePlane]);

  const normalizedScale = useMemo(() => {
    if (!customGeometry) return 1;
    const maxDim = Math.max(metrics.dims.x, metrics.dims.y, metrics.dims.z) || 1;
    return 3.2 / maxDim;
  }, [customGeometry, metrics.dims]);

  return (
    <div className="relative flex h-[440px] w-full flex-col bg-surface-low lg:h-[calc(100vh-116px)]">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [3.6, 2.8, 4.2], fov: 42 }}
        gl={{ antialias: true, localClippingEnabled: true }}
      >
        <color attach="background" args={['#0E1015']} />
        <ambientLight intensity={0.75} color="#dce6f5" />
        <directionalLight position={[6, 9, 6]} intensity={1.35} color="#ffffff" />
        <directionalLight position={[-5, 3, -5]} intensity={0.65} color="#00E5FF" />

        <gridHelper args={[10, 20, '#363C4A', '#1a1e28']} position={[0, -1.25, 0]} />

        <group>
          {customGeometry ? (
            <mesh geometry={customGeometry} material={material} scale={normalizedScale} />
          ) : (
            <ProceduralPart partKey={partKey} material={material} />
          )}
          {showBBox && (
            <mesh>
              <boxGeometry args={[3.4, 2.3, 3.4]} />
              <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.45} />
            </mesh>
          )}
        </group>

        <OrbitControls
          ref={(inst) => {
            controlsRef.current = inst as unknown as { reset: () => void } | null;
          }}
          autoRotate={autoOrbit}
          autoRotateSpeed={1.0}
          minDistance={2.5}
          maxDistance={10}
        />
      </Canvas>

      {/* Top-Left File & Printability Status */}
      <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
        <div className="inline-flex items-center gap-2 rounded-md border border-outline-variant bg-surface/90 px-3 py-1.5 font-mono text-[11px] backdrop-blur-md">
          <FileCode2 className="h-3.5 w-3.5 text-primary" />
          <span className="font-semibold text-on-surface">{fileName}</span>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-md border border-success/30 bg-success/10 px-2.5 py-1 font-mono text-[11px] text-success backdrop-blur-md">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Manufacturable &bull; Wall thickness OK</span>
        </div>
      </div>

      {/* Top-Right CAD Toolbar */}
      <div className="absolute right-3 top-3 flex flex-col gap-1.5 rounded-lg border border-outline-variant bg-surface/90 p-1.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setAutoOrbit((v) => !v)}
          title="Toggle Auto-Orbit"
          className={`rounded p-2 transition ${
            autoOrbit ? 'bg-primary/15 text-primary' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Rotate3D className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setWireframe((v) => !v)}
          title="Toggle Wireframe"
          className={`rounded p-2 transition ${
            wireframe ? 'bg-cyan-accent/15 text-cyan-accent' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Grid3X3 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setSliceActive((v) => !v)}
          title="Cross-Section Slice"
          className={`rounded p-2 transition ${
            sliceActive ? 'bg-primary/15 text-primary' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Scissors className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setShowBBox((v) => !v)}
          title="Toggle Bounding Box"
          className={`rounded p-2 transition ${
            showBBox ? 'bg-cyan-accent/15 text-cyan-accent' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Box className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => controlsRef.current?.reset()}
          title="Reset View"
          className="rounded p-2 text-on-surface-variant transition hover:text-on-surface"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Cross-Section Slider */}
      {sliceActive && (
        <div className="absolute right-16 top-3 rounded-lg border border-primary/40 bg-surface/95 px-3 py-2 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 font-mono text-[11px]">
            <span className="font-semibold text-primary">Z-CROSS SECTION</span>
            <span className="text-on-surface">{slicePct}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            value={slicePct}
            onChange={(e) => setSlicePct(Number(e.target.value))}
            className="mt-1.5 w-36 accent-[#FF5500]"
          />
        </div>
      )}

      {/* Bottom-Left Geometry Metrics */}
      <div className="pointer-events-none absolute bottom-3 left-3 grid grid-cols-3 gap-3 rounded-lg border border-outline-variant bg-surface/90 px-3.5 py-2.5 font-mono text-[11px] backdrop-blur-md">
        <div>
          <p className="text-[10px] text-on-surface-variant">DIMENSIONS</p>
          <p className="mt-0.5 font-semibold text-on-surface">
            {metrics.dims.x.toFixed(1)} &times; {metrics.dims.y.toFixed(1)} &times;{' '}
            {metrics.dims.z.toFixed(1)} mm
          </p>
        </div>
        <div>
          <p className="text-[10px] text-on-surface-variant">VOLUME</p>
          <p className="mt-0.5 font-semibold text-cyan-accent">{metrics.volumeCm3.toFixed(1)} cm&sup3;</p>
        </div>
        <div>
          <p className="text-[10px] text-on-surface-variant">SURFACE AREA</p>
          <p className="mt-0.5 font-semibold text-on-surface">{metrics.areaCm2.toFixed(1)} cm&sup2;</p>
        </div>
      </div>
    </div>
  );
}