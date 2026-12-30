import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ActionLinkProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

/**
 * Text-style action used on cards and lists ("Ver detalles →", "Editar fechas").
 * Renders a real `<button>`: these actions open dialogs, they do not navigate.
 */
export function ActionLink({
  leftIcon,
  rightIcon,
  children,
  className = '',
  type = 'button',
  ...props
}: ActionLinkProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-riwi-primary transition hover:text-riwi-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-riwi-primary ${className}`}
      {...props}
    >
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </button>
  );
}
