import type { ReactNode } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
}

export default function PageHeader({ title, subtitle, eyebrow, actions }: Props) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
      <div>
        {eyebrow && (
          <div className="text-[10px] uppercase tracking-[0.32em] text-gold-700">
            {eyebrow}
          </div>
        )}
        <h1 className="display mt-2 text-4xl text-ink-900 md:text-5xl">{title}</h1>
        {subtitle && (
          <p className="mt-2 max-w-xl text-sm text-ink-400">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
