/**
 * ⚠️ MOCK / DEMO — TEMPORARY DATA, REMOVE WHEN HU-18 IS CONNECTED TO THE API.
 *
 * Single static, fictitious report used only to preview the moderation UI.
 * No HTTP, no persistence. Its only consumer is `pages/ModerationPage.tsx`.
 */
import type { ModerationReport } from '../types/moderation.types';

export const MOCK_MODERATION_REPORTS: readonly ModerationReport[] = [
  {
    id: 'mock-report-101',
    reference: 101,
    source: 'USER',
    reason: 'Lenguaje ofensivo',
    contentType: 'POST',
    content: 'Ese proyecto no sirve, deberían aprender a programar antes de publicarlo.',
    context: 'La publicación contiene expresiones irrespetuosas hacia otro coder.',
    authorName: 'Daniel Rojas',
    authorRole: 'CODER',
    reporterName: 'Laura Mejía',
    reporterRole: 'CODER',
    risk: 'MEDIUM',
    status: 'PENDING',
    createdAtLabel: 'Hoy, 09:42',
  },
];
