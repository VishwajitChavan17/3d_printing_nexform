'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';

interface MaterialSpec {
  id: string;
  name: string;
  process: 'SLS' | 'SLA' | 'FDM' | 'METAL';
  category: string;
  cost: string;
  swatch: string;
  tensile: number;
  hdt: number;
  highTemp: boolean;
  waterproof: boolean;
  esd: boolean;
  translucent: boolean;
  summary: string;
  finishes: string[];
  tolerance: string;
}

const MATERIALS: MaterialSpec[] = [
  { id: 'pa12-cf', name: 'PA12 Carbon Fiber', process: 'SLS', category: 'Carbon Composites', cost: '$$$', swatch: '#1F232B', tensile: 76, hdt: 178, highTemp: true, waterproof: false, esd: true, translucent: false, summary: 'Stiff, lightweight carbon-filled nylon for robotics arms and aerospace brackets.', finishes: ['As-Printed Matte', 'Vapor Smoothed', 'Dyed Jet Black'], tolerance: '±0.15 mm' },
  { id: 'pa12', name: 'PA12 Nylon', process: 'SLS', category: 'Rigid Plastics', cost: '$$', swatch: '#333945', tensile: 48, hdt: 172, highTemp: true, waterproof: true, esd: false, translucent: false, summary: 'Industry-standard powder-bed nylon with balanced ductility and chemical resistance.', finishes: ['As-Printed Grey', 'Dyed Black', 'Vapor Smoothed'], tolerance: '±0.15 mm' },
  { id: 'clear-sla', name: 'Accura ClearVue Resin', process: 'SLA', category: 'Engineering Resins', cost: '$$', swatch: '#BAE6FD', tensile: 65, hdt: 68, highTemp: false, waterproof: true, esd: false, translucent: true, summary: 'Optical-clarity SLA photopolymer for microfluidic manifolds and light-pipe lenses.', finishes: ['Sanded Translucent', 'Optical Clear Coat'], tolerance: '±0.10 mm' },
  { id: 'tough-2000', name: 'Tough 2000 ABS-Like', process: 'SLA', category: 'Engineering Resins', cost: '$$', swatch: '#475569', tensile: 46, hdt: 63, highTemp: false, waterproof: true, esd: false, translucent: false, summary: 'Simulates injection-molded ABS strength for snap-fit enclosures and housings.', finishes: ['Matte Cured', 'Clear Lacquer'], tolerance: '±0.10 mm' },
  { id: 'cf-petg', name: 'Carbon-Fiber PETG', process: 'FDM', category: 'Carbon Composites', cost: '$', swatch: '#242933', tensile: 58, hdt: 82, highTemp: false, waterproof: true, esd: true, translucent: false, summary: 'Low-warp, high-modulus filament ideal for manufacturing jigs and drone frames.', finishes: ['As-Printed'], tolerance: '±0.20 mm' },
  { id: 'ultem-9085', name: 'ULTEM 9085 (PEI)', process: 'FDM', category: 'Rigid Plastics', cost: '$$$', swatch: '#8B6B43', tensile: 71, hdt: 153, highTemp: true, waterproof: true, esd: false, translucent: false, summary: 'FST-rated aerospace thermoplastic with extreme thermal and chemical stability.', finishes: ['As-Printed'], tolerance: '±0.20 mm' },
  { id: 'tpu-95a', name: 'TPU 95A Elastomer', process: 'FDM', category: 'Elastomers', cost: '$$', swatch: '#4A607A', tensile: 18, hdt: 75, highTemp: false, waterproof: true, esd: false, translucent: false, summary: 'Tear-resistant elastomer for vibration dampers, gaskets, and grippers.', finishes: ['As-Printed', 'Vapor Smoothed'], tolerance: '±0.20 mm' },
  { id: 'ti64', name: 'Titanium Ti6Al4V (Gr 23)', process: 'METAL', category: 'Metals', cost: '$$$$', swatch: '#8A94A6', tensile: 1050, hdt: 600, highTemp: true, waterproof: true, esd: true, translucent: false, summary: 'Aerospace-grade titanium alloy delivering high strength-to-weight ratio.', finishes: ['Bead Blasted', 'CNC Post-Machined'], tolerance: '±0.08 mm' },
  { id: 'alsi10mg', name: 'Aluminum AlSi10Mg', process: 'METAL', category: 'Metals', cost: '$$$', swatch: '#9CA3AF', tensile: 420, hdt: 310, highTemp: true, waterproof: true, esd: true, translucent: false, summary: 'Lightweight thermal-conductive aluminum alloy for heat exchangers and housings.', finishes: ['Bead Blasted', 'Black Anodized'], tolerance: '±0.08 mm' },
];

const CATEGORIES = ['All', 'Rigid Plastics', 'Engineering Resins', 'Carbon Composites', 'Elastomers', 'Metals'];

type PropFlag = 'highTemp' | 'waterproof' | 'esd' | 'translucent';

export default function MaterialsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [props, setProps] = useState<Record<PropFlag, boolean>>({
    highTemp: false,
    waterproof: false,
    esd: false,
    translucent: false,
  });
  const [drawerMat, setDrawerMat] = useState<MaterialSpec | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return MATERIALS.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (q && !(m.name.toLowerCase().includes(q) || m.summary.toLowerCase().includes(q) || m.process.toLowerCase().includes(q))) {
        return false;
      }
      if (props.highTemp && !m.highTemp) return false;
      if (props.waterproof && !m.waterproof) return false;
      if (props.esd && !m.esd) return false;
      if (props.translucent && !m.translucent) return false;
      return true;
    });
  }, [search, category, props]);

  const toggleProp = (key: PropFlag) => setProps((p) => ({ ...p, [key]: !p[key] }));

  return (
    <main data-theme="light" className="min-h-screen bg-surface text-on-surface">
      <PageHeader
        title="Engineering materials, side by side."
        description={`Compare tensile strength, heat deflection, and tolerances across ${filtered.length} materials.`}
        action={
          <Link
            href="/quote"
            className="bg-on-surface px-6 py-3 text-sm font-medium text-surface transition hover:opacity-85"
          >
            Quote with these materials
          </Link>
        }
      />
      <div className="mx-auto max-w-[1440px] px-4 pb-24 sm:px-6 lg:px-8">
      {/* Search & Filters */}
      <div className="space-y-3 rounded-3xl border border-outline-variant bg-surface-low p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search PA12, Titanium, Clear Resin, TPU..."
              className="w-full rounded-md border border-outline-variant bg-surface py-2 pl-9 pr-3 text-sm text-on-surface placeholder-on-surface-variant focus:border-on-surface focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['highTemp', 'High Temp'],
                ['waterproof', 'Waterproof'],
                ['esd', 'ESD-Safe'],
                ['translucent', 'Translucent'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => toggleProp(key)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                  props[key]
                    ? 'border-on-surface bg-on-surface text-surface'
                    : 'border-outline-variant bg-surface text-on-surface-variant hover:border-outline'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                category === cat
                  ? 'bg-on-surface text-surface'
                  : 'text-on-surface-variant hover:bg-surface hover:text-on-surface'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Material Grid */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((mat) => (
          <button
            key={mat.id}
            type="button"
            onClick={() => setDrawerMat(mat)}
            className="flex flex-col justify-between rounded-3xl border border-outline-variant bg-surface p-6 text-left transition hover:border-on-surface hover:shadow-[0_18px_40px_-24px_rgba(14,18,23,0.35)]"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="h-8 w-8 shrink-0 rounded-md border border-outline-variant"
                    style={{ backgroundColor: mat.swatch }}
                  />
                  <div>
                    <h2 className="font-display text-base font-semibold text-on-surface">
                      {mat.name}
                    </h2>
                    <p className="text-xs text-on-surface-variant">
                      {mat.process} &bull; {mat.category}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-on-surface-variant">{mat.cost}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">{mat.summary}</p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-outline-variant pt-4 text-xs">
              <div>
                <p className="text-[11px] text-on-surface-variant">Tensile</p>
                <p className="font-mono font-semibold text-on-surface">{mat.tensile} MPa</p>
              </div>
              <div>
                <p className="text-[11px] text-on-surface-variant">HDT</p>
                <p className="font-mono font-semibold text-on-surface">{mat.hdt}°C</p>
              </div>
              <div>
                <p className="text-[11px] text-on-surface-variant">Tolerance</p>
                <p className="font-mono font-semibold text-on-surface">{mat.tolerance}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Datasheet Drawer */}
      {drawerMat && (
        <div className="fixed inset-0 z-50 flex justify-end bg-on-surface/35 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-outline-variant bg-surface p-6 shadow-xl">
            <div className="space-y-5 overflow-y-auto">
              <div className="flex items-start justify-between border-b border-outline-variant pb-4">
                <div>
                  <p className="text-xs font-medium text-on-surface-variant">
                    {drawerMat.process} &bull; {drawerMat.category}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-on-surface">
                    {drawerMat.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerMat(null)}
                  className="rounded-md p-1.5 text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-sm leading-relaxed text-on-surface-variant">{drawerMat.summary}</p>

              <div className="divide-y divide-outline-variant rounded-lg border border-outline-variant text-sm">
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-on-surface-variant">Tensile Strength</span>
                  <span className="font-mono font-semibold">{drawerMat.tensile} MPa</span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-on-surface-variant">Heat Deflection (HDT)</span>
                  <span className="font-mono font-semibold">{drawerMat.hdt}°C</span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-on-surface-variant">Standard Tolerance</span>
                  <span className="font-mono font-semibold">{drawerMat.tolerance}</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-on-surface-variant">
                  Available Finishes
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {drawerMat.finishes.map((f) => (
                    <span
                      key={f}
                      className="rounded-md border border-outline-variant bg-surface-low px-2.5 py-1 text-xs text-on-surface"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/quote"
              className="mt-6 block w-full rounded-lg bg-on-surface py-3 text-center text-sm font-semibold text-surface hover:bg-on-surface/90"
            >
              Start Quote with {drawerMat.name}
            </Link>
          </div>
        </div>
      )}
      </div>
    </main>
  );
}
