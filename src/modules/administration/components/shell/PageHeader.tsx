import type { ReactNode } from 'react';

interface PageHeaderProps {
  /** Small uppercase label above the title, e.g. "ADMINISTRACIÓN". */
  eyebrow: string;
  title: string;
  description?: string;
  /** Page-level actions, aligned to the right on wide screens. */
  actions?: ReactNode;
}

/** Standard administration page header (eyebrow, title, description and actions). */
export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-xs font-bold tracking-[0.18em] text-riwi-primary uppercase">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-fg">{title}</h1>
        {description ? <p className="mt-2 text-sm text-fg-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </header>
  );
}
