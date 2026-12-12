import type { ReactNode } from 'react';

export default function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="border-b border-outline-variant">
      <div className="mx-auto grid max-w-[1440px] items-end gap-8 px-4 pb-14 pt-36 sm:px-6 lg:grid-cols-12 lg:px-8">
        <h1
          className="font-display text-[clamp(2.5rem,5.4vw,5rem)] leading-[1.02] tracking-[-0.025em] lg:col-span-8"
          style={{ fontWeight: 300 }}
        >
          {title}
        </h1>
        {(description || action) && (
          <div className="lg:col-span-4 lg:pl-8">
            {description && (
              <p className="text-base leading-relaxed text-on-surface-variant">{description}</p>
            )}
            {action && <div className="mt-6">{action}</div>}
          </div>
        )}
      </div>
    </section>
  );
}
