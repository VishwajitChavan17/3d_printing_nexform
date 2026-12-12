'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuoteFile } from '@/context/QuoteFileContext';

const ACCEPTED_EXTS = ['stl', 'obj', 'step', 'stp', 'iges', 'igs'];

export default function UploadDrop({ variant }: { variant: 'compact' | 'large' }) {
  const router = useRouter();
  const { setPendingFile } = useQuoteFile();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !ACCEPTED_EXTS.includes(ext)) {
      setError('Please choose an STL, STEP, IGES, or OBJ file.');
      return;
    }
    setError(null);
    setPendingFile(file);
    router.push('/quote');
  };

  const open = () => inputRef.current?.click();

  const shared = {
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': 'Upload a 3D file',
    onClick: open,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer.files?.[0];
      if (f) handleFile(f);
    },
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept=".stl,.obj,.step,.stp,.iges,.igs"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = '';
        }}
      />

      {variant === 'compact' ? (
        <div
          {...shared}
          className={`pointer-events-auto flex w-full max-w-lg cursor-pointer items-center justify-between gap-4 border px-4 py-3.5 backdrop-blur-sm transition ${
            dragging
              ? 'border-primary bg-primary/10'
              : 'border-outline bg-surface/40 hover:border-primary'
          }`}
        >
          <span>
            <span className="block text-sm font-medium">Drop a 3D file here</span>
            <span className="mt-0.5 block text-xs text-on-surface-variant">
              STL, STEP, IGES or OBJ
            </span>
          </span>
          <span className="shrink-0 bg-primary px-5 py-2.5 text-sm font-medium text-surface">
            Choose file
          </span>
        </div>
      ) : (
        <div
          {...shared}
          className={`cursor-pointer border px-6 py-16 text-center transition sm:py-24 ${
            dragging
              ? 'border-primary bg-primary/5'
              : 'border-outline bg-surface-low hover:border-on-surface'
          }`}
        >
          <p
            className="font-display text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.05] tracking-[-0.02em]"
            style={{ fontWeight: 300 }}
          >
            Send us your file.
          </p>
          <p className="mx-auto mt-4 max-w-md text-base text-on-surface-variant">
            Drop it here to see it in 3D and get an instant price. Your design stays private.
          </p>
          <span className="mt-8 inline-block bg-on-surface px-7 py-3 text-sm font-medium text-surface">
            Choose file
          </span>
          <p className="mt-5 text-xs text-on-surface-variant">STL, STEP, IGES or OBJ</p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
