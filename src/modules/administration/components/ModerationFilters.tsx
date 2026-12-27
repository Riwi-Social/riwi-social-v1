import { Card } from '@/components/ui';
import { CONTENT_TYPE_LABELS, RISK_LABELS, STATUS_LABELS } from '../constants/moderation.constants';
import type { ReportContentType, ReportRisk, ReportStatus } from '../types/moderation.types';

export interface ModerationFiltersValue {
  contentType: ReportContentType | 'ALL';
  status: ReportStatus | 'ALL';
  risk: ReportRisk | 'ALL';
}

interface ModerationFiltersProps {
  value: ModerationFiltersValue;
  onChange: (value: ModerationFiltersValue) => void;
  resultCount: number;
}

interface FilterSelectProps<T extends string> {
  label: string;
  allLabel: string;
  value: T | 'ALL';
  options: Record<T, string>;
  onChange: (value: T | 'ALL') => void;
}

function FilterSelect<T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange,
}: FilterSelectProps<T>) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as T | 'ALL')}
      className="h-11 w-full cursor-pointer rounded-xl border border-subtle bg-surface px-3.5 text-sm text-fg focus:border-riwi-primary focus:outline-none focus:ring-3 focus:ring-riwi-primary/15 sm:w-auto sm:min-w-36"
    >
      <option value="ALL">{allLabel}</option>
      {Object.entries<string>(options).map(([optionValue, optionLabel]) => (
        <option key={optionValue} value={optionValue}>
          {optionLabel}
        </option>
      ))}
    </select>
  );
}

export function ModerationFilters({ value, onChange, resultCount }: ModerationFiltersProps) {
  return (
    <Card padding="sm" className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
      <FilterSelect
        label="Tipo de contenido"
        allLabel="Tipo: todos"
        value={value.contentType}
        options={CONTENT_TYPE_LABELS}
        onChange={(contentType) => onChange({ ...value, contentType })}
      />
      <FilterSelect
        label="Estado"
        allLabel="Estado: todos"
        value={value.status}
        options={STATUS_LABELS}
        onChange={(status) => onChange({ ...value, status })}
      />
      <FilterSelect
        label="Riesgo"
        allLabel="Riesgo: todos"
        value={value.risk}
        options={RISK_LABELS}
        onChange={(risk) => onChange({ ...value, risk })}
      />
      <p role="status" className="text-sm text-fg-muted sm:ml-auto">
        {resultCount} {resultCount === 1 ? 'resultado' : 'resultados'}
      </p>
    </Card>
  );
}
