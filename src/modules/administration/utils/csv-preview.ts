import type { BulkUploadErrorField, BulkUploadRowError } from '../types/users.types';

/** Limits and rules mirrored from the backend (POST /users/bulk-upload). */
export const MAX_CSV_BYTES = 2 * 1024 * 1024;
export const MAX_CSV_ROWS = 200;

const ROLES = ['CODER', 'GRADUATE', 'TL', 'ADMIN'];
const TL_AREAS = ['DEV', 'HSE', 'ENGLISH'];
const REQUIRED_HEADERS = ['fullName', 'email', 'role', 'documentNumber'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const CSV_MESSAGES = {
  empty: 'El archivo debe incluir la fila de encabezados y al menos un registro.',
  tooManyRows: `El archivo supera el máximo de ${MAX_CSV_ROWS} usuarios por carga.`,
  missingHeaders: 'Faltan columnas obligatorias',
  fullName: 'El nombre debe tener entre 2 y 150 caracteres.',
  email: 'Correo no válido o de más de 180 caracteres.',
  duplicateEmail: 'El correo está repetido dentro del archivo.',
  existingEmail: 'El correo ya está registrado.',
  role: `Rol no válido. Usa ${ROLES.join(', ')}.`,
  documentNumber: 'El documento debe tener entre 8 y 10 caracteres.',
  tlArea: `El área es obligatoria para TL. Usa ${TL_AREAS.join(', ')}.`,
  academicGroupId: 'El ID del grupo académico debe ser un UUID válido.',
  missingGroup: 'El grupo académico no existe.',
};

export interface CsvPreviewRow {
  rowNumber: number;
  fullName: string;
  email: string;
  role: string;
  documentNumber: string;
  tlArea: string;
  academicGroupId: string;
}

export interface CsvPreview {
  rows: CsvPreviewRow[];
  errors: BulkUploadRowError[];
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replaceAll('_', '').replaceAll(' ', '');
}

function fileError(value: string, reason: string): CsvPreview {
  return { rows: [], errors: [{ row: 1, field: 'csv', value, reason }] };
}

/** Parses the CSV exactly as the backend does, so row numbers match its error report. */
export function parseCsvPreview(content: string): CsvPreview {
  const lines = content
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) return fileError('', CSV_MESSAGES.empty);

  const headers = splitCsvLine(lines[0]);
  const normalized = headers.map(normalizeHeader);
  const indexOf = (name: string) => normalized.indexOf(normalizeHeader(name));

  const missing = REQUIRED_HEADERS.filter((header) => indexOf(header) < 0);
  if (missing.length > 0) {
    const separatorHint = lines[0].includes(';') ? ' El separador debe ser la coma (,).' : '';
    return fileError(
      lines[0],
      `${CSV_MESSAGES.missingHeaders}: ${missing.join(', ')}.${separatorHint}`,
    );
  }

  const dataLines = lines.slice(1);
  if (dataLines.length > MAX_CSV_ROWS) {
    return fileError(String(dataLines.length), CSV_MESSAGES.tooManyRows);
  }

  const errors: BulkUploadRowError[] = [];
  const seenEmails = new Set<string>();

  const rows = dataLines.map((line, index) => {
    const columns = splitCsvLine(line);
    const read = (name: string) => columns[indexOf(name)] ?? '';
    const row: CsvPreviewRow = {
      rowNumber: index + 2,
      fullName: read('fullName'),
      email: read('email'),
      role: read('role'),
      documentNumber: read('documentNumber'),
      tlArea: read('tlArea'),
      academicGroupId: read('academicGroupId'),
    };
    const addError = (field: BulkUploadErrorField, value: string, reason: string) =>
      errors.push({ row: row.rowNumber, field, value, reason });

    if (row.fullName.length < 2 || row.fullName.length > 150) {
      addError('fullName', row.fullName, CSV_MESSAGES.fullName);
    }

    const email = row.email.toLowerCase();
    if (!EMAIL_REGEX.test(email) || email.length > 180) {
      addError('email', row.email, CSV_MESSAGES.email);
    } else if (seenEmails.has(email)) {
      addError('email', row.email, CSV_MESSAGES.duplicateEmail);
    } else {
      seenEmails.add(email);
    }

    const role = row.role.toUpperCase();
    if (!ROLES.includes(role)) addError('role', row.role, CSV_MESSAGES.role);

    if (row.documentNumber.length < 8 || row.documentNumber.length > 10) {
      addError('documentNumber', row.documentNumber, CSV_MESSAGES.documentNumber);
    }

    if (role === 'TL' && !TL_AREAS.includes(row.tlArea.toUpperCase())) {
      addError('tlArea', row.tlArea, CSV_MESSAGES.tlArea);
    }

    if (row.academicGroupId && !UUID_REGEX.test(row.academicGroupId)) {
      addError('academicGroupId', row.academicGroupId, CSV_MESSAGES.academicGroupId);
    }

    return row;
  });

  return { rows, errors };
}
