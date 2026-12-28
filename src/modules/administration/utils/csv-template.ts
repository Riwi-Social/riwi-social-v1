/** Header row expected by POST /users/bulk-upload. */
const CSV_HEADER = 'fullName,email,role,documentNumber,tlArea,academicGroupId';

/** Local-only rows that illustrate the preview; they are never sent to the backend. */
export const SAMPLE_CSV = [
  CSV_HEADER,
  'Ana Ejemplo,ana.ejemplo@example.com,CODER,1000000001,,',
  'Carlos Ejemplo,carlos.ejemplo@example.com,GRADUATE,1000000002,,',
  'Laura Ejemplo,laura.ejemplo@example.com,TL,1000000003,DEV,',
].join('\n');

export function downloadCsvTemplate(): void {
  const url = URL.createObjectURL(new Blob([`${CSV_HEADER}\n`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'plantilla-usuarios.csv';
  link.click();
  URL.revokeObjectURL(url);
}
