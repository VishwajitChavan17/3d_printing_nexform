'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowUpRight, FileBox, ShieldCheck, UploadCloud } from 'lucide-react';

const HeroPrintScene = dynamic(() => import('@/components/three/HeroPrintScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] w-full items-center justify-center rounded-xl border border-outline-variant bg-surface-low font-mono text-xs text-on-surface-variant sm:h-[490px]">
      INITIALIZING 3D VIEWPORT...
    </div>
  ),
});

export default function HomePage() {
  const router = useRouter();

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-outline-variant tech-grid-bg">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-surface/30 via-surface/65 to-surface" />
        <div className="relative mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-card/90 px-3 py-1 font-mono text-[11px] tracking-wider text-on-surface-variant">
                <span className="h-2 w-2 rounded-full bg-primary scan-pulse" />
                <span>PRECISION ADDITIVE MANUFACTURING &bull; &plusmn;0.1MM TOLERANCE</span>
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-on-surface sm:text-5xl lg:text-[54px]">
                From CAD to Physical Part in <span className="text-primary">48 Hours.</span>
              </h1>

              <p className="text-base leading-relaxed text-on-surface-variant">
                Industrial FDM, SLA, SLS Nylon, and DMLS Metal 3D printing engineered for hardware
                teams. Inspect your geometry in real time, verify manufacturability, and dispatch
                precision parts on demand.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/quote"
                  className="glow-primary inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-surface transition hover:bg-primary-hover"
                >
                  <UploadCloud className="h-4 w-4" />
                  <span>Upload 3D File</span>
                </Link>
                <Link
                  href="/materials"
                  className="inline-flex items-center gap-2 rounded-md border border-outline bg-surface-card px-5 py-3 text-sm font-semibold text-on-surface transition hover:border-on-surface-variant hover:bg-surface-high"
                >
                  <span>Explore Materials</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Inline CAD Upload Bar */}
              <button
                type="button"
                onClick={() => router.push('/quote')}
                className="w-full rounded-lg border border-dashed border-outline bg-surface-card/85 p-4 text-left transition hover:border-primary/70 hover:bg-surface-high/90"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface-low text-primary">
                      <FileBox className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-on-surface">
                        Drop <span className="font-mono text-primary">.STL</span>,{' '}
                        <span className="font-mono text-primary">.STEP</span>, or{' '}
                        <span className="font-mono text-primary">.OBJ</span> for instant 3D quote
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-on-surface-variant">
                        <ShieldCheck className="h-3.5 w-3.5 text-success" />
                        <span>256-bit Encrypted &bull; Auto Mutual NDA Protected</span>
                      </p>
                    </div>
                  </div>
                  <span className="hidden rounded border border-outline-variant bg-surface-low px-2.5 py-1 font-mono text-[11px] text-on-surface-variant sm:inline-block">
                    LAUNCH
                  </span>
                </div>
              </button>
            </div>

            <div className="lg:col-span-7">
              <HeroPrintScene />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Metrics Strip */}
      <section className="border-b border-outline-variant bg-surface-low">
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 divide-y divide-outline-variant sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[
            { val: '±0.1 mm', label: 'Dimensional Accuracy', color: 'text-on-surface' },
            { val: '48 hrs', label: 'Fastest Turnaround', color: 'text-primary' },
            { val: '36+', label: 'Engineering Materials', color: 'text-on-surface' },
            { val: 'ISO 9001', label: 'QA & Mutual NDA', color: 'text-cyan-accent' },
          ].map((m) => (
            <div key={m.label} className="p-6">
              <p className={`font-mono text-2xl font-bold sm:text-3xl ${m.color}`}>{m.val}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-on-surface-variant">
                {m.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
              Automated Pipeline
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-on-surface">
              Zero-Friction Engineering Workflow
            </h2>
          </div>
          <Link
            href="/capabilities"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-cyan-accent hover:underline"
          >
            <span>COMPARE ALL 5 PROCESSES</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: '01 / INSPECT',
              title: 'Upload CAD & Inspect in 3D',
              desc: 'Drop .STL, .OBJ, or .STEP files directly in your browser. Verify wall thickness, volume, and bounding geometry instantly.',
            },
            {
              step: '02 / CONFIGURE',
              title: 'Select Process, Material & Finish',
              desc: 'Dial in layer resolution, infill density, vapor smoothing, and rush turnaround with transparent real-time pricing.',
            },
            {
              step: '03 / DISPATCH',
              title: 'Automated Slicing & Express Ship',
              desc: 'Track every print stage live in your NEXFORM dashboard—from QA laser scan verification to tracked express courier.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-outline-variant bg-surface-card p-6"
            >
              <span className="font-mono text-xs font-bold text-primary">{item.step}</span>
              <h3 className="mt-3 font-display text-lg font-bold">{item.title}</h3>
              <p className="mt-2 text-sm text-on-surface-variant">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}