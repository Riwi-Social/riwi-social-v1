import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export type BadgeSize = 'xs' | 'sm';
export type BadgeShape = 'pill' | 'soft';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  shape?: BadgeShape;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-muted text-fg-secondary',
  primary: 'bg-riwi-soft text-riwi-primary',
  accent: 'bg-riwi-accent/15 text-emerald-700 dark:text-riwi-accent',
  success: 'bg-status-success-soft text-status-success',
  warning: 'bg-status-warning-soft text-status-warning',
  danger: 'bg-status-danger-soft text-status-danger',
  info: 'bg-status-info-soft text-status-info',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  xs: 'px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
  sm: 'px-2.5 py-0.5 text-xs font-semibold',
};

const SHAPE_CLASSES: Record<BadgeShape, string> = {
  pill: 'rounded-full',
  soft: 'rounded-lg',
};

/**
 * Compact pill badge for roles, skills, and moderation or project statuses.
 */
export function Badge({
  variant = 'default',
  size = 'sm',
  shape = 'pill',
  children,
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 ${SHAPE_CLASSES[shape]} ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
