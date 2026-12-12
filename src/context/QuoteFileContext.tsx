'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

interface QuoteFileContextValue {
  pendingFile: File | null;
  setPendingFile: (file: File | null) => void;
}

const QuoteFileContext = createContext<QuoteFileContextValue | null>(null);

export function QuoteFileProvider({ children }: { children: ReactNode }) {
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  return (
    <QuoteFileContext.Provider value={{ pendingFile, setPendingFile }}>
      {children}
    </QuoteFileContext.Provider>
  );
}

export function useQuoteFile() {
  const ctx = useContext(QuoteFileContext);
  if (!ctx) {
    throw new Error('useQuoteFile must be used within QuoteFileProvider');
  }
  return ctx;
}
