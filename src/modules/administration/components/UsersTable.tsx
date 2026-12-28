import type { ReactNode } from 'react';

interface UsersTableProps {
  caption: string;
  headers: string[];
  rows: { key: string | number; cells: ReactNode[]; hasError?: boolean }[];
}

/** Scrollable table used by the CSV preview and the upload result. */
export function UsersTable({ caption, headers, rows }: UsersTableProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={caption}
      className="max-h-64 overflow-auto rounded-xl border border-subtle"
    >
      <table className="w-full text-left text-xs whitespace-nowrap">
        <thead className="sticky top-0 bg-muted text-fg-secondary">
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col" className="px-3 py-2 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.key}
              className={`border-t border-subtle ${row.hasError ? 'bg-status-danger-soft' : ''}`}
            >
              {row.cells.map((cell, index) => (
                <td key={headers[index]} className="px-3 py-2 text-fg">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
