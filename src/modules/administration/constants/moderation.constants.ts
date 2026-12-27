import type { BadgeVariant } from '@/components/ui';
import type { Role } from '@/shared/types/api.types';
import type {
  ModerationActionId,
  ReportContentType,
  ReportRisk,
  ReportSource,
  ReportStatus,
} from '../types/moderation.types';

export const SOURCE_LABELS: Record<ReportSource, string> = {
  USER: 'Reporte de usuario',
  AI: 'Alerta de IA',
};

export const ROLE_LABELS: Record<Role, string> = {
  CODER: 'Coder',
  TL: 'Team Leader',
  ADMIN: 'Administrador',
  GRADUATE: 'Egresado',
};

export const CONTENT_TYPE_LABELS: Record<ReportContentType, string> = {
  POST: 'Publicación',
  COMMENT: 'Comentario',
};

export const RISK_LABELS: Record<ReportRisk, string> = {
  LOW: 'Bajo',
  MEDIUM: 'Medio',
  HIGH: 'Alto',
};

export const STATUS_LABELS: Record<ReportStatus, string> = {
  PENDING: 'Pendiente',
  REVIEWED: 'Revisado',
  DISMISSED: 'Descartado',
};

export const STATUS_BADGE_VARIANTS: Record<ReportStatus, BadgeVariant> = {
  PENDING: 'warning',
  REVIEWED: 'success',
  DISMISSED: 'default',
};

export const MODERATION_ACTIONS: ReadonlyArray<{ id: ModerationActionId; label: string }> = [
  { id: 'MARK_REVIEWED', label: 'Marcar revisado' },
  { id: 'DISMISS', label: 'Descartar' },
  { id: 'APPROVE', label: 'Aprobar contenido' },
  { id: 'HIDE', label: 'Ocultar contenido' },
  { id: 'DELETE', label: 'Eliminar contenido' },
  { id: 'WARN', label: 'Enviar advertencia' },
  { id: 'SUSPEND', label: 'Suspender cuenta' },
];
