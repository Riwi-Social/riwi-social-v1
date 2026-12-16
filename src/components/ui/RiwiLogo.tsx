interface RiwiLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  inverted?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'text-xl',
  md: 'text-2xl',
  lg: 'text-3xl',
} as const;

/**
 * Official Riwi Social wordmark following light (#181e4b) and dark (#ffffff) brand contrast.
 */
export function RiwiLogo({
  size = 'md',
  showTagline = false,
  inverted = false,
  className = '',
}: RiwiLogoProps) {
  const wordColor = inverted ? 'text-white' : 'text-riwi-dark';
  const bracketColor = inverted ? 'text-white/90' : 'text-riwi-primary';

  return (
    <div className={`inline-flex flex-col leading-none select-none ${className}`}>
      <span className={`font-extrabold tracking-tight ${SIZE_CLASSES[size]}`}>
        <span className={bracketColor}>&lt;/</span>
        <span className={wordColor}>Riwi</span>
        <span className={bracketColor}>&gt;</span>
      </span>
      {showTagline ? (
        <span
          className={`mt-1 text-[10px] font-semibold tracking-[0.18em] uppercase ${
            inverted ? 'text-white/75' : 'text-fg-muted'
          }`}
        >
          Conecta · Crea · Crece
        </span>
      ) : null}
    </div>
  );
}
