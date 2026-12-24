import { useRef, useState, type ChangeEvent } from 'react';
import { FileUp, Trash2 } from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import { useBulkUploadUsers } from '../hooks/useUserProvisioning';
import { mapBulkUploadError } from '../utils/bulk-upload-errors';
import { MAX_CSV_BYTES, parseCsvPreview, type CsvPreview } from '../utils/csv-preview';
import { BulkUploadResult } from './BulkUploadResult';
import { RowErrorList } from './RowErrorList';
import { UsersTable } from './UsersTable';

interface Selection {
  file: File;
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
  const inputRef = useRef<HTMLInputElement>(null);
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

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Allows picking the same file again after fixing it.
    event.target.value = '';
    if (!file) return;

    clear();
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
  const canSubmit = Boolean(preview && preview.errors.length === 0);

  return (
    <div className="mt-5 space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(event) => void handleChange(event)}
      />

      <p className="text-xs break-words text-fg-muted">
        Columnas: fullName, email, role, documentNumber, tlArea (solo TL) y academicGroupId
        (opcional). Separadas por coma, UTF-8, máximo 200 usuarios y 2 MB.
      </p>

      {selection ? (
        <p className="text-sm font-semibold break-all text-fg">{selection.file.name}</p>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          variant="outline"
          className="cursor-pointer"
          leftIcon={<FileUp className="h-4 w-4" aria-hidden="true" />}
          onClick={() => inputRef.current?.click()}
          disabled={bulkUpload.isPending}
        >
          {selection ? 'Cambiar archivo' : 'Seleccionar archivo CSV'}
        </Button>
        {selection ? (
          <Button
            variant="ghost"
            className="cursor-pointer"
            leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            onClick={clear}
            disabled={bulkUpload.isPending}
          >
            Retirar archivo
          </Button>
        ) : null}
      </div>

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

      {selection ? (
        <Button
          className="w-full cursor-pointer sm:w-auto"
          isLoading={bulkUpload.isPending}
          disabled={!canSubmit}
          onClick={() => bulkUpload.mutate(selection.file)}
        >
          {preview && canSubmit ? `Cargar usuarios (${preview.rows.length})` : 'Cargar usuarios'}
        </Button>
      ) : null}
    </div>
  );
}
