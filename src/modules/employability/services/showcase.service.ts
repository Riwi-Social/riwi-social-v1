import { apiClient, ApiClientError } from '@/services/api/api-client';
import type { ProfileLang } from '@/store/profile-lang.store';
import type {
  ShowcaseResponse,
  ShowcaseSelectionsResponse,
} from '../types/showcase.types';

const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  'http://localhost:3000/api/v1';

export async function getPublicShowcase(token: string): Promise<ShowcaseResponse> {
  return apiClient.get<ShowcaseResponse>(
    `/showcase/${encodeURIComponent(token)}`,
    { skipAuth: true },
  );
}

export async function saveShowcaseSelections(
  token: string,
  coderIds: string[],
): Promise<ShowcaseSelectionsResponse> {
  return apiClient.post<ShowcaseSelectionsResponse>(
    `/showcase/${encodeURIComponent(token)}/selections`,
    { coderIds },
    { skipAuth: true },
  );
}

export async function downloadShowcaseCv(
  coderId: string,
  token: string,
  lang: ProfileLang,
  candidateName: string,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/users/${encodeURIComponent(coderId)}/cv?lang=${lang}`,
    {
      method: 'GET',
      headers: {
        'x-shortlist-token': token,
      },
    },
  );

  if (!response.ok) {
    throw new ApiClientError(
      response.status,
      lang === 'en'
        ? 'Could not download candidate CV.'
        : 'No pudimos descargar la hoja de vida del candidato.',
    );
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const safeName = candidateName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = `CV-${safeName || coderId}-${lang.toUpperCase()}.pdf`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}
