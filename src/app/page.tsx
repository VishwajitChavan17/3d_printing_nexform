'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Box,
  CheckCircle2,
  Cog,
  Cpu,
  Flame,
  Gauge,
  Layers,
  ShieldCheck,
  Sparkles,
  Truck,
  UploadCloud,
  Wrench,
} from 'lucide-react';
import { useQuoteFile } from '@/context/QuoteFileContext';

const ACCEPTED_EXTS = ['stl', 'obj', 'step', 'stp', 'iges', 'igs'];

const WHAT_WE_PRINT = [
  {
    icon: Layers,
    title: 'Functional Prototypes',
    desc: 'Rapidly test form, fit, and assembly before committing to expensive tooling or mass production.',
  },
  {
    icon: Box,
    title: 'Enclosures & Housings',
    desc: 'Custom electronics cases, IoT sensor shells, battery boxes, and snap-fit covers with clean port cutouts.',
  },
  {
    icon: Cog,
    title: 'Brackets & Mechanical Mounts',
    desc: 'Rigid mounting plates, motor brackets, bearing blocks, and custom hardware adapters printed in ABS or PLA.',
  },
  {
    icon: Wrench,
    title: 'Jigs, Fixtures & Tooling',
    desc: 'Repeatable workshop alignment guides, soldering fixtures, and assembly aids tailored to your workflow.',
  },
  {
    icon: Cpu,
    title: 'Robotics & Drone Parts',
    desc: 'Lightweight frames, sensor brackets, camera mounts, and custom end-effectors built for agility.',
  },
  {
    icon: ShieldCheck,
    title: 'Custom Replacement Parts',
    desc: 'Hard-to-find clips, knobs, gears, and spare components reproduced accurately from your 3D CAD file.',
  },
];

const K1C_TABS = [
  {
    id: 'motion',
    label: 'CoreXY Motion',
    title: 'High-speed CoreXY kinematics without ringing.',
    desc: 'A rigid die-cast aluminum frame paired with active input shaping delivers up to 600 mm/s print speeds and 20,000 mm/s² acceleration while keeping corners sharp and dimensional.',
    stats: [
      { val: '600 mm/s', label: 'Max Print Speed' },
      { val: '20,000 mm/s²', label: 'Peak Acceleration' },
    ],
  },
  {
    id: 'hotend',
    label: '300°C Hotend',
    title: 'Tri-metal Unicorn nozzle & direct-drive extrusion.',
    desc: 'The all-metal 300°C hotend with a titanium alloy heatbreak prevents heat creep and delivers consistent flow across both smooth PLA prototypes and high-temp ABS.',
    stats: [
      { val: '300°C', label: 'Max Nozzle Temp' },
      { val: '0.4 mm', label: 'Hardened Steel Tip' },
    ],
  },
  {
    id: 'chamber',
    label: 'Enclosed Chamber',
    title: 'Stable thermal environment for warp-free ABS.',
    desc: 'A fully enclosed 220 × 220 × 250 mm build chamber with a heated bed, active carbon air filtration, and hands-free auto-leveling ensures flat, repeatable functional parts.',
    stats: [
      { val: '220 × 220 × 250 mm', label: 'Build Volume' },
      { val: 'Carbon Filter', label: 'Enclosed Air Control' },
    ],
  },
] as const;

export default function HomePage() {
  const router = useRouter();
  const { setPendingFile } = useQuoteFile();
  const [dragging, setDragging] = useState(false);
  const [k1cTab, setK1cTab] = useState<(typeof K1C_TABS)[number]['id']>('motion');

  const activeK1c = K1C_TABS.find((t) => t.id === k1cTab) ?? K1C_TABS[0];

  const handleDropFile = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !ACCEPTED_EXTS.includes(ext)) return;
    setPendingFile(file);
    router.push('/quote');
  };

  return (
    <main className="bg-surface text-on-surface">
      {/* 1. Sticky Framed Full-Screen Video Hero */}
      <section className="sticky top-16 z-0 w-full px-3 pb-4 pt-1 sm:px-5">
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
            if (f) handleDropFile(f);
          }}
          className={`relative flex h-[calc(100vh-80px)] min-h-[520px] w-full items-center justify-center overflow-hidden rounded-2xl border bg-[#111315] ${
            dragging ? 'border-white ring-2 ring-white' : 'border-outline-variant'
          }`}
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          >
            <source src="/videos/printing-bg.webm" type="video/webm" />
          </video>

          <div className="pointer-events-none absolute inset-0 bg-black/45" />

          <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
            <h1 className="font-display text-3xl font-medium leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[54px]">
              Precision 3D printing,
              <br />
              from CAD to real part.
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Upload your 3D design for an instant preview and quote, printed on calibrated
              Creality K1C machines in PLA and ABS.
            </p>

            <div className="mt-8 flex items-center justify-center">
              <button
                type="button"
                onClick={() => router.push('/quote')}
                className="group inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#111315] shadow-[0_8px_24px_rgba(0,0,0,0.25)] ring-1 ring-white/40 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_14px_32px_rgba(255,255,255,0.25)] active:translate-y-0"
              >
                <UploadCloud className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
                <span>Upload 3D Design</span>
                <ArrowRight className="h-4 w-4 text-[#111315]/60 transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#111315]" />
              </button>
            </div>
          </div>

          <a
            href="#about"
            className="absolute bottom-5 right-5 z-10 inline-flex items-center gap-2 text-xs font-medium text-white/85 transition hover:text-white"
          >
            <span>Scroll to explore</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-white/25 bg-white/10 backdrop-blur-xs">
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>
      </section>

      {/* Scrolling Overlay Sheet — slides cleanly over the sticky video */}
      <div className="relative z-10 rounded-t-3xl border-t border-outline-variant bg-surface shadow-[0_-24px_60px_rgba(0,0,0,0.18)]">
        {/* 2. Upgraded About Us Section */}
        <section id="about" className="rounded-t-3xl border-b border-outline-variant bg-surface">
          <div className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
              <div className="space-y-4 lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
                  About NEXFORM
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
                  A focused 3D printing studio built for speed, clarity, and repeatable quality.
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-sm leading-relaxed text-on-surface-variant sm:text-base">
                  No complex process menus or hidden setup charges. Upload your CAD file, inspect
                  it in 3D, pick PLA or ABS, and get your parts printed on calibrated Creality K1C
                  machines and delivered straight to your door.
                </p>
              </div>
            </div>

            {/* 3-Step Visual Process Cards */}
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  icon: Sparkles,
                  title: 'Instant CAD Inspection',
                  desc: 'Upload STL, STEP, IGES, or OBJ files directly in your browser. View dimensions and 3D geometry immediately.',
                  image: '/images/about-cad.jpg',
                  alt: 'Browser CAD viewer inspecting 3D mechanical bracket',
                  badge: 'STL · STEP · IGES · OBJ',
                },
                {
                  step: '02',
                  icon: Gauge,
                  title: 'In-House K1C Production',
                  desc: 'Every part is sliced and printed on our Creality K1C fleet with tuned profiles for PLA and ABS.',
                  image: '/images/about-k1c.jpg',
                  alt: 'Creality K1C CoreXY printer producing a mechanical bracket',
                  badge: 'PLA & ABS calibrated',
                },
                {
                  step: '03',
                  icon: Truck,
                  title: 'Verified & Delivered',
                  desc: 'Parts are checked for surface quality and fit, packed securely, and shipped in 5–6 days or 48h express.',
                  image: '/images/about-delivery.jpg',
                  alt: 'Quality-checked 3D printed part with digital calipers and shipping box',
                  badge: '48h Express available',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex flex-col justify-between rounded-2xl border border-outline-variant bg-surface p-6 shadow-xs transition hover:border-outline"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-outline-variant bg-surface-low font-mono text-xs font-medium text-on-surface-variant">
                          {item.step}
                        </span>
                        <Icon className="h-4 w-4 text-on-surface" />
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold text-on-surface">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                        {item.desc}
                      </p>
                    </div>

                    <div className="relative mt-5 overflow-hidden rounded-xl border border-outline-variant bg-surface-high">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="h-48 w-full object-cover"
                      />
                      <span className="absolute bottom-2.5 left-2.5 rounded-md border border-outline-variant bg-surface-95 px-2.5 py-1 text-[11px] font-medium text-on-surface shadow-xs backdrop-blur-xs">
                        {item.badge}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Interactive Creality K1C Hardware Showcase */}
        <section id="printer" className="border-b border-outline-variant bg-surface-low">
          <div className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
                  Flagship Hardware
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
                  Powered by Creality K1C
                </h2>
              </div>
              <p className="max-w-md text-sm text-on-surface-variant">
                Enclosed CoreXY architecture engineered for high-speed precision and warp-free ABS
                and PLA production.
              </p>
            </div>

            <div className="mt-10 overflow-hidden rounded-3xl border border-[#232834] bg-[#111315] text-white">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="relative lg:col-span-6">
                  <img
                    src="/images/creality-k1c.jpg"
                    alt="Creality K1C enclosed CoreXY 3D printer"
                    className="h-[340px] w-full object-cover sm:h-[440px] lg:h-full"
                  />
                  <div className="absolute bottom-4 left-4 rounded-lg border border-white/15 bg-black/60 px-3 py-1.5 backdrop-blur-sm">
                    <p className="font-mono text-xs text-white/90">
                      CREALITY K1C &bull; 220 × 220 × 250 mm
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6">
                  <div>
                    {/* Interactive Subsystem Tabs */}
                    <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-white/5 p-1">
                      {K1C_TABS.map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setK1cTab(tab.id)}
                          className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                            k1cTab === tab.id
                              ? 'bg-white text-[#111315]'
                              : 'text-white/70 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <h3 className="mt-6 font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
                      {activeK1c.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/75">
                      {activeK1c.desc}
                    </p>
                  </div>

                  <div className="mt-8 space-y-4">
                    <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                      {activeK1c.stats.map((s) => (
                        <div
                          key={s.label}
                          className="rounded-xl border border-white/10 bg-white/5 p-4"
                        >
                          <p className="font-mono text-base font-semibold text-white sm:text-lg">
                            {s.val}
                          </p>
                          <p className="mt-1 text-xs text-white/60">{s.label}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-white/70">
                      <span>Auto-leveling &bull; Carbon air filtration &bull; Camera QC</span>
                      <Link
                        href="/quote"
                        className="inline-flex items-center gap-1 font-semibold text-white hover:underline"
                      >
                        <span>Print on K1C</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Everything We Print */}
        <section id="what-we-print" className="border-b border-outline-variant bg-surface">
          <div className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
                What We Print
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
                Everything from rapid prototypes to functional end-use parts
              </h2>
              <p className="mt-2 text-sm text-on-surface-variant sm:text-base">
                Whether you need a single test housing or a batch of durable mounting brackets, our
                Creality K1C workflow handles it cleanly.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {WHAT_WE_PRINT.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-outline-variant bg-surface-low p-6 transition hover:border-on-surface"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-outline-variant bg-surface text-on-surface">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-on-surface">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Architectural Materials Section: PLA & ABS */}
        <section id="materials" className="border-b border-outline-variant bg-surface-low">
          <div className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
                Materials
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
                PLA &amp; ABS, tuned for the K1C.
              </h2>
            </div>

            <div className="mt-20 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8">
              {/* PLA Card (Warm Cream Studio with 3D Cutout Spool) */}
              <div className="flex flex-col justify-between rounded-3xl border border-outline-variant bg-surface-card transition hover:border-outline">
                <div className="-mt-16 flex h-52 items-end justify-center px-6 sm:-mt-20 sm:h-60">
                  <img
                    src="/images/material-pla.png"
                    alt="Natural cream PLA filament spool and 3D printed electronics enclosure"
                    className="h-48 w-[340px] object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.16)] sm:h-56 sm:w-[380px]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 pt-6 sm:p-8 sm:pt-7">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="h-4 w-4 rounded-full border border-outline bg-[#EAE6DC]" />
                        <h3 className="font-display text-2xl font-semibold text-on-surface">PLA</h3>
                      </div>
                      <span className="rounded-full border border-outline-variant bg-surface px-3 py-1 text-xs font-medium text-on-surface-variant">
                        Everyday &amp; Prototypes
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
                      Clean, smooth surface finish with sharp edge detail and minimal warping. Best
                      choice for visual prototypes, electronics enclosures, and indoor fixtures.
                    </p>

                    <dl className="mt-6 divide-y divide-outline-variant border-y border-outline-variant text-xs">
                      <div className="flex items-center justify-between py-2.5">
                        <dt className="text-on-surface-variant">Surface Detail</dt>
                        <dd className="font-semibold text-on-surface">High &amp; Smooth</dd>
                      </div>
                      <div className="flex items-center justify-between py-2.5">
                        <dt className="text-on-surface-variant">Impact Toughness</dt>
                        <dd className="font-semibold text-on-surface">Moderate</dd>
                      </div>
                      <div className="flex items-center justify-between py-2.5">
                        <dt className="text-on-surface-variant">Heat Resistance</dt>
                        <dd className="font-mono font-semibold text-on-surface">Up to ~55°C</dd>
                      </div>
                    </dl>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {['Enclosures', 'Display Models', 'Fit-Check Prototypes'].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-outline-variant bg-surface px-2.5 py-1 text-xs text-on-surface-variant"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    href="/quote"
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-outline bg-surface py-3 text-sm font-semibold text-on-surface transition hover:border-on-surface"
                  >
                    <span>Print with PLA</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* ABS Card (Matte Obsidian Studio with 3D Cutout Spool) */}
              <div className="mt-12 flex flex-col justify-between rounded-3xl border border-[#232834] bg-[#111315] text-white md:mt-0">
                <div className="-mt-16 flex h-52 items-end justify-center px-6 sm:-mt-20 sm:h-60">
                  <img
                    src="/images/material-abs-cutout.png"
                    alt="Matte black ABS filament spool and 3D printed mechanical bearing bracket"
                    className="h-48 w-[340px] object-contain drop-shadow-[0_20px_32px_rgba(0,0,0,0.55)] sm:h-56 sm:w-[380px]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 pt-6 sm:p-8 sm:pt-7">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="h-4 w-4 rounded-full border border-white/25 bg-[#2B303A]" />
                        <h3 className="font-display text-2xl font-semibold text-white">ABS</h3>
                      </div>
                      <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/75">
                        Strong &amp; Heat-Resistant
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-white/75">
                      Tough, impact-resistant engineering plastic printed inside the K1C enclosed
                      chamber. Ideal for brackets, automotive mounts, and functional hardware.
                    </p>

                    <dl className="mt-6 divide-y divide-white/10 border-y border-white/10 text-xs">
                      <div className="flex items-center justify-between py-2.5">
                        <dt className="text-white/60">Surface Detail</dt>
                        <dd className="font-semibold text-white">Clean Matte</dd>
                      </div>
                      <div className="flex items-center justify-between py-2.5">
                        <dt className="text-white/60">Impact Toughness</dt>
                        <dd className="font-semibold text-white">High Strength</dd>
                      </div>
                      <div className="flex items-center justify-between py-2.5">
                        <dt className="text-white/60">Heat Resistance</dt>
                        <dd className="font-mono font-semibold text-white">Up to ~95°C</dd>
                      </div>
                    </dl>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {['Motor Brackets', 'Automotive Mounts', 'Workshop Jigs'].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white/75"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    href="/quote"
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white py-3 text-sm font-semibold text-[#111315] transition hover:bg-white/90"
                  >
                    <span>Print with ABS</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Dark Theme Professional Footer */}
        <footer className="bg-[#0B0D10] text-white">
          <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 md:grid-cols-12">
              <div className="space-y-4 md:col-span-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded bg-white font-mono text-xs font-bold text-[#0B0D10]">
                    N
                  </div>
                  <span className="font-display text-lg font-semibold tracking-tight">NEXFORM</span>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-white/65">
                  On-demand precision 3D printing powered by Creality K1C CoreXY printers. Instant
                  CAD preview, transparent pricing, and fast delivery in PLA and ABS.
                </p>
                <Link
                  href="/quote"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#0B0D10] transition hover:bg-white/90"
                >
                  <span>Upload 3D Design</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                    Navigation
                  </p>
                  <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                    <li>
                      <Link href="/" className="hover:text-white">
                        Home
                      </Link>
                    </li>
                    <li>
                      <a href="#about" className="hover:text-white">
                        About Us
                      </a>
                    </li>
                    <li>
                      <a href="#printer" className="hover:text-white">
                        Creality K1C
                      </a>
                    </li>
                    <li>
                      <a href="#what-we-print" className="hover:text-white">
                        What We Print
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                    Materials
                  </p>
                  <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                    <li>
                      <a href="#materials" className="hover:text-white">
                        PLA Filament
                      </a>
                    </li>
                    <li>
                      <a href="#materials" className="hover:text-white">
                        ABS Filament
                      </a>
                    </li>
                    <li>
                      <Link href="/quote" className="hover:text-white">
                        Instant Quote
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                    Production
                  </p>
                  <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                    <li>220 × 220 × 250 mm</li>
                    <li>Standard: 5–6 days</li>
                    <li>Express: 48 hours</li>
                    <li>STL · STEP · IGES · OBJ</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start justify-between gap-4 pt-8 text-xs text-white/50 sm:flex-row sm:items-center">
              <p>&copy; 2026 NEXFORM. All rights reserved.</p>
              <p>Creality K1C On-Demand 3D Printing</p>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
