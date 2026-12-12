'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Bookmark, Boxes, LayoutDashboard, Plus, ShieldCheck } from 'lucide-react';

interface OrderItem {
  id: string;
  part: string;
  file: string;
  qty: number;
  process: string;
  material: string;
  stage: number; // 0..4
  pct: number;
  status: 'Printing' | 'Post-Processing' | 'Shipped';
  eta: string;
  total: number;
}

const ORDERS: OrderItem[] = [
  { id: 'NX-4092', part: 'Robotic Wrist Housing', file: 'robotics_gripper.stl', qty: 6, process: 'SLS', material: 'PA12 Carbon', stage: 2, pct: 74, status: 'Printing', eta: 'Dec 13', total: 412.8 },
  { id: 'NX-4087', part: 'Turbine Impeller v4', file: 'impeller_v4.step', qty: 2, process: 'METAL', material: 'Ti6Al4V', stage: 3, pct: 100, status: 'Post-Processing', eta: 'Dec 14', total: 684.0 },
  { id: 'NX-4079', part: 'Microfluidic Manifold', file: 'heat_exchanger_lattice.3mf', qty: 10, process: 'SLA', material: 'Accura ClearVue', stage: 4, pct: 100, status: 'Shipped', eta: 'Delivered', total: 328.5 },
];

const SAVED_QUOTES = [
  { id: 'QT-881', file: 'impeller_v4.step', process: 'METAL', mat: 'Titanium Ti6Al4V', qty: 4, total: 1240.0, date: 'Dec 10' },
  { id: 'QT-876', file: 'robotics_gripper.stl', process: 'SLS', mat: 'PA12 Carbon Fiber', qty: 12, total: 648.2, date: 'Dec 08' },
];

const STAGES = ['File Verified', 'Slicing', 'Printing', 'Post-Processing', 'Shipped'];

export default function DashboardPage() {
  const [tab, setTab] = useState<'overview' | 'library' | 'saved'>('overview');
  const [selectedId, setSelectedId] = useState('NX-4092');

  const activeOrder = ORDERS.find((o) => o.id === selectedId) ?? ORDERS[0];

  return (
    <div data-theme="dark" className="min-h-screen bg-surface pt-16 text-on-surface">
    <main className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-12">
      {/* Sidebar */}
      <aside className="border-b border-outline-variant bg-surface-low p-5 lg:col-span-3 lg:min-h-[calc(100vh-64px)] lg:border-b-0 lg:border-r">
        <Link
          href="/quote"
          className="glow-primary flex w-full items-center justify-center gap-2 rounded-sm bg-primary py-3 text-sm font-semibold text-surface transition hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          <span>New Instant Quote</span>
        </Link>

        <div className="mt-6 flex flex-row gap-1 overflow-x-auto lg:flex-col">
          {(
            [
              ['overview', 'Overview', LayoutDashboard],
              ['library', 'Part Library', Boxes],
              ['saved', 'Saved Quotes', Bookmark],
            ] as const
          ).map(([id, label, Icon]) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'border border-outline-variant bg-surface-card text-on-surface'
                    : 'text-on-surface-variant hover:bg-surface-card hover:text-on-surface'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-primary' : ''}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 hidden rounded-lg border border-outline-variant bg-surface-card p-4 lg:block">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-success" />
            <span className="font-mono text-[11px] font-semibold text-on-surface">MUTUAL NDA ACTIVE</span>
          </div>
          <p className="mt-1.5 text-xs text-on-surface-variant">
            All CAD files are AES-256 encrypted at rest and purged 90 days post-delivery.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="space-y-6 p-5 sm:p-8 lg:col-span-9">
        {/* KPI Row */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-outline-variant bg-surface-card p-4">
            <p className="font-mono text-[11px] text-on-surface-variant">ACTIVE JOBS</p>
            <p className="mt-1 font-mono text-2xl font-bold text-primary">2</p>
          </div>
          <div className="rounded-2xl border border-outline-variant bg-surface-card p-4">
            <p className="font-mono text-[11px] text-on-surface-variant">PARTS IN PROD</p>
            <p className="mt-1 font-mono text-2xl font-bold text-on-surface">8</p>
          </div>
          <div className="rounded-2xl border border-outline-variant bg-surface-card p-4">
            <p className="font-mono text-[11px] text-on-surface-variant">AVG LEAD TIME</p>
            <p className="mt-1 font-mono text-2xl font-bold text-cyan-accent">2.4 Days</p>
          </div>
          <div className="rounded-2xl border border-outline-variant bg-surface-card p-4">
            <p className="font-mono text-[11px] text-on-surface-variant">SAVED QUOTES</p>
            <p className="mt-1 font-mono text-2xl font-bold text-success">{SAVED_QUOTES.length}</p>
          </div>
        </div>

        {tab === 'overview' && (
          <>
            {/* Active Production Tracker */}
            <div className="rounded-xl border border-outline-variant bg-surface-card p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="rounded bg-primary/15 px-2 py-0.5 font-semibold text-primary">
                      #{activeOrder.id}
                    </span>
                    <span className="text-on-surface-variant">
                      {activeOrder.process} &bull; {activeOrder.material} &bull; &times;{activeOrder.qty} pcs
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-on-surface">{activeOrder.part}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-outline-variant bg-surface-low px-3 py-1.5 font-mono text-xs text-cyan-accent">
                    ETA: {activeOrder.eta}
                  </span>
                  <Link
                    href="/quote"
                    className="rounded-md border border-primary/50 bg-primary/10 px-3 py-1.5 font-mono text-xs font-semibold text-primary transition hover:bg-primary hover:text-surface"
                  >
                    Reorder
                  </Link>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-5 gap-2">
                {STAGES.map((label, idx) => {
                  const done = idx < activeOrder.stage;
                  const current = idx === activeOrder.stage;
                  return (
                    <div key={label}>
                      <div
                        className={`h-1.5 w-full rounded-full ${
                          done ? 'bg-success' : current ? 'bg-primary scan-pulse' : 'bg-outline-variant'
                        }`}
                      />
                      <p
                        className={`mt-2 font-mono text-[10px] sm:text-[11px] ${
                          done ? 'text-success' : current ? 'font-semibold text-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        {label}
                        {current && idx === 2 ? ` (${activeOrder.pct}%)` : ''}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-card">
              <div className="flex items-center justify-between border-b border-outline-variant px-5 py-3.5">
                <h3 className="font-display text-base font-bold text-on-surface">Recent Production Orders</h3>
                <span className="font-mono text-[11px] text-on-surface-variant">Click any row to inspect stage</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-outline-variant bg-surface-low font-mono uppercase text-on-surface-variant">
                    <tr>
                      <th className="px-5 py-3">Order ID</th>
                      <th className="px-5 py-3">Part / Qty</th>
                      <th className="px-5 py-3">Process &amp; Material</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant font-mono">
                    {ORDERS.map((o) => {
                      const badge =
                        o.status === 'Shipped'
                          ? 'border-success/30 bg-success/10 text-success'
                          : o.status === 'Printing'
                            ? 'border-primary/40 bg-primary/15 text-primary'
                            : 'border-cyan-accent/40 bg-cyan-accent/10 text-cyan-accent';
                      return (
                        <tr
                          key={o.id}
                          onClick={() => setSelectedId(o.id)}
                          className={`cursor-pointer transition ${
                            o.id === activeOrder.id ? 'bg-surface-high/90' : 'hover:bg-surface-high/50'
                          }`}
                        >
                          <td className="px-5 py-3.5 font-semibold text-on-surface">#{o.id}</td>
                          <td className="px-5 py-3.5 font-sans text-on-surface">
                            {o.part} <span className="font-mono text-on-surface-variant">&times;{o.qty}</span>
                          </td>
                          <td className="px-5 py-3.5 text-on-surface-variant">{o.process} &bull; {o.material}</td>
                          <td className="px-5 py-3.5">
                            <span className={`rounded border px-2 py-0.5 text-[11px] ${badge}`}>{o.status}</span>
                          </td>
                          <td className="px-5 py-3.5 text-right font-semibold text-on-surface">
                            ${o.total.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'library' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-on-surface">Saved 3D Part Library</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {ORDERS.map((o) => (
                <div key={o.id} className="rounded-xl border border-outline-variant bg-surface-card p-5">
                  <p className="font-mono text-xs font-semibold text-on-surface">{o.file}</p>
                  <p className="mt-1 font-mono text-[11px] text-on-surface-variant">
                    Last: {o.process} &bull; {o.material}
                  </p>
                  <Link
                    href="/quote"
                    className="mt-4 block w-full rounded-md border border-primary/50 bg-primary/10 py-2 text-center font-mono text-xs font-semibold text-primary transition hover:bg-primary hover:text-surface"
                  >
                    1-Click Reorder
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'saved' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-on-surface">Saved Engineering Quotes</h2>
            <div className="space-y-3">
              {SAVED_QUOTES.map((sq) => (
                <div
                  key={sq.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-outline-variant bg-surface-card p-4"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-on-surface">
                      {sq.id} &bull; {sq.file}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-on-surface-variant">
                      {sq.process} &bull; {sq.mat} &bull; Qty {sq.qty} &bull; Saved {sq.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-on-surface">${sq.total.toFixed(2)}</span>
                    <Link
                      href="/quote"
                      className="rounded-md bg-primary px-3 py-1.5 font-mono text-xs font-semibold text-surface hover:bg-primary-hover"
                    >
                      Resume Quote
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
    </div>
  );
}