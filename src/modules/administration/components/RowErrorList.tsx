import type { BulkUploadRowError } from '../types/users.types';

/** Row-level errors, shared by the local preview and the backend 422 response. */
export function RowErrorList({ errors }: { errors: BulkUploadRowError[] }) {
  return (
    <ul
      tabIndex={0}
      aria-label="Errores por fila"
      className="max-h-48 space-y-1.5 overflow-y-auto rounded-xl bg-status-danger-soft px-3.5 py-3 text-xs text-status-danger"
    >
      {errors.map((error, index) => (
        <li key={`${error.row}-${error.field}-${index}`} className="break-words">
          <span className="font-semibold">
            Fila {error.row} · {error.field === 'csv' ? 'archivo' : error.field}:
          </span>{' '}
          {error.reason}
          {error.value ? ` (valor: ${error.value})` : ''}
        </li>
      ))}
    </ul>
  );
}
