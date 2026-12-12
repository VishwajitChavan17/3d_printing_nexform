'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type * as THREE from 'three';
import { Check, ChevronDown, PackageCheck, X } from 'lucide-react';
import {
  computeGeometryMetrics,
  parseOBJ,
  parseSTEP,
  parseSTL,
  type GeometryMetrics,
} from '@/lib/cadParser';
import {
  calculateQuote,
  SIMPLE_MATERIALS,
  type LeadId,
  type MaterialId,
  type PublicQuote,
  type QualityId,
} from '@/lib/pricingEngine';
import { PRINTERS } from '@/lib/printers';
import { useQuoteFile } from '@/context/QuoteFileContext';

const CadViewer = dynamic(() => import('@/components/three/CadViewer'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] items-center justify-center bg-[#F4F5F7] text-xs font-medium text-on-surface-variant lg:h-[calc(100vh-64px)]">
      Loading 3D preview...
    </div>
  ),
});

const SAMPLE_BRACKET = {
  fileName: 'mounting_bracket.step',
  metrics: {
    dims: { x: 80.0, y: 50.0, z: 12.0 },
    volumeCm3: 38.4,
    areaCm2: 148.0,
    supportVolumeCm3: 1.8,
    triangleCount: 6400,
    isWatertight: true,
  } satisfies GeometryMetrics,
};

export default function QuotePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { pendingFile, setPendingFile } = useQuoteFile();

  const [hasLoadedModel, setHasLoadedModel] = useState(false);
  const [fileName, setFileName] = useState(SAMPLE_BRACKET.fileName);
  const [metrics, setMetrics] = useState<GeometryMetrics>(SAMPLE_BRACKET.metrics);
  const [customGeom, setCustomGeom] = useState<THREE.BufferGeometry | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  const [printerId, setPrinterId] = useState(PRINTERS[0].id);
  const [printerMenuOpen, setPrinterMenuOpen] = useState(false);
  const printerMenuRef = useRef<HTMLDivElement>(null);
  const [matId, setMatId] = useState<MaterialId>('pla');
  const [quality, setQuality] = useState<QualityId>('standard');
  const [qty, setQty] = useState(1);
  const [lead, setLead] = useState<LeadId>('standard');

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [verifiedQuote, setVerifiedQuote] = useState<PublicQuote | null>(null);
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');

  const selectedPrinter = PRINTERS.find((p) => p.id === printerId) ?? PRINTERS[0];
  const selectedMat = SIMPLE_MATERIALS[matId];

  const fitsBuildVolume =
    metrics.dims.x <= selectedPrinter.buildVolume.x &&
    metrics.dims.y <= selectedPrinter.buildVolume.y &&
    metrics.dims.z <= selectedPrinter.buildVolume.z;

  const handleFileUpload = useCallback((file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['stl', 'obj', 'step', 'stp', 'iges', 'igs'].includes(ext)) {
      setParseError('Please upload an STL, STEP, IGES, or OBJ file.');
      return;
    }

    setParseError(null);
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
        if (!geom.attributes.position || geom.attributes.position.count < 9) {
          setParseError('This 3D file looks empty or invalid.');
          return;
        }
        const m = computeGeometryMetrics(geom);
        geom.center();
        setCustomGeom(geom);
        setFileName(file.name);
        setMetrics(m);
        setHasLoadedModel(true);
      } catch (err) {
        console.error('CAD parse error:', err);
        setParseError('Could not read this 3D file. Please try another file.');
      }
    };

    if (ext === 'obj') reader.readAsText(file);
    else reader.readAsArrayBuffer(file);
  }, []);

  useEffect(() => {
    if (pendingFile) {
      handleFileUpload(pendingFile);
      setPendingFile(null);
    }
  }, [pendingFile, setPendingFile, handleFileUpload]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (printerMenuRef.current && !printerMenuRef.current.contains(e.target as Node)) {
        setPrinterMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLoadSample = () => {
    setCustomGeom(null);
    setFileName(SAMPLE_BRACKET.fileName);
    setMetrics(SAMPLE_BRACKET.metrics);
    setHasLoadedModel(true);
    setParseError(null);
  };

  const quote = useMemo<PublicQuote>(() => {
    if (!hasLoadedModel) {
      return {
        currency: 'INR',
        unitPrice: 0,
        totalPrice: 0,
        bulkDiscountPct: 0,
        leadTimeLabel: lead === 'express' ? '48 hours' : '5–6 business days',
      };
    }

    return calculateQuote({
      metrics,
      materialId: matId,
      quality,
      qty,
      lead,
    });
  }, [hasLoadedModel, metrics, matId, quality, qty, lead]);

  const handleOpenCheckout = async () => {
    setOrderPlacedId(null);
    setCheckoutOpen(true);
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metrics,
          materialId: matId,
          quality,
          qty,
          lead,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { quote: PublicQuote };
        setVerifiedQuote(data.quote);
      } else {
        setVerifiedQuote(quote);
      }
    } catch {
      setVerifiedQuote(quote);
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const code = `NX-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderPlacedId(code);
  };

  const displayQuote = verifiedQuote ?? quote;

  return (
    <main className="border-t border-outline-variant bg-surface">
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

      {parseError && (
        <div className="border-b border-danger/30 bg-danger/5 px-4 py-2 text-center text-xs font-medium text-danger">
          {parseError}
        </div>
      )}

      {hasLoadedModel && !fitsBuildVolume && (
        <div className="border-b border-danger/30 bg-danger/5 px-4 py-2 text-center text-xs font-medium text-danger">
          Part exceeds {selectedPrinter.name} build volume ({selectedPrinter.buildVolume.x} &times;{' '}
          {selectedPrinter.buildVolume.y} &times; {selectedPrinter.buildVolume.z} mm)
        </div>
      )}

      {/* Full-Bleed Split Workspace */}
      <div className="grid w-full grid-cols-1 lg:grid-cols-12">
        {/* Left: 3D Preview Studio */}
        <div className="border-b border-outline-variant lg:col-span-7 lg:border-b-0 lg:border-r">
          <CadViewer
            fileName={fileName}
            customGeometry={customGeom}
            hasLoadedModel={hasLoadedModel}
            metrics={metrics}
            matVisual={selectedMat.visual}
            fitsBuildVolume={fitsBuildVolume}
            printerLabel={`${selectedPrinter.name} • Max ${selectedPrinter.buildVolume.x} × ${selectedPrinter.buildVolume.y} × ${selectedPrinter.buildVolume.z} mm`}
            onRequestUpload={() => fileInputRef.current?.click()}
            onDropFile={handleFileUpload}
            onLoadSample={handleLoadSample}
          />
        </div>

        {/* Right: Clean Monochrome Configurator */}
        <div className="flex flex-col justify-between bg-surface lg:h-[calc(100vh-64px)] lg:overflow-y-auto lg:col-span-5">
          <div className="space-y-4 p-5 sm:p-6">
            {/* Custom Monochrome Printer Dropdown */}
            <div ref={printerMenuRef} className="relative">
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                Printer
              </label>
              <button
                type="button"
                onClick={() => setPrinterMenuOpen((prev) => !prev)}
                aria-expanded={printerMenuOpen}
                className="mt-2 flex w-full cursor-pointer items-center justify-between rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-left transition hover:border-on-surface focus:border-on-surface focus:outline-none"
              >
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-success" />
                  <span className="text-sm font-semibold text-on-surface">
                    {selectedPrinter.name}
                  </span>
                  <span className="font-mono text-xs text-on-surface-variant">
                    {selectedPrinter.buildVolume.x} × {selectedPrinter.buildVolume.y} ×{' '}
                    {selectedPrinter.buildVolume.z} mm
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-on-surface-variant transition-transform duration-200 ${
                    printerMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {printerMenuOpen && (
                <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-xl border border-outline-variant bg-surface p-1.5 shadow-lg">
                  {PRINTERS.map((p) => {
                    const isAvailable = p.status === 'available';
                    const isSelected = p.id === selectedPrinter.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => {
                          setPrinterId(p.id);
                          setPrinterMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition ${
                          isAvailable
                            ? isSelected
                              ? 'cursor-pointer bg-surface-low text-on-surface'
                              : 'cursor-pointer text-on-surface hover:bg-surface-low'
                            : 'cursor-not-allowed text-on-surface-variant/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isAvailable ? 'bg-success' : 'bg-outline'
                              }`}
                            />
                            <span className="text-sm font-medium">{p.name}</span>
                          </div>
                          <p className="mt-0.5 pl-4 font-mono text-[11px] text-on-surface-variant">
                            {p.buildVolume.x} × {p.buildVolume.y} × {p.buildVolume.z} mm
                          </p>
                        </div>

                        {isAvailable ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-on-surface">
                            <span className="rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success">
                              Ready
                            </span>
                            {isSelected && <Check className="h-3.5 w-3.5" />}
                          </span>
                        ) : (
                          <span className="rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 text-[11px] font-medium text-on-surface-variant">
                            Coming Soon
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            {/* 1. Material (PLA & ABS only) */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                1. Material
              </label>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5">
                {(['pla', 'abs'] as const).map((id) => {
                  const m = SIMPLE_MATERIALS[id];
                  const active = matId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setMatId(id)}
                      className={`flex cursor-pointer items-start justify-between rounded-xl border p-3.5 text-left transition ${
                        active
                          ? 'border-on-surface bg-surface-low ring-1 ring-on-surface'
                          : 'border-outline-variant bg-surface hover:border-outline'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-outline"
                          style={{ backgroundColor: m.visual.color }}
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-on-surface">{m.name}</p>
                            <span className="text-xs text-on-surface-variant">
                              &bull; {m.tagline}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
                            {m.description}
                          </p>
                        </div>
                      </div>
                      {active && <Check className="mt-0.5 h-4 w-4 shrink-0 text-on-surface" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Print Quality */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                2. Print Quality
              </label>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: 'standard', title: 'Standard', sub: 'Great everyday quality' },
                    { id: 'high', title: 'High Detail', sub: 'Smoother & stronger' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setQuality(item.id)}
                    className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left transition ${
                      quality === item.id
                        ? 'border-on-surface bg-on-surface text-surface'
                        : 'border-outline-variant bg-surface text-on-surface hover:border-outline'
                    }`}
                  >
                    <p className="text-xs font-semibold">{item.title}</p>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        quality === item.id ? 'text-surface/75' : 'text-on-surface-variant'
                      }`}
                    >
                      {item.sub}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Quantity & Delivery */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  3. Quantity
                </label>
                <div className="mt-2.5 flex items-center justify-between rounded-xl border border-outline-variant bg-surface px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="h-8 w-8 cursor-pointer rounded-lg text-sm font-medium text-on-surface hover:bg-surface-low"
                  >
                    -
                  </button>
                  <span className="font-mono text-sm font-semibold tabular-nums text-on-surface">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="h-8 w-8 cursor-pointer rounded-lg text-sm font-medium text-on-surface hover:bg-surface-low"
                  >
                    +
                  </button>
                </div>
                {quote.bulkDiscountPct > 0 && (
                  <p className="mt-1.5 text-xs font-medium text-success">
                    {quote.bulkDiscountPct}% bulk discount applied
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  4. Delivery
                </label>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'standard', title: 'Standard', sub: '5–6 days' },
                      { id: 'express', title: 'Express', sub: '48 hours' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLead(item.id)}
                      className={`cursor-pointer rounded-xl border px-3 py-2 text-left transition ${
                        lead === item.id
                          ? 'border-on-surface bg-on-surface text-surface'
                          : 'border-outline-variant bg-surface text-on-surface hover:border-outline'
                      }`}
                    >
                      <p className="text-xs font-semibold">{item.title}</p>
                      <p
                        className={`text-[11px] ${
                          lead === item.id ? 'text-surface/75' : 'text-on-surface-variant'
                        }`}
                      >
                        {item.sub}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Clean Customer-Only Price Summary */}
          <div className="border-t border-outline-variant bg-surface-low p-5 sm:p-6">
            <p className="text-xs text-on-surface-variant">
              Delivery in {quote.leadTimeLabel} &bull; Shipping included
            </p>

            <div className="mt-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs text-on-surface-variant">
                  ₹{quote.unitPrice.toFixed(2)} each &bull; {qty} {qty === 1 ? 'part' : 'parts'}
                </p>
                <p className="font-mono text-3xl font-semibold tabular-nums text-on-surface">
                  ₹{quote.totalPrice.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                disabled={!hasLoadedModel}
                onClick={handleOpenCheckout}
                className="cursor-pointer rounded-xl bg-on-surface px-6 py-3 text-sm font-semibold text-surface transition hover:bg-on-surface/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Order Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Order Review Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-outline-variant pb-4">
              <h2 className="font-display text-lg font-semibold text-on-surface">
                {orderPlacedId ? 'Order Confirmed' : 'Complete Your Order'}
              </h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="rounded-md p-1 text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {orderPlacedId ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
                  <PackageCheck className="h-6 w-6" />
                </div>
                <p className="mt-4 font-mono text-sm font-semibold text-on-surface">
                  {orderPlacedId}
                </p>
                <p className="mt-1 text-sm text-on-surface-variant">
                  Your {fileName} order ({qty}× {selectedMat.name}) is confirmed. Delivery in{' '}
                  {displayQuote.leadTimeLabel}.
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="mt-6 w-full rounded-xl bg-on-surface py-2.5 text-sm font-semibold text-surface"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="mt-4 space-y-4">
                <div className="rounded-xl border border-outline-variant bg-surface-low p-3.5 text-xs">
                  <div className="flex justify-between font-medium text-on-surface">
                    <span>{fileName}</span>
                    <span className="font-mono">₹{displayQuote.totalPrice.toFixed(2)}</span>
                  </div>
                  <p className="mt-1 text-on-surface-variant">
                    {selectedMat.name} &bull;{' '}
                    {quality === 'high' ? 'High Detail' : 'Standard'} &bull; Qty {qty} &bull;{' '}
                    {displayQuote.leadTimeLabel}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-surface">Email</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface focus:border-on-surface focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-surface">
                    Delivery Address
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Street, City, Postal Code"
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface focus:border-on-surface focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl bg-on-surface py-3 text-sm font-semibold text-surface transition hover:bg-on-surface/90"
                >
                  Place Order &bull; ₹{displayQuote.totalPrice.toFixed(2)}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
