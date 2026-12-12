'use client';

import { useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Grid3X3, Rotate3D, Scissors, UploadCloud } from 'lucide-react';
import type { GeometryMetrics } from '@/lib/cadParser';

export interface MaterialVisual {
  color: string;
  metalness: number;
  roughness: number;
  opacity: number;
}

function createPrecisionBracketGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const w = 1.6;
  const h = 1.0;
  const r = 0.22;

  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  const centerHole = new THREE.Path();
  centerHole.absarc(0, 0, 0.42, 0, Math.PI * 2, true);
  shape.holes.push(centerHole);

  const offsets: [number, number][] = [
    [-1.18, -0.62],
    [1.18, -0.62],
    [1.18, 0.62],
    [-1.18, 0.62],
  ];
  for (const [cx, cy] of offsets) {
    const hole = new THREE.Path();
    hole.absarc(cx, cy, 0.12, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 3,
    curveSegments: 32,
  });
  geom.rotateX(-Math.PI / 2);
  geom.center();
  return geom;
}

export default function CadViewer({
  fileName,
  customGeometry,
  hasLoadedModel,
  metrics,
  matVisual,
  fitsBuildVolume = true,
  printerLabel = 'Creality K1C • Max 220 × 220 × 250 mm',
  onRequestUpload,
  onDropFile,
  onLoadSample,
}: {
  fileName: string;
  customGeometry: THREE.BufferGeometry | null;
  hasLoadedModel: boolean;
  metrics: GeometryMetrics;
  matVisual: MaterialVisual;
  fitsBuildVolume?: boolean;
  printerLabel?: string;
  onRequestUpload: () => void;
  onDropFile: (file: File) => void;
  onLoadSample: () => void;
}) {
  const [wireframe, setWireframe] = useState(false);
  const [sliceActive, setSliceActive] = useState(false);
  const [slicePct, setSlicePct] = useState(100);
  const [dragging, setDragging] = useState(false);
  const controlsRef = useRef<{ reset: () => void } | null>(null);

  const sampleGeometry = useMemo(() => createPrecisionBracketGeometry(), []);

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

  const activeGeom = customGeometry ?? sampleGeometry;

  const normalizedScale = useMemo(() => {
    if (!customGeometry) return 1;
    const maxDim = Math.max(metrics.dims.x, metrics.dims.y, metrics.dims.z) || 1;
    return 3.0 / maxDim;
  }, [customGeometry, metrics.dims]);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files?.[0];
        if (f) onDropFile(f);
      }}
      className="relative flex h-[420px] w-full flex-col bg-[#F4F5F7] lg:h-[calc(100vh-64px)]"
    >
      {!hasLoadedModel ? (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center sm:p-10">
          <div
            className={`w-full max-w-md rounded-2xl border-2 border-dashed bg-surface p-8 shadow-xs transition ${
              dragging ? 'border-on-surface' : 'border-outline'
            }`}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-outline-variant bg-surface-low text-on-surface">
              <UploadCloud className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-lg font-semibold text-on-surface">
              Upload your 3D design
            </h2>
            <p className="mt-1.5 text-sm text-on-surface-variant">
              Drag &amp; drop or choose an STL, STEP, IGES, or OBJ file to preview it here.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={onRequestUpload}
                className="cursor-pointer rounded-xl bg-on-surface px-5 py-2.5 text-sm font-semibold text-surface transition hover:bg-on-surface/90"
              >
                Choose File
              </button>
              <button
                type="button"
                onClick={onLoadSample}
                className="cursor-pointer rounded-xl border border-outline-variant bg-surface px-4 py-2.5 text-sm font-medium text-on-surface-variant transition hover:border-on-surface hover:text-on-surface"
              >
                Try sample part
              </button>
            </div>
            <p className="mt-5 font-mono text-[11px] text-on-surface-variant">
              {printerLabel}
            </p>
          </div>
        </div>
      ) : (
        <>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [3.2, 2.6, 3.6], fov: 38 }}
            gl={{ antialias: true, localClippingEnabled: true }}
          >
            <color attach="background" args={['#F4F5F7']} />
            <ambientLight intensity={0.95} color="#ffffff" />
            <directionalLight position={[6, 9, 6]} intensity={1.35} color="#ffffff" />
            <directionalLight position={[-5, 3, -5]} intensity={0.55} color="#E2E8F0" />

            <gridHelper args={[10, 20, '#CBD5E1', '#E2E8F0']} position={[0, -0.75, 0]} />

            <mesh geometry={activeGeom} material={material} scale={normalizedScale} />

            <OrbitControls
              ref={(inst) => {
                controlsRef.current = inst as unknown as { reset: () => void } | null;
              }}
              enablePan={false}
              minDistance={2.2}
              maxDistance={10}
            />
          </Canvas>

          {/* Clean File & Size Pill + Change File */}
          <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center justify-between gap-2">
            <div className="pointer-events-none flex items-center gap-2.5 rounded-lg border border-outline-variant bg-surface/95 px-3 py-1.5 shadow-xs backdrop-blur-sm">
              <span
                className={`h-2 w-2 rounded-full ${
                  fitsBuildVolume ? 'bg-success' : 'bg-danger'
                }`}
              />
              <span className="text-xs font-medium text-on-surface">{fileName}</span>
              <span className="text-outline">|</span>
              <span className="font-mono text-[11px] tabular-nums text-on-surface-variant">
                {metrics.dims.x.toFixed(0)} × {metrics.dims.y.toFixed(0)} × {metrics.dims.z.toFixed(0)} mm
              </span>
            </div>
            <button
              type="button"
              onClick={onRequestUpload}
              className="cursor-pointer rounded-lg border border-outline-variant bg-surface/95 px-3 py-1.5 text-xs font-medium text-on-surface shadow-xs backdrop-blur-sm transition hover:border-on-surface"
            >
              Change File
            </button>
          </div>

          {/* Compact 3-Icon Toolbar */}
          <div className="absolute bottom-4 right-4 flex items-center gap-1 rounded-lg border border-outline-variant bg-surface/95 p-1 shadow-xs backdrop-blur-sm">
            <button
              type="button"
              onClick={() => controlsRef.current?.reset()}
              title="Reset View"
              className="rounded-md p-2 text-on-surface-variant transition hover:bg-surface-high hover:text-on-surface"
            >
              <Rotate3D className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSliceActive((prev) => !prev)}
              title="Cross-Section"
              className={`rounded-md p-2 transition ${
                sliceActive
                  ? 'bg-on-surface text-surface'
                  : 'text-on-surface-variant hover:bg-surface-high hover:text-on-surface'
              }`}
            >
              <Scissors className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setWireframe((prev) => !prev)}
              title="Wireframe"
              className={`rounded-md p-2 transition ${
                wireframe
                  ? 'bg-on-surface text-surface'
                  : 'text-on-surface-variant hover:bg-surface-high hover:text-on-surface'
              }`}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
          </div>

          {sliceActive && (
            <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-lg border border-outline-variant bg-surface/95 px-3 py-2 shadow-xs backdrop-blur-sm">
              <span className="text-xs font-medium text-on-surface">Slice</span>
              <input
                type="range"
                min={5}
                max={100}
                value={slicePct}
                onChange={(e) => setSlicePct(Number(e.target.value))}
                className="h-1.5 w-28 accent-on-surface"
              />
              <span className="font-mono text-xs tabular-nums text-on-surface-variant">
                {slicePct}%
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
