'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';

type CapKey = 'FDM' | 'SLA' | 'SLS' | 'MJF' | 'METAL';

const CAPABILITIES: Record<
  CapKey,
  {
    name: string;
    accuracy: string;
    minLayer: string;
    buildVol: string;
    lead: string;
    finish: string;
    bestFor: string;
    desc: string;
    strengths: string[];
  }
> = {
  FDM: {
    name: 'Industrial FDM',
    accuracy: '±0.20 mm',
    minLayer: '100 µm',
    buildVol: '256 × 256 × 256 mm',
    lead: '24–48 hrs',
    finish: 'Fine layer lines',
    bestFor: 'Jigs, fixtures, functional housings',
    desc: 'High-strength thermoplastic extrusion for rapid fixtures, enclosures, and carbon-reinforced functional parts at the lowest unit cost.',
    strengths: [
      'PLA, PLA+, PETG, TPU 95A & Carbon-Fiber PETG',
      '48-hour express and 24-hour priority dispatch',
      'Ideal for functional prototypes and assembly jigs',
    ],
  },
  SLA: {
    name: 'SLA Resin',
    accuracy: '±0.10 mm',
    minLayer: '25 µm',
    buildVol: '200 × 125 × 210 mm',
    lead: '48 hrs',
    finish: 'Smooth / Optical',
    bestFor: 'Fluidics, snap-fits, aesthetics',
    desc: 'Laser-cured photopolymers with ultra-fine 25 µm resolution and watertight, injection-mold-smooth surfaces.',
    strengths: [
      'Optical-grade clear microfluidic manifolds',
      'Crisp micro-features and tight snap-fits',
      'Tough ABS-like engineering resins',
    ],
  },
  SLS: {
    name: 'SLS Nylon',
    accuracy: '±0.15 mm',
    minLayer: '100 µm',
    buildVol: '380 × 284 × 380 mm',
    lead: '2–3 days',
    finish: 'Matte / Vapor smooth',
    bestFor: 'End-use brackets, complex ducts',
    desc: 'Powder-bed laser sintering producing isotropic, support-free engineering polymers ready for functional testing and end-use hardware.',
    strengths: [
      'Zero support marks on complex internal channels',
      'Chemical & fatigue resistant PA12 & PA12-CF',
      'Vapor smoothing available',
    ],
  },
  MJF: {
    name: 'Multi Jet Fusion',
    accuracy: '±0.15 mm',
    minLayer: '80 µm',
    buildVol: '380 × 284 × 380 mm',
    lead: '3 days',
    finish: 'Fine satin black',
    bestFor: 'Batch production (25–500 pcs)',
    desc: 'High-throughput thermal fusing ideal for bridge production runs of identical nylon assemblies with strong Z-axis isotropy.',
    strengths: [
      'Consistent mechanical properties in X, Y, and Z',
      'Rich matte charcoal surface finish',
      'Optimal unit economics for multi-part nesting',
    ],
  },
  METAL: {
    name: 'Metal DMLS',
    accuracy: '±0.08 mm',
    minLayer: '30 µm',
    buildVol: '250 × 250 × 325 mm',
    lead: '5–7 days',
    finish: 'Bead blasted / CNC',
    bestFor: 'Impellers, heat exchangers',
    desc: 'Direct metal laser sintering of aerospace alloys with internal conformal cooling lattices impossible to machine via traditional CNC.',
    strengths: [
      '99.7% dense Titanium Ti6Al4V & Aluminum AlSi10Mg',
      'In-house stress relief & heat treatment',
      'Optional CNC post-machining on critical bores',
    ],
  },
};

const DFM_RULES = [
  { num: '01', title: 'Wall Thickness', val: '≥ 0.8 mm', note: 'Minimum supported wall for SLS/SLA. Use ≥1.2 mm for structural FDM.' },
  { num: '02', title: 'Overhangs', val: '≤ 45°', note: 'Self-supporting angle for FDM/Metal. SLS & MJF require zero supports.' },
  { num: '03', title: 'Clearance', val: '0.3–0.5 mm', note: 'Recommended radial gap for print-in-place hinges and mating parts.' },
  { num: '04', title: 'Threads & Inserts', val: 'M3+ Inserts', note: 'Use heat-set brass inserts for repeatable torque in thermoplastics.' },
];

export default function CapabilitiesPage() {
  const [activeCap, setActiveCap] = useState<CapKey>('FDM');
  const current = CAPABILITIES[activeCap];

  return (
    <main data-theme="dark" className="min-h-screen bg-surface text-on-surface">
      <PageHeader
        title="Five processes. One instant quote."
        description="Tolerances, build envelopes, and design guidelines across our additive capabilities."
        action={
          <Link
            href="/quote"
            className="inline-flex items-center gap-2 bg-primary px-6 py-3 text-sm font-medium text-surface transition hover:bg-primary-hover"
          >
            <span>Upload CAD</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
      <div className="mx-auto max-w-[1440px] px-4 pb-24 sm:px-6 lg:px-8">
      {/* Process Tabs */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(CAPABILITIES) as CapKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveCap(key)}
            className={`rounded-sm border px-5 py-2.5 text-sm font-medium transition ${
              activeCap === key
                ? 'border-on-surface bg-on-surface text-surface'
                : 'border-outline-variant bg-surface text-on-surface-variant hover:border-outline hover:text-on-surface'
            }`}
          >
            {CAPABILITIES[key].name}
          </button>
        ))}
      </div>

      {/* Selected Process Details */}
      <div className="mt-6 grid grid-cols-1 gap-8 rounded-lg border border-outline-variant bg-surface-card p-6 sm:p-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-display text-3xl font-bold tracking-tight text-on-surface sm:text-4xl">{current.name}</h2>
          <p className="text-sm leading-relaxed text-on-surface-variant">{current.desc}</p>
          <ul className="space-y-2 pt-2">
            {current.strengths.map((s) => (
              <li key={s} className="flex items-center gap-2 text-sm text-on-surface">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="divide-y divide-outline-variant rounded-lg border border-outline-variant bg-surface-low text-sm lg:col-span-5">
          {[
            ['Tolerance', current.accuracy],
            ['Min Layer Height', current.minLayer],
            ['Build Volume', current.buildVol],
            ['Standard Lead Time', current.lead],
            ['Best For', current.bestFor],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between px-4 py-3">
              <span className="text-on-surface-variant">{k}</span>
              <span className="font-mono font-medium text-on-surface">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="mt-12 overflow-x-auto rounded-xl border border-outline-variant">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-outline-variant bg-surface-low text-xs font-semibold text-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Process</th>
              <th className="px-4 py-3">Tolerance</th>
              <th className="px-4 py-3">Layer</th>
              <th className="px-4 py-3">Build Volume</th>
              <th className="px-4 py-3">Lead Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant bg-surface">
            {(Object.keys(CAPABILITIES) as CapKey[]).map((key) => {
              const c = CAPABILITIES[key];
              return (
                <tr key={key} className="hover:bg-surface-low">
                  <td className="px-4 py-3 font-medium text-on-surface">{c.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">{c.accuracy}</td>
                  <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">{c.minLayer}</td>
                  <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">{c.buildVol}</td>
                  <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">{c.lead}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* DFM Guidelines */}
      <div className="mt-12">
        <h2 className="font-display text-xl font-semibold text-on-surface">
          Design for Manufacturability (DFM) Rules
        </h2>
        <div className="mt-4 grid grid-cols-1 divide-y divide-outline-variant rounded-xl border border-outline-variant sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {DFM_RULES.map((r) => (
            <div key={r.num} className="p-5">
              <p className="font-mono text-xs text-primary">{r.num}</p>
              <p className="mt-1 text-sm font-semibold text-on-surface">{r.title}</p>
              <p className="mt-2 font-mono text-lg font-semibold text-on-surface">{r.val}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-on-surface-variant">{r.note}</p>
            </div>
          ))}
        </div>
      </div>
      </div>
    </main>
  );
}
