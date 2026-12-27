import type { ReportSource } from '../types/moderation.types';

export type SourceTab = ReportSource | 'ALL';

const TABS: ReadonlyArray<{ value: SourceTab; label: string }> = [
  { value: 'ALL', label: 'Todos' },
  { value: 'USER', label: 'Reportes de usuarios' },
  { value: 'AI', label: 'Alertas de IA' },
];

interface ModerationTabsProps {
  value: SourceTab;
  onChange: (value: SourceTab) => void;
}

export function ModerationTabs({ value, onChange }: ModerationTabsProps) {
  return (
    <div
      role="group"
      aria-label="Origen del reporte"
      className="flex gap-6 overflow-x-auto border-b border-subtle"
    >
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={`shrink-0 cursor-pointer border-b-2 pb-3 text-sm font-bold transition focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-riwi-primary ${
            value === tab.value
              ? 'border-riwi-primary text-riwi-primary'
              : 'border-transparent text-fg-secondary hover:text-fg'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
