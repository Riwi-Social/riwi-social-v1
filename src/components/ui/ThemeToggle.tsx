import { Moon, Sun } from 'lucide-react';
import { useUiStore } from '@/store/ui.store';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

/**
 * Toggles light and dark mode using the global UI store.
 */
export function ThemeToggle({ className = '', showLabel = false }: ThemeToggleProps) {
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={isDark ? 'Modo claro' : 'Modo oscuro'}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-subtle bg-surface px-2.5 py-2 text-sm font-medium text-fg-secondary transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
      {showLabel ? <span>{isDark ? 'Modo claro' : 'Modo oscuro'}</span> : null}
    </button>
  );
}
