import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Upload } from 'lucide-react';

interface CsvDropzoneProps {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}

/** Click or drag-and-drop target for a single CSV file. */
export function CsvDropzone({ onFiles, disabled = false }: CsvDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    // Allows picking the same file again after fixing it.
    event.target.value = '';
    if (files.length > 0) onFiles(files);
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const files = Array.from(event.dataTransfer.files);
    if (!disabled && files.length > 0) onFiles(files);
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleChange}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
        className={`flex min-h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-5 text-center transition hover:border-riwi-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary disabled:cursor-not-allowed disabled:opacity-60 ${
          isDragging ? 'border-riwi-primary bg-riwi-soft' : 'border-riwi-primary/40 bg-riwi-soft/50'
        }`}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-riwi-soft text-riwi-primary">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-sm font-bold text-fg">
          Arrastra tu archivo CSV o haz clic para seleccionarlo
        </span>
        <span className="text-xs break-words text-fg-muted">
          Campos: fullName, email, role, documentNumber, tlArea (solo TL) y academicGroupId
          (opcional). Separados por coma, UTF-8, máximo 200 usuarios y 2 MB.
        </span>
      </button>
    </>
  );
}
