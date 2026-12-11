'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Box, CheckCircle2, Layers, Lock, Printer } from 'lucide-react';
import { PRINTERS } from '@/lib/printers';

type CapKey = 'FDM' | 'SLA' | 'SLS' | 'MJF' | 'METAL';

const CAPABILITIES: Record<
  CapKey,
  {
    name: string;
    tag: string;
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
    tag: '24–48 HRS',
    accuracy: '±0.20 mm',
    minLayer: '100µm',
    buildVol: '600 × 600 × 500 mm',
    lead: '24–48 hrs',
    finish: 'Visible layers',
    bestFor: 'Jigs, fixtures, large enclosures',
    desc: 'High-strength thermoplastic extrusion for rapid fixtures, large housings, and carbon-reinforced functional parts at the lowest unit cost.',
    strengths: [
      'Largest build envelope up to 600 mm',
      'Continuous carbon-fiber PETG, ASA & ULTEM 9085',
      '24-hour rush dispatch available',
    ],
  },
  SLA: {
    name: 'SLA Resin',
    tag: '25µm DETAIL',
    accuracy: '±0.10 mm',
    minLayer: '25µm',
    buildVol: '335 × 200 × 300 mm',
    lead: '48 hrs',
    finish: 'Smooth / Optical',
    bestFor: 'Fluidics, snap-fits, aesthetics',
    desc: 'Laser-cured photopolymers with ultra-fine 25µm resolution and watertight, injection-mold-smooth surfaces.',
    strengths: [
      'Optical-grade clear microfluidic manifolds',
      'Crisp micro-features and tight snap-fits',
      'Tough ABS-like & high-temp ceramic resins',
    ],
  },
  SLS: {
    name: 'SLS Nylon',
    tag: 'SUPPORT-FREE',
    accuracy: '±0.15 mm',
    minLayer: '100µm',
    buildVol: '380 × 284 × 380 mm',
    lead: '2–3 days',
    finish: 'Matte / Vapor smooth',
    bestFor: 'End-use brackets, complex ducts',
    desc: 'Powder-bed laser sintering producing isotropic, support-free engineering polymers ready for harsh functional testing and end-use hardware.',
    strengths: [
      'Zero support marks on complex internal channels',
      'Chemical & fatigue resistant PA12 & PA12-CF',
      'Vapor smoothing available down to Ra 1.4µm',
    ],
  },
  MJF: {
    name: 'Multi Jet Fusion',
    tag: 'BATCH PROD',
    accuracy: '±0.15 mm',
    minLayer: '80µm',
    buildVol: '380 × 284 × 380 mm',
    lead: '3 days',
    finish: 'Fine satin black',
    bestFor: 'Batch production (50–500 pcs)',
    desc: 'High-throughput thermal fusing ideal for bridge production runs of 25–500 identical nylon assemblies with superior Z-axis isotropy.',
    strengths: [
      'Consistent mechanical properties in X, Y, and Z',
      'Rich matte charcoal surface finish out of the bed',
      'Best unit economics for multi-part nesting',
    ],
  },
  METAL: {
    name: 'Metal DMLS',
    tag: 'AEROSPACE',
    accuracy: '±0.08 mm',
    minLayer: '30µm',
    buildVol: '250 × 250 × 325 mm',
    lead: '5–7 days',
    finish: 'Bead blasted / CNC',
    bestFor: 'Impellers, heat exchangers',
    desc: 'Direct metal laser sintering of aerospace alloys with internal conformal cooling lattices impossible to machine via traditional CNC.',
    strengths: [
      '99.7% dense Titanium Ti6Al4V & Aluminum AlSi10Mg',
      'In-house stress relief & heat treatment',
      'Optional 5-axis CNC post-machining on critical bores',
    ],
  },
};

const DFM_RULES = [
  { num: '01 • WALL THICKNESS', val: '≥ 0.8 mm', note: 'Minimum supported wall for SLS/SLA. Use ≥1.2 mm for structural FDM or tall unsupported ribs.' },
  { num: '02 • OVERHANGS', val: '≤ 45°', note: 'Self-supporting angle for FDM/Metal. SLS & MJF powder beds require zero sacrificial supports.' },
  { num: '03 • CLEARANCE', val: '0.3–0.5 mm', note: 'Recommended radial gap for print-in-place hinges, sliding assemblies, and mating enclosures.' },
  { num: '04 • THREADS & INSERTS', val: 'M3+ Inserts', note: 'Use heat-set brass inserts for repeatable torque in plastics; post-tap metal holes smaller than M6.' },
];

export default function CapabilitiesPage() {
  const [activeCap, setActiveCap] = useState<CapKey>('SLS');
  const current = CAPABILITIES[activeCap];

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
          Manufacturing Capabilities
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-on-surface sm:text-4xl">
          Industrial Processes Engineered for End-Use Parts
        </h1>
        <p className="mt-3 text-sm text-on-surface-variant">
          Select a technology below to inspect build envelopes, tolerances, and design rules before quoting.
        </p>
      </div>

      {/* Machine Fleet */}
      <section className="mt-14" aria-labelledby="machine-fleet-heading">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            Available Printers
          </p>
          <h2 id="machine-fleet-heading" className="mt-2 font-display text-2xl font-bold text-on-surface">
            Our Machine Fleet
          </h2>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {PRINTERS.map((printer) => {
            const isAvailable = printer.status === 'available';

            return (
              <article
                key={printer.id}
                className={`rounded-xl border p-5 ${
                  isAvailable
                    ? 'border-success/30 bg-surface-card'
                    : 'border-outline-variant bg-surface-card'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Printer className={`h-5 w-5 ${isAvailable ? 'text-primary' : 'text-on-surface-variant'}`} />
                    <div>
                      <p className="font-display font-bold text-on-surface">{printer.name}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                        {printer.process}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] font-semibold ${
                      isAvailable
                        ? 'border-success/30 bg-success/10 text-success'
                        : 'border-outline-variant bg-surface-low text-on-surface-variant'
                    }`}
                  >
                    {isAvailable ? (
                      <>
                        <span className="h-1.5 w-1.5 rounded-full bg-success" />
                        ONLINE
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        COMING SOON
                      </>
                    )}
                  </span>
                </div>
                <p className="mt-4 font-mono text-xs text-cyan-accent">
                  {printer.buildVolume.x} × {printer.buildVolume.y} × {printer.buildVolume.z} mm
                </p>
                <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">{printer.highlight}</p>
                <div className="mt-4 border-t border-outline-variant pt-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                    Supported Materials
                  </p>
                  <p className="mt-1 text-xs text-on-surface">{printer.supportedMaterials.join(' · ')}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Process Tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {(Object.keys(CAPABILITIES) as CapKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveCap(key)}
            className={`rounded-md border px-4 py-2 font-mono text-xs font-semibold transition ${
              activeCap === key
                ? 'border-primary bg-primary text-surface'
                : 'border-outline-variant bg-surface-card text-on-surface-variant hover:border-outline hover:text-on-surface'
            }`}
          >
            {CAPABILITIES[key].name}
          </button>
        ))}
      </div>

      {/* Featured Deep-Dive Card */}
      <div className="mt-6 grid grid-cols-1 gap-6 rounded-xl border border-outline-variant bg-surface-card p-6 lg:grid-cols-12">
        {/* Left Technical Envelope Visual */}
        <div className="flex flex-col justify-between rounded-lg border border-outline-variant bg-surface-low p-6 tech-grid-bg lg:col-span-5">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="rounded bg-primary/15 px-2.5 py-1 font-semibold text-primary">{current.tag}</span>
            <span className="text-on-surface-variant">{activeCap} FLEET</span>
          </div>
          <div className="my-8 flex flex-col items-center justify-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-primary/40 bg-surface-card text-primary shadow-lg">
              <Box className="h-10 w-10" />
            </div>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
              Max Build Volume
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-cyan-accent">{current.buildVol}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-outline-variant pt-4 font-mono text-xs">
            <div>
              <p className="text-[10px] text-on-surface-variant">ACCURACY</p>
              <p className="mt-0.5 font-semibold text-on-surface">{current.accuracy}</p>
            </div>
            <div>
              <p className="text-[10px] text-on-surface-variant">MIN LAYER</p>
              <p className="mt-0.5 font-semibold text-on-surface">{current.minLayer}</p>
            </div>
          </div>
        </div>

        {/* Right Details */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="inline-flex items-center gap-1 rounded border border-outline-variant px-2.5 py-0.5 text-on-surface-variant">
                <Layers className="h-3.5 w-3.5 text-cyan-accent" /> {current.finish}
              </span>
              <span className="rounded border border-success/30 bg-success/10 px-2.5 py-0.5 text-success">
                Lead: {current.lead}
              </span>
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-on-surface">{current.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">{current.desc}</p>
            <ul className="mt-5 space-y-2.5 text-sm text-on-surface">
              {current.strengths.map((s) => (
                <li key={s} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 border-t border-outline-variant pt-5">
            <Link
              href="/quote"
              className="glow-primary inline-flex items-center gap-1.5 rounded-md bg-primary px-5 py-2.5 text-xs font-semibold text-surface transition hover:bg-primary-hover"
            >
              <span>Start Quote with {current.name}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/materials"
              className="rounded-md border border-outline px-4 py-2.5 text-xs font-semibold text-on-surface hover:bg-surface-high"
            >
              Browse Compatible Materials
            </Link>
          </div>
        </div>
      </div>

      {/* Comparison Matrix */}
      <div className="mt-14">
        <h2 className="font-display text-2xl font-bold text-on-surface">Process Comparison Matrix</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-outline-variant bg-surface-card">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-outline-variant bg-surface-low font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
              <tr>
                <th className="px-4 py-3.5">Process</th>
                <th className="px-4 py-3.5">Accuracy</th>
                <th className="px-4 py-3.5">Min Layer</th>
                <th className="px-4 py-3.5">Max Build Size</th>
                <th className="px-4 py-3.5">Surface Finish</th>
                <th className="px-4 py-3.5">Lead Time</th>
                <th className="px-4 py-3.5">Best For</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-mono text-xs">
              {(Object.keys(CAPABILITIES) as CapKey[]).map((k) => {
                const p = CAPABILITIES[k];
                return (
                  <tr
                    key={k}
                    onClick={() => setActiveCap(k)}
                    className={`cursor-pointer transition ${
                      activeCap === k ? 'bg-surface-high/90' : 'hover:bg-surface-high/50'
                    }`}
                  >
                    <td className="px-4 py-3.5 font-sans font-semibold text-on-surface">{p.name}</td>
                    <td className="px-4 py-3.5 text-cyan-accent">{p.accuracy}</td>
                    <td className="px-4 py-3.5 text-on-surface-variant">{p.minLayer}</td>
                    <td className="px-4 py-3.5 text-on-surface">{p.buildVol}</td>
                    <td className="px-4 py-3.5 text-on-surface-variant">{p.finish}</td>
                    <td className="px-4 py-3.5 text-success">{p.lead}</td>
                    <td className="px-4 py-3.5 font-sans text-on-surface-variant">{p.bestFor}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* DFM Rules */}
      <div className="mt-14">
        <h2 className="font-display text-2xl font-bold text-on-surface">
          Design for Additive Manufacturing (DFM) Rules
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DFM_RULES.map((rule) => (
            <div key={rule.num} className="rounded-xl border border-outline-variant bg-surface-card p-5">
              <p className="font-mono text-xs text-primary">{rule.num}</p>
              <p className="mt-2 font-mono text-2xl font-bold text-on-surface">{rule.val}</p>
              <p className="mt-1.5 text-xs text-on-surface-variant">{rule.note}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}