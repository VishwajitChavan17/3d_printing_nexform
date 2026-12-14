'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

const THEME_CHANGE_EVENT = 'nexform-theme-change';

function subscribeToTheme(onStoreChange: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);

  try {
    const savedTheme = localStorage.getItem('nexform-theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      document.documentElement.dataset.theme = savedTheme;
    }
  } catch (error) {
    console.error('Unable to read saved theme preference.', error);
  }

  return () => window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
}

function getThemeSnapshot() {
  return document.documentElement.dataset.theme === 'dark';
}

function getServerThemeSnapshot() {
  return false;
}

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/#about', label: 'About Us' },
  { href: '/#printer', label: 'Creality K1C' },
  { href: '/#what-we-print', label: 'What We Print' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isDark = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const toggleTheme = () => {
    const theme = isDark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));

    try {
      localStorage.setItem('nexform-theme', theme);
    } catch (error) {
      console.error('Unable to save theme preference.', error);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-surface-95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full items-center justify-between px-3 sm:px-6">
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-on-surface text-surface">
              <span className="font-mono text-[11px] font-bold">N</span>
            </div>
            <span className="font-display text-base font-semibold tracking-tight text-on-surface">
              NEXFORM
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main Navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="whitespace-nowrap text-sm font-medium text-on-surface-variant transition hover:text-on-surface"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            role="switch"
            aria-label="Dark mode"
            aria-checked={isDark}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggleTheme}
            className="relative inline-flex h-8 w-10 shrink-0 items-center rounded-full border border-outline-variant bg-surface-high p-1 transition-colors hover:border-outline sm:h-9 sm:w-[62px]"
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full bg-surface text-on-surface shadow-sm transition-transform sm:h-7 sm:w-7 ${
                isDark ? 'translate-x-2 sm:translate-x-6' : 'translate-x-0'
              }`}
            >
              {isDark ? <Moon aria-hidden="true" className="h-4 w-4" /> : <Sun aria-hidden="true" className="h-4 w-4" />}
            </span>
          </button>
          <Link
            href="/quote"
            className="inline-flex items-center rounded-lg bg-on-surface px-3 py-2 text-xs font-semibold text-surface transition hover:opacity-90 sm:px-4 sm:text-sm"
          >
            Get Started
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-md border border-outline-variant p-2 text-on-surface-variant hover:text-on-surface md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-outline-variant bg-surface-low px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-on-surface-variant hover:bg-surface hover:text-on-surface"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
