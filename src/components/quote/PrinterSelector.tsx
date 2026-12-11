'use client';

import { AlertTriangle, CheckCircle2, Lock, Printer } from 'lucide-react';
import { PRINTERS, type PrinterSpec } from '@/lib/printers';

interface PrinterSelectorProps {
  selectedPrinterId: string;
  onSelect: (printer: PrinterSpec) => void;
  partDims: { x: number; y: number; z: number };
}

export default function PrinterSelector({
  selectedPrinterId,
  onSelect,
  partDims,
}: PrinterSelectorProps) {
  const selectedPrinter = PRINTERS.find((printer) => printer.id === selectedPrinterId) ?? PRINTERS[0];
  const fitsBuildPlate =
    partDims.x <= selectedPrinter.buildVolume.x &&
    partDims.y <= selectedPrinter.buildVolume.y &&
    partDims.z <= selectedPrinter.buildVolume.z;

  return (
    <section aria-label="Available printers">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          Available Printers
        </p>
        <span className="font-mono text-[10px] text-success">
          {PRINTERS.filter((printer) => printer.status === 'available').length} Machine Online
        </span>
      </div>

      <div className="mt-2.5 space-y-2">
        {PRINTERS.map((printer) => {
          const isAvailable = printer.status === 'available';
          const isSelected = printer.id === selectedPrinterId;

          return (
            <button
              key={printer.id}
              type="button"
              disabled={!isAvailable}
              aria-pressed={isAvailable ? isSelected : undefined}
              onClick={() => {
                if (isAvailable) onSelect(printer);
              }}
              className={`w-full rounded-lg border p-3 text-left transition ${
                !isAvailable
                  ? 'cursor-not-allowed border-outline-variant/60 bg-surface-low/60 opacity-60'
                  : isSelected
                    ? 'border-primary bg-primary/10'
                    : 'border-outline-variant bg-surface-card hover:border-outline'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Printer className={`h-4 w-4 ${isSelected ? 'text-primary' : 'text-on-surface-variant'}`} />
                  <span className="font-display text-sm font-bold text-on-surface">{printer.name}</span>
                </div>

                {isAvailable ? (
                  <span className="inline-flex items-center gap-1 rounded border border-success/30 bg-success/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-success">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    ONLINE
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded border border-outline-variant bg-surface-card px-2 py-0.5 font-mono text-[10px] text-on-surface-variant">
                    <Lock className="h-3 w-3" />
                    COMING SOON
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-on-surface-variant">
                <span>
                  Build: {printer.buildVolume.x}&times;{printer.buildVolume.y}&times;{printer.buildVolume.z} mm
                </span>
                <span aria-hidden="true">&bull;</span>
                <span>{printer.maxSpeed}</span>
                {printer.multiColor && (
                  <>
                    <span aria-hidden="true">&bull;</span>
                    <span className="text-cyan-accent">4-Color AMS</span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div
        role="status"
        className={`mt-2.5 flex items-center gap-2 rounded-md border px-3 py-2 font-mono text-[11px] ${
          fitsBuildPlate
            ? 'border-success/30 bg-success/10 text-success'
            : 'border-danger/40 bg-danger/10 text-danger'
        }`}
      >
        {fitsBuildPlate ? (
          <>
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>
              Fits build plate ({selectedPrinter.buildVolume.x}&times;{selectedPrinter.buildVolume.y}&times;
              {selectedPrinter.buildVolume.z} mm)
            </span>
          </>
        ) : (
          <>
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>
              Part exceeds {selectedPrinter.name} build volume ({selectedPrinter.buildVolume.x}&times;
              {selectedPrinter.buildVolume.y}&times;{selectedPrinter.buildVolume.z} mm); scale down or split the part.
            </span>
          </>
        )}
      </div>
    </section>
  );
}
