'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';

interface MaterialSpec {
  id: string;
  name: string;
  process: 'SLS' | 'SLA' | 'FDM' | 'METAL';
  category: string;
  cost: string;
  swatch: string;
  tensile: number;
  tensilePct: number;
  hdt: number;
  hdtPct: number;
  smooth: number;
  highTemp: boolean;
  waterproof: boolean;
  esd: boolean;
  translucent: boolean;
  summary: string;
  finishes: string[];
  tolerance: string;
}

const MATERIALS: MaterialSpec[] = [
  { id: 'pa12-cf', name: 'PA12 Carbon Fiber', process: 'SLS', category: 'Carbon Composites', cost: '$$$', swatch: '#1d2028', tensile: 76, tensilePct: 72, hdt: 178, hdtPct: 76, smooth: 74, highTemp: true, waterproof: false, esd: true, translucent: false, summary: 'Stiff, lightweight carbon-filled nylon for robotics arms and aerospace brackets.', finishes: ['As-Printed Matte', 'Vapor Smoothed', 'Dyed Jet Black'], tolerance: '±0.15 mm' },
  { id: 'pa12', name: 'PA12 Nylon (Versatile)', process: 'SLS', category: 'Rigid Plastics', cost: '$$', swatch: '#2d323e', tensile: 48, tensilePct: 50, hdt: 172, hdtPct: 70, smooth: 72, highTemp: true, waterproof: true, esd: false, translucent: false, summary: 'Industry-standard powder-bed nylon with balanced ductility and chemical resistance.', finishes: ['As-Printed Grey', 'Dyed Black', 'Vapor Smoothed'], tolerance: '±0.15 mm' },
  { id: 'clear-sla', name: 'Accura ClearVue Resin', process: 'SLA', category: 'Engineering Resins', cost: '$$', swatch: '#8be9fd', tensile: 65, tensilePct: 62, hdt: 68, hdtPct: 36, smooth: 96, highTemp: false, waterproof: true, esd: false, translucent: true, summary: 'Optical-clarity SLA photopolymer for microfluidic manifolds and light-pipe lenses.', finishes: ['Sanded Translucent', 'Optical Clear Coat'], tolerance: '±0.10 mm' },
  { id: 'tough-2000', name: 'Tough 2000 ABS-Like', process: 'SLA', category: 'Engineering Resins', cost: '$$', swatch: '#3b4252', tensile: 46, tensilePct: 48, hdt: 63, hdtPct: 32, smooth: 94, highTemp: false, waterproof: true, esd: false, translucent: false, summary: 'Simulates injection-molded ABS strength for snap-fit enclosures and housings.', finishes: ['Matte Cured', 'Clear Lacquer'], tolerance: '±0.10 mm' },
  { id: 'cf-petg', name: 'Carbon-Fiber PETG', process: 'FDM', category: 'Carbon Composites', cost: '$', swatch: '#1e222b', tensile: 58, tensilePct: 58, hdt: 82, hdtPct: 45, smooth: 60, highTemp: false, waterproof: true, esd: true, translucent: false, summary: 'Low-warp, high-modulus filament ideal for manufacturing jigs and drone frames.', finishes: ['As-Printed'], tolerance: '±0.20 mm' },
  { id: 'ultem-9085', name: 'ULTEM 9085 (PEI)', process: 'FDM', category: 'Rigid Plastics', cost: '$$$', swatch: '#8b6b43', tensile: 71, tensilePct: 68, hdt: 153, hdtPct: 66, smooth: 58, highTemp: true, waterproof: true, esd: false, translucent: false, summary: 'FST-rated aerospace thermoplastic with extreme thermal and chemical stability.', finishes: ['As-Printed'], tolerance: '±0.20 mm' },
  { id: 'tpu-95a', name: 'TPU 95A Elastomer', process: 'SLS', category: 'Elastomers', cost: '$$', swatch: '#20242c', tensile: 18, tensilePct: 26, hdt: 75, hdtPct: 40, smooth: 68, highTemp: false, waterproof: true, esd: false, translucent: false, summary: 'Tear-resistant rubber-like elastomer for vibration dampers, gaskets, and grippers.', finishes: ['As-Printed', 'Vapor Smoothed'], tolerance: '±0.20 mm' },
  { id: 'ti64', name: 'Titanium Ti6Al4V (Gr 23)', process: 'METAL', category: 'Metals', cost: '$$$$', swatch: '#9aa4b2', tensile: 1050, tensilePct: 98, hdt: 600, hdtPct: 100, smooth: 78, highTemp: true, waterproof: true, esd: true, translucent: false, summary: 'Aerospace-grade titanium alloy delivering unmatched strength-to-weight ratio.', finishes: ['Bead Blasted', 'CNC Post-Machined'], tolerance: '±0.08 mm' },
  { id: 'alsi10mg', name: 'Aluminum AlSi10Mg', process: 'METAL', category: 'Metals', cost: '$$$', swatch: '#b8c0cc', tensile: 420, tensilePct: 86, hdt: 310, hdtPct: 88, smooth: 80, highTemp: true, waterproof: true, esd: true, translucent: false, summary: 'Lightweight thermal-conductive aluminum alloy for heat exchangers and housings.', finishes: ['Bead Blasted', 'Black Anodized'], tolerance: '±0.08 mm' },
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
    <main className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold text-on-surface sm:text-4xl">
          Engineering Materials Library
        </h1>
        <span className="rounded-full border border-outline-variant bg-surface-card px-2.5 py-0.5 font-mono text-xs text-primary">
          {filtered.length} Materials
        </span>
      </div>
      <p className="mt-2 text-sm text-on-surface-variant">
        Compare mechanical strength, heat deflection, and process compatibility. Click any material for its full datasheet.
      </p>

      {/* Search & Filters */}
      <div className="mt-6 space-y-3 rounded-xl border border-outline-variant bg-surface-card p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search PA12, Titanium, Clear Resin, ESD, TPU..."
              className="w-full rounded-md border border-outline-variant bg-surface-low py-2 pl-9 pr-3 text-sm text-on-surface placeholder-on-surface-variant focus:border-primary focus:outline-none"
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
                className={`rounded-md border px-3 py-1.5 font-mono text-xs transition ${
                  props[key]
                    ? 'border-primary bg-primary/15 font-semibold text-primary'
                    : 'border-outline-variant bg-surface-low text-on-surface-variant hover:border-outline'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-outline-variant pt-3">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-md px-3 py-1 font-mono text-xs transition ${
                category === c
                  ? 'bg-primary font-semibold text-surface'
                  : 'bg-surface-low text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Materials Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.length > 0 ? (
          filtered.map((m) => (
            <div
              key={m.id}
              className="flex flex-col justify-between rounded-xl border border-outline-variant bg-surface-card p-5 transition hover:border-outline"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full border border-white/25" style={{ background: m.swatch }} />
                    <span className="rounded bg-surface-high px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-accent">
                      {m.process}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-on-surface-variant">{m.cost}</span>
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-on-surface">{m.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{m.summary}</p>

                <div className="mt-4 space-y-2.5 font-mono text-[11px]">
                  <div>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Tensile Strength</span>
                      <span className="text-on-surface">{m.tensile} MPa</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-surface-low">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${m.tensilePct}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Heat Deflection</span>
                      <span className="text-on-surface">{m.hdt}&deg;C</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-surface-low">
                      <div className="h-full rounded-full bg-cyan-accent" style={{ width: `${m.hdtPct}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Surface Smoothness</span>
                      <span className="text-on-surface">{m.smooth}/100</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-surface-low">
                      <div className="h-full rounded-full bg-success" style={{ width: `${m.smooth}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-outline-variant pt-3.5">
                <button
                  type="button"
                  onClick={() => setDrawerMat(m)}
                  className="font-mono text-xs text-on-surface-variant hover:text-on-surface"
                >
                  View Datasheet
                </button>
                <Link href="/quote" className="font-mono text-xs font-semibold text-primary hover:underline">
                  Quote Material &rarr;
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-xl border border-outline-variant bg-surface-card p-10 text-center text-sm text-on-surface-variant">
            No materials match those filters. Try clearing one of the property toggles.
          </div>
        )}
      </div>

      {/* Slide-Over Datasheet Drawer */}
      {drawerMat && (
        <div
          onClick={() => setDrawerMat(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-full w-full max-w-md flex-col border-l border-outline-variant bg-surface-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
              <div>
                <span className="rounded bg-primary/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                  {drawerMat.process}
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-on-surface">{drawerMat.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerMat(null)}
                className="rounded-md border border-outline-variant p-1.5 text-on-surface-variant hover:text-on-surface"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto p-6 text-sm">
              <p className="leading-relaxed text-on-surface-variant">{drawerMat.summary}</p>
              <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-low">
                <table className="w-full font-mono text-xs">
                  <tbody className="divide-y divide-outline-variant">
                    <tr><td className="px-4 py-2.5 text-on-surface-variant">Category</td><td className="px-4 py-2.5 text-right text-on-surface">{drawerMat.category}</td></tr>
                    <tr><td className="px-4 py-2.5 text-on-surface-variant">Tensile Strength</td><td className="px-4 py-2.5 text-right text-on-surface">{drawerMat.tensile} MPa</td></tr>
                    <tr><td className="px-4 py-2.5 text-on-surface-variant">Heat Deflection (HDT)</td><td className="px-4 py-2.5 text-right text-cyan-accent">{drawerMat.hdt}&deg;C</td></tr>
                    <tr><td className="px-4 py-2.5 text-on-surface-variant">Tolerance</td><td className="px-4 py-2.5 text-right text-on-surface">{drawerMat.tolerance}</td></tr>
                    <tr><td className="px-4 py-2.5 text-on-surface-variant">Watertight</td><td className="px-4 py-2.5 text-right text-on-surface">{drawerMat.waterproof ? 'Yes' : 'With Vapor Smooth'}</td></tr>
                    <tr><td className="px-4 py-2.5 text-on-surface-variant">ESD-Safe</td><td className="px-4 py-2.5 text-right text-on-surface">{drawerMat.esd ? 'Yes' : 'No'}</td></tr>
                  </tbody>
                </table>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
                  Available Surface Finishes
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {drawerMat.finishes.map((f) => (
                    <span
                      key={f}
                      className="rounded border border-outline-variant bg-surface-low px-2.5 py-1 font-mono text-xs text-on-surface"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t border-outline-variant bg-surface-low p-5">
              <Link
                href="/quote"
                className="glow-primary block w-full rounded-md bg-primary py-3 text-center text-sm font-semibold text-surface transition hover:bg-primary-hover"
              >
                Start Quote with {drawerMat.name}
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}