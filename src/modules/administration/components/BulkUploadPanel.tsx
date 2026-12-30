import { useRef, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import { useBulkUploadUsers } from '../hooks/useUserProvisioning';
import { mapBulkUploadError } from '../utils/bulk-upload-errors';
import { MAX_CSV_BYTES, parseCsvPreview, type CsvPreview } from '../utils/csv-preview';
import { downloadCsvTemplate, SAMPLE_CSV } from '../utils/csv-template';
import { BulkUploadResult } from './BulkUploadResult';
import { CsvDropzone } from './CsvDropzone';
import { RowErrorList } from './RowErrorList';
import { UsersTable } from './UsersTable';

interface Selection {
  /** Null for the local sample data, which cannot be submitted. */
  file: File | null;
  preview: CsvPreview | null;
  fileError: string | null;
}

async function readSelection(file: File): Promise<Selection> {
  const invalid = (fileError: string): Selection => ({ file, preview: null, fileError });

  if (!file.name.toLowerCase().endsWith('.csv')) return invalid('Selecciona un archivo .csv.');
  if (file.size > MAX_CSV_BYTES) return invalid('El archivo supera el límite de 2 MB.');

  let content: string;
  try {
    // The backend decodes as UTF-8 and would silently corrupt other encodings.
    content = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    return invalid('No se pudo leer el archivo. Guárdalo como CSV en formato UTF-8.');
  }

  return { file, preview: parseCsvPreview(content), fileError: null };
}

/** Bulk provisioning from a CSV file with local preview (HU-08). */
export function BulkUploadPanel() {
  const latestFileRef = useRef<File | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [isReading, setIsReading] = useState(false);
  const bulkUpload = useBulkUploadUsers();

  const clear = () => {
    latestFileRef.current = null;
    setSelection(null);
    setIsReading(false);
    bulkUpload.reset();
  };

  const loadSample = () => {
    clear();
    setSelection({ file: null, preview: parseCsvPreview(SAMPLE_CSV), fileError: null });
  };

  const handleFiles = async ([file, ...others]: File[]) => {
    clear();
    if (others.length > 0) {
      setSelection({ file, preview: null, fileError: 'Selecciona un solo archivo CSV.' });
      return;
    }

    latestFileRef.current = file;
    setIsReading(true);
    const next = await readSelection(file);
    if (latestFileRef.current !== file) return;
    setSelection(next);
    setIsReading(false);
  };

  if (bulkUpload.data) {
    return <BulkUploadResult result={bulkUpload.data} onBack={clear} />;
  }

  const preview = selection?.preview ?? null;
  const serverError = bulkUpload.error ? mapBulkUploadError(bulkUpload.error) : null;
  const errorRows = new Set([
    ...(preview?.errors.map((error) => error.row) ?? []),
    ...(serverError?.rowErrors.map((error) => error.row) ?? []),
  ]);
  const file = selection?.file ?? null;
  const isSample = selection !== null && file === null;
  const canSubmit = Boolean(file && preview && preview.errors.length === 0);

  return (
    <div className="mt-5 space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          variant="outline"
          className="cursor-pointer border-riwi-primary! text-riwi-primary!"
          leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
          onClick={downloadCsvTemplate}
        >
          Descargar plantilla
        </Button>
        <Button
          variant="outline"
          className="cursor-pointer border-strong!"
          onClick={loadSample}
          disabled={bulkUpload.isPending}
        >
          Cargar datos de ejemplo
        </Button>
      </div>

      <CsvDropzone
        onFiles={(files) => void handleFiles(files)}
        disabled={bulkUpload.isPending}
      />

      {selection ? (
        <div className="flex flex-col gap-2 rounded-xl border border-subtle px-3.5 py-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold break-words text-fg [overflow-wrap:anywhere]">
            {file ? file.name : 'Datos de ejemplo (solo vista previa, no se envían)'}
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 cursor-pointer"
            leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            onClick={clear}
            disabled={bulkUpload.isPending}
          >
            {isSample ? 'Retirar ejemplo' : 'Retirar archivo'}
          </Button>
        </div>
      ) : null}

      {isReading ? <Skeleton className="h-24 w-full" /> : null}

      {selection?.fileError ? (
        <p role="alert" className="text-sm font-medium text-status-danger">
          {selection.fileError}
        </p>
      ) : null}

      {preview && preview.errors.length > 0 ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm font-semibold text-status-danger">
            Corrige el archivo antes de enviarlo.
          </p>
          <RowErrorList errors={preview.errors} />
        </div>
      ) : null}

      {serverError ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm font-semibold text-status-danger">
            {serverError.message}
          </p>
          {serverError.rowErrors.length > 0 ? (
            <RowErrorList errors={serverError.rowErrors} />
          ) : null}
        </div>
      ) : null}

      {preview && preview.rows.length > 0 ? (
        <UsersTable
          caption="Vista previa del archivo"
          headers={['Fila', 'Nombre', 'Correo', 'Rol', 'Documento', 'Área TL', 'Grupo académico']}
          rows={preview.rows.map((row) => ({
            key: row.rowNumber,
            hasError: errorRows.has(row.rowNumber),
            cells: [
              errorRows.has(row.rowNumber) ? `${row.rowNumber} (error)` : row.rowNumber,
              row.fullName,
              row.email,
              row.role,
              row.documentNumber,
              row.tlArea || '—',
              row.academicGroupId || '—',
            ],
          }))}
        />
      ) : null}

      {file ? (
        <Button
          className="w-full cursor-pointer sm:w-auto"
          isLoading={bulkUpload.isPending}
          disabled={!canSubmit}
          onClick={() => bulkUpload.mutate(file)}
        >
          {preview && canSubmit ? `Cargar usuarios (${preview.rows.length})` : 'Cargar usuarios'}
        </Button>
      ) : null}
    </div>
  );
}
