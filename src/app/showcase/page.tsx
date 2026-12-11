'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ArrowRight, ChevronsLeftRight, Cpu, Layers } from 'lucide-react';

const INDUSTRIES = ['All', 'Robotics', 'Aerospace', 'Automotive', 'Medical', 'Consumer'];

const CASE_STUDIES = [
  { id: 'sc-1', title: 'Turbine Lattice Impeller', industry: 'Aerospace', process: 'METAL', mat: 'Ti6Al4V Titanium', spec: '±0.08 mm • 30µm', metric: '-38% Weight' },
  { id: 'sc-2', title: 'Microfluidic Valve Manifold', industry: 'Medical', process: 'SLA', mat: 'Accura ClearVue', spec: '25µm • Watertight', metric: 'Optical Grade' },
  { id: 'sc-3', title: '6-DOF Wrist Actuator Bracket', industry: 'Robotics', process: 'SLS', mat: 'PA12 Carbon', spec: '-42% Mass • 36h', metric: '±0.08 mm Bore' },
  { id: 'sc-4', title: 'EV Battery Cooling Core', industry: 'Automotive', process: 'METAL', mat: 'AlSi10Mg', spec: 'Internal Gyroid', metric: '+29% Thermal' },
  { id: 'sc-5', title: 'Optical Sensor Housing', industry: 'Consumer', process: 'SLA', mat: 'Tough 2000', spec: 'Ra 1.2µm Gloss', metric: '48h Batch' },
  { id: 'sc-6', title: 'Autonomous Drone Gimbal', industry: 'Robotics', process: 'SLS', mat: 'PA12 Nylon', spec: 'Vapor Smoothed', metric: 'IP67 Sealed' },
];

export default function ShowcasePage() {
  const [industry, setIndustry] = useState('All');
  const [sliderPct, setSliderPct] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const filtered = CASE_STUDIES.filter((c) => industry === 'All' || c.industry === industry);

  const updateSlider = (clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
    setSliderPct(pct);
  };

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            Field-Proven Hardware
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-on-surface sm:text-4xl">
            Built on NEXFORM. Proven in the Field.
          </h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {INDUSTRIES.map((ind) => (
            <button
              key={ind}
              type="button"
              onClick={() => setIndustry(ind)}
              className={`rounded-md border px-3 py-1 font-mono text-xs transition ${
                industry === ind
                  ? 'border-primary bg-primary font-semibold text-surface'
                  : 'border-outline-variant bg-surface-card text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      {/* Flagship Case Study */}
      <div className="mt-8 grid grid-cols-1 overflow-hidden rounded-2xl border border-outline-variant bg-surface-card lg:grid-cols-12">
        <div className="relative flex min-h-[260px] flex-col justify-between bg-surface-low p-6 tech-grid-bg lg:col-span-6">
          <span className="w-fit rounded border border-outline-variant bg-surface/90 px-2.5 py-1 font-mono text-[11px] text-cyan-accent">
            PA12 CARBON &bull; PRESS-FIT STEEL BUSHINGS
          </span>
          <div className="my-6 flex items-center justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-primary/40 bg-surface-card text-primary shadow-xl">
              <Cpu className="h-12 w-12" />
            </div>
          </div>
          <p className="font-mono text-[11px] text-on-surface-variant">
            Drop real macro photos into <code className="text-on-surface">public/images/</code> to replace this preview block.
          </p>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
          <div>
            <span className="rounded bg-primary/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">
              ROBOTICS &bull; FLAGSHIP CASE STUDY
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-on-surface">
              6-DOF Autonomous Manipulator Wrist Bracket
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
              Replaced a 4-piece CNC aluminum assembly with a single topology-optimized Carbon-Filled
              PA12 nylon print, achieving full stiffness targets while cutting end-effector inertia.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-lg border border-outline-variant bg-surface-low p-3">
                <p className="font-mono text-xl font-bold text-primary">-42%</p>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">Mass Reduction</p>
              </div>
              <div className="rounded-lg border border-outline-variant bg-surface-low p-3">
                <p className="font-mono text-xl font-bold text-on-surface">36 hrs</p>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">Turnaround</p>
              </div>
              <div className="rounded-lg border border-outline-variant bg-surface-low p-3">
                <p className="font-mono text-xl font-bold text-cyan-accent">&plusmn;0.08mm</p>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">Bore Tolerance</p>
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/quote"
              className="glow-primary inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2.5 text-xs font-semibold text-surface transition hover:bg-primary-hover"
            >
              <span>Inspect Similar Part in 3D</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/materials"
              className="rounded-md border border-outline px-4 py-2.5 text-xs font-semibold text-on-surface hover:bg-surface-high"
            >
              View PA12-CF Datasheet
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Before/After Surface Finish Slider */}
      <div className="mt-12 rounded-2xl border border-outline-variant bg-surface-card p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-accent">
              Post-Processing Comparison
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-on-surface">
              Drag to Compare: Raw As-Printed SLS vs. Vapor-Smoothed
            </h3>
          </div>
          <span className="font-mono text-xs text-on-surface-variant">
            Ra 8.2&mu;m &rarr; <strong className="text-success">Ra 1.4&mu;m Sealed</strong>
          </span>
        </div>

        <div
          ref={sliderRef}
          onPointerDown={(e) => {
            draggingRef.current = true;
            updateSlider(e.clientX);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) updateSlider(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          className="relative mt-5 h-60 w-full cursor-ew-resize select-none overflow-hidden rounded-xl border border-outline-variant bg-surface-low sm:h-72"
        >
          {/* After: Vapor-Smoothed */}
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0e1118] via-[#151a24] to-[#0a0c10]">
            <div className="text-center">
              <p className="font-display text-2xl font-bold text-on-surface">Vapor-Smoothed &amp; Dyed Black</p>
              <p className="mt-1 font-mono text-xs text-cyan-accent">Watertight • Injection-Mold Sheen • Ra 1.4µm</p>
            </div>
            <span className="absolute bottom-3 right-3 rounded border border-cyan-accent/40 bg-surface/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-accent">
              VAPOR-SMOOTHED &bull; Ra 1.4&mu;m
            </span>
          </div>

          {/* Before: Raw As-Printed */}
          <div
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#232732] via-[#1b1f28] to-[#14171f]"
            style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
          >
            <div className="text-center">
              <p className="font-display text-2xl font-bold text-on-surface">Raw As-Printed SLS</p>
              <p className="mt-1 font-mono text-xs text-on-surface-variant">Bead-Blasted Matte Powder Texture • Ra 8.2µm</p>
            </div>
            <span className="absolute bottom-3 left-3 rounded border border-outline bg-surface/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-on-surface">
              RAW AS-PRINTED &bull; Ra 8.2&mu;m
            </span>
          </div>

          {/* Drag Handle */}
          <div
            className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-primary shadow-[0_0_12px_#FF5500]"
            style={{ left: `${sliderPct}%` }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-primary bg-surface text-primary shadow-lg">
              <ChevronsLeftRight className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Case Study Gallery */}
      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-xl border border-outline-variant bg-surface-card p-5 transition hover:border-outline"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="rounded bg-surface-high px-2 py-0.5 font-semibold text-on-surface">
                  {item.industry.toUpperCase()}
                </span>
                <span className="text-cyan-accent">{item.metric}</span>
              </div>
              <div className="mt-4 flex items-center gap-2 font-mono text-[11px] text-primary">
                <Layers className="h-3.5 w-3.5" />
                <span>{item.process} &bull; {item.mat}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-on-surface">{item.title}</h3>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-outline-variant pt-3.5">
              <span className="font-mono text-[11px] text-on-surface-variant">{item.spec}</span>
              <Link href="/quote" className="font-mono text-xs font-semibold text-primary hover:underline">
                Print Similar &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}