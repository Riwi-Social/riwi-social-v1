import type { Role } from '@/shared/types/api.types';

/**
 * UI view models for the moderation inbox (HU-18).
 * These describe what the components render; they are NOT the backend contract.
 * When the API is connected, map its responses to these shapes.
 */
export type ReportSource = 'USER' | 'AI';
export type ReportContentType = 'POST' | 'COMMENT';
export type ReportRisk = 'LOW' | 'MEDIUM' | 'HIGH';
export type ReportStatus = 'PENDING' | 'REVIEWED' | 'DISMISSED';

export type ModerationActionId =
  | 'MARK_REVIEWED'
  | 'DISMISS'
  | 'APPROVE'
  | 'HIDE'
  | 'DELETE'
  | 'WARN'
  | 'SUSPEND';

export interface ModerationReport {
  id: string;
  /** Human-readable number shown as "#101". */
  reference: number;
  source: ReportSource;
  reason: string;
  contentType: ReportContentType;
  content: string;
  context: string;
  authorName: string;
  authorRole: Role;
  /** `null` when the alert was raised by the AI. */
  reporterName: string | null;
  reporterRole: Role | null;
  risk: ReportRisk;
  status: ReportStatus;
  createdAtLabel: string;
}
