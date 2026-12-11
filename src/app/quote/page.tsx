'use client';


import dynamic from 'next/dynamic';
import { useMemo, useRef, useState } from 'react';
import type * as THREE from 'three';
import { Check, ShoppingCart, Upload } from 'lucide-react';
import {
  computeGeometryMetrics,
  parseOBJ,
  parseSTEP,
  parseSTL,
  type GeometryMetrics,
} from '@/lib/cadParser';
import PrinterSelector from '@/components/quote/PrinterSelector';
import { PRINTERS } from '@/lib/printers';
import type { MaterialVisual, SamplePartKey } from '@/components/three/CadViewer';


const CadViewer = dynamic(() => import('@/components/three/CadViewer'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[440px] items-center justify-center bg-surface-low font-mono text-xs text-on-surface-variant lg:h-[calc(100vh-116px)]">
      LOADING 3D CAD ENGINE...
    </div>
  ),
});

type ProcessId = 'FDM' | 'SLA' | 'SLS' | 'METAL';

const SAMPLE_PARTS: Record<SamplePartKey, { fileName: string; metrics: GeometryMetrics }> = {
  impeller: {
    fileName: 'impeller_v4.step',
    metrics: { dims: { x: 84.2, y: 84.2, z: 32.0 }, volumeCm3: 42.8, areaCm2: 186.4 },
  },
  gripper: {
    fileName: 'robotics_gripper.stl',
    metrics: { dims: { x: 112.0, y: 68.5, z: 54.0 }, volumeCm3: 68.4, areaCm2: 245.1 },
  },
  lattice: {
    fileName: 'heat_exchanger_lattice.3mf',
    metrics: { dims: { x: 96.0, y: 96.0, z: 74.0 }, volumeCm3: 54.2, areaCm2: 392.6 },
  },
};

const PROCESSES: Record<ProcessId, { name: string; tag: string; baseFee: number; rate: number; spec: string }> = {
  FDM: { name: 'Industrial FDM', tag: 'From $14', baseFee: 12, rate: 0.42, spec: '±0.20 mm • 100µm' },
  SLA: { name: 'SLA Resin', tag: 'From $24', baseFee: 18, rate: 0.78, spec: '±0.10 mm • 25µm' },
  SLS: { name: 'SLS Nylon', tag: 'From $32', baseFee: 24, rate: 0.95, spec: '±0.15 mm • 100µm' },
  METAL: { name: 'Metal DMLS', tag: 'From $110', baseFee: 95, rate: 4.85, spec: '±0.08 mm • 30µm' },
};

const MATERIALS: Record<
  ProcessId,
  Array<{ id: string; name: string; specs: string; mult: number; cost: string; visual: MaterialVisual }>
> = {
  SLS: [
    { id: 'pa12-cf', name: 'PA12 Carbon Fiber', specs: '76 MPa • 178°C HDT', mult: 1.35, cost: '$$$', visual: { color: '#1d2028', metalness: 0.25, roughness: 0.62, opacity: 1 } },
    { id: 'pa12', name: 'PA12 Nylon (Versatile)', specs: '48 MPa • 172°C HDT', mult: 1.0, cost: '$$', visual: { color: '#2d323e', metalness: 0.1, roughness: 0.72, opacity: 1 } },
  ],
  SLA: [
    { id: 'clear-sla', name: 'Accura ClearVue Resin', specs: '65 MPa • Optical Clear', mult: 1.15, cost: '$$', visual: { color: '#8be9fd', metalness: 0.05, roughness: 0.12, opacity: 0.74 } },
    { id: 'tough-2000', name: 'Tough 2000 ABS-Like', specs: '46 MPa • Snap-Fit', mult: 1.05, cost: '$$', visual: { color: '#3b4252', metalness: 0.12, roughness: 0.3, opacity: 1 } },
  ],
  FDM: [
    { id: 'pla', name: 'PLA', specs: '55 MPa • Easy Print', mult: 0.8, cost: '$', visual: { color: '#e8e3d8', metalness: 0, roughness: 0.75, opacity: 1 } },
    { id: 'pla-plus', name: 'PLA+', specs: '60 MPa • Improved Toughness', mult: 0.9, cost: '$', visual: { color: '#d9d4ca', metalness: 0, roughness: 0.7, opacity: 1 } },
    { id: 'petg', name: 'PETG', specs: '50 MPa • Chemical Resistant', mult: 1.0, cost: '$', visual: { color: '#52a9a0', metalness: 0.05, roughness: 0.42, opacity: 1 } },
    { id: 'tpu-95a', name: 'TPU 95A', specs: 'Flexible • Shore 95A', mult: 1.25, cost: '$$', visual: { color: '#526b8b', metalness: 0, roughness: 0.65, opacity: 1 } },
    { id: 'cf-petg', name: 'Carbon-Fiber PETG', specs: '58 MPa • Low-Warp', mult: 1.15, cost: '$', visual: { color: '#1e222b', metalness: 0.2, roughness: 0.58, opacity: 1 } },
    { id: 'ultem', name: 'ULTEM 9085 (PEI)', specs: '71 MPa • Aerospace FST', mult: 2.1, cost: '$$$', visual: { color: '#8b6b43', metalness: 0.15, roughness: 0.5, opacity: 1 } },
  ],
  METAL: [
    { id: 'ti64', name: 'Titanium Ti6Al4V', specs: '1050 MPa • Aerospace', mult: 1.45, cost: '$$$$', visual: { color: '#9aa4b2', metalness: 0.88, roughness: 0.26, opacity: 1 } },
    { id: 'alsi10mg', name: 'Aluminum AlSi10Mg', specs: '420 MPa • Thermal', mult: 1.0, cost: '$$$', visual: { color: '#b8c0cc', metalness: 0.85, roughness: 0.32, opacity: 1 } },
  ],
};

export default function QuotePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [partKey, setPartKey] = useState<SamplePartKey>('impeller');
  const [fileName, setFileName] = useState(SAMPLE_PARTS.impeller.fileName);
  const [metrics, setMetrics] = useState<GeometryMetrics>(SAMPLE_PARTS.impeller.metrics);
  const [customGeom, setCustomGeom] = useState<THREE.BufferGeometry | null>(null);

  const [process, setProcess] = useState<ProcessId>('FDM');
  const [printerId, setPrinterId] = useState('bambu-a1');
  const [matId, setMatId] = useState('pla-plus');
  const [layer, setLayer] = useState<50 | 100 | 200>(100);
  const [infill, setInfill] = useState(40);
  const [finish, setFinish] = useState<'as-printed' | 'vapor' | 'dyed' | 'bead'>('as-printed');
  const [qty, setQty] = useState(1);
  const [lead, setLead] = useState<'standard' | 'express' | 'rush'>('standard');
  const [orderedBanner, setOrderedBanner] = useState(false);

  const availMats = MATERIALS[process];
  const selectedMat = availMats.find((m) => m.id === matId) ?? availMats[0];
  const selectedPrinter = PRINTERS.find((printer) => printer.id === printerId) ?? PRINTERS[0];

  const handleSelectProcess = (nextProc: ProcessId) => {
    setProcess(nextProc);
    setMatId(MATERIALS[nextProc][0].id);
  };

  const handleSelectSample = (key: SamplePartKey) => {
    setPartKey(key);
    setCustomGeom(null);
    setFileName(SAMPLE_PARTS[key].fileName);
    setMetrics(SAMPLE_PARTS[key].metrics);
  };

 const handleFileUpload = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['stl', 'obj', 'step', 'stp', 'iges', 'igs'].includes(ext)) return;

    const reader = new FileReader();
    reader.onload = async (ev) => {
      if (!ev.target?.result) return;
      try {
        let geom: THREE.BufferGeometry;
        if (ext === 'stl') {
          geom = parseSTL(ev.target.result as ArrayBuffer);
        } else if (ext === 'obj') {
          geom = parseOBJ(ev.target.result as string);
        } else {
          geom = await parseSTEP(
            ev.target.result as ArrayBuffer,
            ext === 'iges' || ext === 'igs'
          );
        }
        if (!geom.attributes.position || geom.attributes.position.count < 9) return;
        const m = computeGeometryMetrics(geom);
        geom.center();
        setCustomGeom(geom);
        setFileName(file.name);
        setMetrics(m);
      } catch (err) {
        console.error('CAD parse error:', err);
      }
    };

    if (ext === 'obj') reader.readAsText(file);
    else reader.readAsArrayBuffer(file);
  };

  const { unitPrice, totalPrice, bulkDisc } = useMemo(() => {
    const proc = PROCESSES[process];
    const infillFactor = 0.65 + (infill / 100) * 0.35;
    const layerFactor = layer === 50 ? 1.25 : layer === 100 ? 1.0 : 0.88;
    const finishAddon = { 'as-printed': 0, vapor: 18, dyed: 12, bead: 15 }[finish];
    const leadMult = { standard: 1.0, express: 1.35, rush: 1.7 }[lead];
    const disc = qty >= 25 ? 0.75 : qty >= 10 ? 0.82 : qty >= 5 ? 0.9 : 1.0;

    const unit =
      (proc.baseFee + metrics.volumeCm3 * proc.rate * selectedMat.mult * infillFactor * layerFactor + finishAddon) *
      leadMult *
      disc *
      selectedPrinter.rateMultiplier;

    return { unitPrice: unit, totalPrice: unit * qty, bulkDisc: disc };
  }, [process, infill, layer, finish, lead, qty, metrics.volumeCm3, selectedMat.mult, selectedPrinter.rateMultiplier]);

  return (
    <main>
      <input
        ref={fileInputRef}
        type="file"
        accept=".stl,.obj,.step,.stp,.iges,.igs"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFileUpload(f);
          e.target.value = '';
        }}
      />

      {/* Top Sub-bar */}
      <div className="border-b border-outline-variant bg-surface-low px-4 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-on-surface-variant">Instant Quote Studio</span>
            <span className="text-outline">/</span>
            <select
              value={partKey}
              onChange={(e) => handleSelectSample(e.target.value as SamplePartKey)}
              className="rounded border border-outline-variant bg-surface-card px-2.5 py-1 font-mono text-xs text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="impeller">impeller_v4.step (Turbine Impeller)</option>
              <option value="gripper">robotics_gripper.stl (Wrist Housing)</option>
              <option value="lattice">heat_exchanger_lattice.3mf (Core)</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded border border-outline bg-surface-card px-3 py-1.5 font-mono text-xs text-on-surface transition hover:border-primary hover:text-primary"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload .STL / .OBJ</span>
          </button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-12">
        <div className="border-b border-outline-variant lg:col-span-7 lg:border-b-0 lg:border-r">
          <CadViewer
            fileName={fileName}
            partKey={partKey}
            customGeometry={customGeom}
            metrics={metrics}
            matVisual={selectedMat.visual}
          />
        </div>

        {/* Right Configurator */}
        <div className="flex flex-col bg-surface lg:col-span-5">
          <div className="flex-1 space-y-6 p-5 sm:p-6">
            <PrinterSelector
              selectedPrinterId={printerId}
              onSelect={(printer) => {
                setPrinterId(printer.id);
                if (process !== printer.process) handleSelectProcess(printer.process);
              }}
              partDims={metrics.dims}
            />

            {/* 1. Process */}
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                1. Manufacturing Process
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                {(Object.keys(PROCESSES) as ProcessId[]).map((k) => {
                  const active = process === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleSelectProcess(k)}
                      className={`rounded-lg border p-3 text-left transition ${
                        active
                          ? 'border-primary bg-primary/15'
                          : 'border-outline-variant bg-surface-card hover:border-outline'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`font-display text-sm font-bold ${active ? 'text-primary' : 'text-on-surface'}`}>
                          {PROCESSES[k].name}
                        </span>
                        <span className="font-mono text-[10px] text-on-surface-variant">{PROCESSES[k].tag}</span>
                      </div>
                      <p className="mt-1 font-mono text-[10px] text-on-surface-variant">{PROCESSES[k].spec}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Material */}
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                2. Engineering Material
              </p>
              <div className="mt-2.5 space-y-2">
                {availMats.map((m) => {
                  const active = selectedMat.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMatId(m.id)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition ${
                        active
                          ? 'border-primary bg-primary/10'
                          : 'border-outline-variant bg-surface-card hover:border-outline'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-4 w-4 rounded-full border border-white/25"
                          style={{ background: m.visual.color }}
                        />
                        <div>
                          <p className="text-xs font-semibold text-on-surface">{m.name}</p>
                          <p className="font-mono text-[10px] text-on-surface-variant">{m.specs}</p>
                        </div>
                      </div>
                      <span className={`font-mono text-xs ${active ? 'font-semibold text-primary' : 'text-on-surface-variant'}`}>
                        {m.cost}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Layer & Infill */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  3. Layer Resolution
                </p>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {([50, 100, 200] as const).map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setLayer(val)}
                      className={`rounded border py-2 font-mono text-xs transition ${
                        layer === val
                          ? 'border-primary bg-primary/15 font-semibold text-primary'
                          : 'border-outline-variant bg-surface-card text-on-surface-variant hover:border-outline'
                      }`}
                    >
                      {val}&mu;m
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-semibold uppercase tracking-wider text-on-surface-variant">Infill</span>
                  <span className="font-semibold text-primary">{infill}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={10}
                  value={infill}
                  onChange={(e) => setInfill(Number(e.target.value))}
                  className="mt-3 w-full accent-[#FF5500]"
                />
              </div>
            </div>

            {/* 4. Surface Finish */}
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                4. Surface Finish
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(
                  [
                    ['as-printed', 'As-Printed (+$0)'],
                    ['vapor', 'Vapor Smoothed (+$18)'],
                    ['dyed', 'Dyed Black (+$12)'],
                    ['bead', 'Bead Blasted (+$15)'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFinish(id)}
                    className={`rounded-md border px-3 py-1.5 font-mono text-xs transition ${
                      finish === id
                        ? 'border-primary bg-primary/15 font-semibold text-primary'
                        : 'border-outline-variant bg-surface-card text-on-surface-variant hover:border-outline'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Quantity & Lead Time */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  5. Quantity
                </p>
                <div className="mt-2 flex items-center rounded-md border border-outline-variant bg-surface-card">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 font-mono text-sm text-on-surface-variant hover:text-on-surface"
                  >
                    &minus;
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Math.min(500, Number(e.target.value) || 1)))}
                    className="w-full bg-transparent text-center font-mono text-sm font-semibold text-on-surface focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(500, q + 1))}
                    className="px-3 py-2 font-mono text-sm text-on-surface-variant hover:text-on-surface"
                  >
                    +
                  </button>
                </div>
                <p className={`mt-1 font-mono text-[10px] ${bulkDisc < 1 ? 'text-success' : 'text-on-surface-variant'}`}>
                  {bulkDisc < 1 ? `${Math.round((1 - bulkDisc) * 100)}% bulk discount applied` : '5+ save 10% • 10+ save 18%'}
                </p>
              </div>

              <div className="sm:col-span-7">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  6. Lead Time
                </p>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['standard', '5 Days', 'Standard'],
                      ['express', '48 Hrs', '+35%'],
                      ['rush', '24 Hrs', '+70%'],
                    ] as const
                  ).map(([id, days, sub]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setLead(id)}
                      className={`rounded border p-2 text-left transition ${
                        lead === id
                          ? 'border-primary bg-primary/15'
                          : 'border-outline-variant bg-surface-card hover:border-outline'
                      }`}
                    >
                      <p className={`font-mono text-[11px] font-semibold ${lead === id ? 'text-primary' : 'text-on-surface'}`}>
                        {days}
                      </p>
                      <p className="font-mono text-[10px] text-on-surface-variant">{sub}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Bottom Price Bar */}
          <div className="sticky bottom-0 border-t border-outline-variant bg-surface-card/95 p-5 backdrop-blur-md">
            {orderedBanner && (
              <div className="mb-3 flex items-center gap-2 rounded-md border border-success/40 bg-success/10 px-3 py-2 font-mono text-xs text-success">
                <Check className="h-4 w-4" />
                <span>Added {fileName} (&times;{qty}) to production queue!</span>
              </div>
            )}
            <div className="flex items-end justify-between">
              <div>
                <p className="font-mono text-[11px] text-on-surface-variant">
                  UNIT: <span className="text-on-surface">${unitPrice.toFixed(2)}</span>
                </p>
                <p className="mt-0.5 font-mono text-3xl font-bold text-on-surface">
                  ${totalPrice.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrderedBanner(true);
                  setTimeout(() => setOrderedBanner(false), 3500);
                }}
                className="glow-primary inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-surface transition hover:bg-primary-hover"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}