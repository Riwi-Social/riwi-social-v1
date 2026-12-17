import { Moon, Sun } from 'lucide-react';
import { useUiStore } from '@/store/ui.store';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

/**
 * Accessible sliding pill switch toggling between light and dark mode via the UI store.
 */
export function ThemeToggle({ className = '', showLabel = false }: ThemeToggleProps) {
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggleTheme}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={isDark ? 'Modo oscuro activado' : 'Modo claro activado'}
      className={`group inline-flex cursor-pointer items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary ${className}`}
    >
      <span className="relative inline-flex h-8 w-[60px] items-center rounded-full border border-subtle bg-muted p-1 transition-colors duration-200 group-hover:border-strong dark:bg-surface">
        {/* Background track icons */}
        <span className="flex w-full items-center justify-between px-1" aria-hidden="true">
          <Sun
            className={`h-3.5 w-3.5 transition-colors duration-200 ${
              isDark ? 'text-fg-muted/60' : 'text-amber-500'
            }`}
          />
          <Moon
            className={`h-3.5 w-3.5 transition-colors duration-200 ${
              isDark ? 'text-riwi-primary' : 'text-fg-muted/60'
            }`}
          />
        </span>

        {/* Sliding thumb */}
        <span
          aria-hidden="true"
          className={`absolute left-1 flex h-6 w-6 items-center justify-center rounded-full bg-surface shadow-xs ring-1 ring-black/5 transition-transform duration-200 ease-out dark:bg-muted dark:ring-white/10 ${
            isDark ? 'translate-x-7' : 'translate-x-0'
          }`}
        >
          {isDark ? (
            <Moon className="h-3.5 w-3.5 text-riwi-primary" />
          ) : (
            <Sun className="h-3.5 w-3.5 text-amber-500" />
          )}
        </span>
      </span>

      {showLabel ? (
        <span className="text-xs font-semibold text-fg-secondary">
          {isDark ? 'Oscuro' : 'Claro'}
        </span>
      ) : null}
    </button>
  );
}
