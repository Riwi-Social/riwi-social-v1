import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiClientError } from '@/services/api/api-client';
import { storageService } from '@/services/api/storage.service';
import type {
  AllowedImageMimeType,
  StorageUploadFolder,
} from '@/shared/types/api.types';

const ALLOWED_IMAGE_TYPES: readonly AllowedImageMimeType[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

const DEFAULT_MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export type UploadStatus = 'idle' | 'requesting-url' | 'uploading' | 'success' | 'error';

export interface S3UploadResult {
  /** Optimized WebP key when provided by backend, otherwise the raw S3 object key. */
  key: string;
  rawKey: string;
  publicUrl: string | null;
  previewUrl: string;
}

export interface UseS3UploadOptions {
  folder?: StorageUploadFolder;
  maxSizeBytes?: number;
  allowedTypes?: readonly AllowedImageMimeType[];
  onSuccess?: (result: S3UploadResult) => void;
  onError?: (message: string) => void;
}

function isAllowedImageType(
  type: string,
  allowedTypes: readonly AllowedImageMimeType[],
): type is AllowedImageMimeType {
  return (allowedTypes as readonly string[]).includes(type);
}

function putFileToPresignedUrl(
  uploadUrl: string,
  file: File,
  onProgress: (percent: number) => void,
  registerAbort: (abortFn: () => void) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    registerAbort(() => xhr.abort());

    xhr.open('PUT', uploadUrl, true);
    xhr.setRequestHeader('Content-Type', file.type);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
        return;
      }
      reject(new Error(`Error al subir el archivo a S3 (HTTP ${xhr.status}).`));
    };

    xhr.onerror = () => {
      reject(new Error('No se pudo conectar con el servicio de almacenamiento S3.'));
    };

    xhr.onabort = () => {
      reject(new DOMException('Subida cancelada.', 'AbortError'));
    };

    xhr.send(file);
  });
}

/**
 * Direct-to-S3 image upload hook using backend presigned URLs (HU-05 / ADR-06).
 * Validates MIME type and size, provides a local object URL preview, and tracks upload progress.
 */
export function useS3Upload(options: UseS3UploadOptions = {}) {
  const {
    folder = 'posts',
    maxSizeBytes = DEFAULT_MAX_SIZE_BYTES,
    allowedTypes = ALLOWED_IMAGE_TYPES,
    onSuccess,
    onError,
  } = options;

  const [status, setStatus] = useState<UploadStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedKey, setUploadedKey] = useState<string | null>(null);
  const [publicUrl, setPublicUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const previewUrlRef = useRef<string | null>(null);
  const abortUploadRef = useRef<(() => void) | null>(null);

  const revokeCurrentPreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      abortUploadRef.current?.();
      revokeCurrentPreview();
    };
  }, [revokeCurrentPreview]);

  const validateFile = useCallback(
    (file: File): string | null => {
      if (!isAllowedImageType(file.type, allowedTypes)) {
        return 'Formato no permitido. Usa una imagen JPG, PNG o WebP.';
      }
      if (file.size <= 0) {
        return 'El archivo seleccionado está vacío.';
      }
      if (file.size > maxSizeBytes) {
        const maxMb = Math.round((maxSizeBytes / (1024 * 1024)) * 10) / 10;
        return `La imagen supera el límite permitido de ${maxMb} MB.`;
      }
      return null;
    },
    [allowedTypes, maxSizeBytes],
  );

  const cancel = useCallback(() => {
    abortUploadRef.current?.();
    abortUploadRef.current = null;
    setStatus('idle');
    setProgress(0);
  }, []);

  const reset = useCallback(() => {
    abortUploadRef.current?.();
    abortUploadRef.current = null;
    revokeCurrentPreview();
    setPreviewUrl(null);
    setUploadedKey(null);
    setPublicUrl(null);
    setError(null);
    setProgress(0);
    setStatus('idle');
  }, [revokeCurrentPreview]);

  const upload = useCallback(
    async (file: File): Promise<S3UploadResult | null> => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        setStatus('error');
        onError?.(validationError);
        return null;
      }

      abortUploadRef.current?.();
      revokeCurrentPreview();

      const nextPreviewUrl = URL.createObjectURL(file);
      previewUrlRef.current = nextPreviewUrl;

      setPreviewUrl(nextPreviewUrl);
      setUploadedKey(null);
      setPublicUrl(null);
      setError(null);
      setProgress(0);
      setStatus('requesting-url');

      try {
        if (!isAllowedImageType(file.type, allowedTypes)) {
          throw new Error('Formato de imagen no válido.');
        }

        const presigned = await storageService.getPresignedUrl({
          fileName: file.name,
          contentType: file.type,
          fileSize: file.size,
          folder,
        });

        setStatus('uploading');

        await putFileToPresignedUrl(
          presigned.uploadUrl,
          file,
          setProgress,
          (abortFn) => {
            abortUploadRef.current = abortFn;
          },
        );

        abortUploadRef.current = null;
        const resolvedKey = presigned.optimizedKey ?? presigned.key;
        const resolvedPublicUrl = presigned.publicUrl ?? null;

        setUploadedKey(resolvedKey);
        setPublicUrl(resolvedPublicUrl);
        setStatus('success');

        const result: S3UploadResult = {
          key: resolvedKey,
          rawKey: presigned.key,
          publicUrl: resolvedPublicUrl,
          previewUrl: nextPreviewUrl,
        };
        onSuccess?.(result);
        return result;
      } catch (err) {
        abortUploadRef.current = null;

        if (err instanceof DOMException && err.name === 'AbortError') {
          setStatus('idle');
          setProgress(0);
          return null;
        }

        const message =
          err instanceof ApiClientError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'No fue posible subir la imagen.';

        setError(message);
        setStatus('error');
        onError?.(message);
        return null;
      }
    },
    [allowedTypes, folder, onError, onSuccess, revokeCurrentPreview, validateFile],
  );

  return {
    upload,
    cancel,
    reset,
    validateFile,
    status,
    progress,
    previewUrl,
    uploadedKey,
    publicUrl,
    error,
    isUploading: status === 'requesting-url' || status === 'uploading',
  };
}
