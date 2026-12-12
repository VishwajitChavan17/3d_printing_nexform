'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const COL = 'text-sm text-on-surface-variant transition-colors hover:text-on-surface';

export default function Footer() {
  const pathname = usePathname();
  // The quote tool and the dashboard are full-height workspaces.
  if (pathname.startsWith('/quote') || pathname.startsWith('/dashboard')) return null;

  return (
    <footer data-theme="dark" className="border-t border-outline-variant bg-surface text-on-surface">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-4xl leading-none">Nexform</p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-on-surface-variant">
              Precision 3D printing, priced instantly from your file and delivered to your door.
            </p>
          </div>

          <nav aria-label="Explore" className="md:col-span-2 md:col-start-7">
            <p className="text-sm font-medium">Explore</p>
            <ul className="mt-5 space-y-3">
              <li><Link href="/materials" className={COL}>Materials</Link></li>
              <li><Link href="/capabilities" className={COL}>Capabilities</Link></li>
              <li><Link href="/showcase" className={COL}>Showcase</Link></li>
            </ul>
          </nav>

          <nav aria-label="Your parts" className="md:col-span-2">
            <p className="text-sm font-medium">Your parts</p>
            <ul className="mt-5 space-y-3">
              <li><Link href="/quote" className={COL}>Get a quote</Link></li>
              <li><Link href="/dashboard" className={COL}>Orders</Link></li>
            </ul>
          </nav>

          <div className="md:col-span-2">
            <p className="text-sm font-medium">Files</p>
            <ul className="mt-5 space-y-3 text-sm text-on-surface-variant">
              <li>STL, STEP, IGES, OBJ</li>
              <li>Encrypted and private</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-2 border-t border-outline-variant pt-6 text-xs text-on-surface-variant sm:flex-row">
          <span>&copy; {new Date().getFullYear()} Nexform. All rights reserved.</span>
          <Link href="/quote" className="hover:text-on-surface">Upload a design</Link>
        </div>
      </div>
    </footer>
  );
}
