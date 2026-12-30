import logoDark from '@/assets/logoRS-darkMode.png';
import logoLight from '@/assets/logoRS.png';
import { useUiStore } from '@/store/ui.store';

interface AdminLogoProps {
  className?: string;
}

/**
 * Riwi Social logo for the active theme: the light-mode logo has navy lettering, the
 * dark-mode one has white lettering. Both are 1774x887 (2:1); the size is set by height so
 * the proportion is preserved.
 */
export function AdminLogo({ className = 'h-14' }: AdminLogoProps) {
  const theme = useUiStore((state) => state.theme);

  return (
    <img
      src={theme === 'dark' ? logoDark : logoLight}
      alt="Riwi Social"
      width={1774}
      height={887}
      className={`w-auto select-none ${className}`}
      draggable={false}
    />
  );
}
