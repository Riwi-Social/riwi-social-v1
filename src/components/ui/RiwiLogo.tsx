import logoDark from '@/assets/images/logo-riwi-social-dark.webp';
import logoLight from '@/assets/images/logo-riwi-social-light.webp';

interface RiwiLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  inverted?: boolean;
  className?: string;
}

const IMAGE_HEIGHT_CLASSES = {
  sm: 'h-10',
  md: 'h-14',
  lg: 'h-16',
} as const;

/**
 * Official Riwi Social graphic logo supporting automatic light/dark theme switching and inverted surfaces.
 */
export function RiwiLogo({
  size = 'md',
  inverted = false,
  className = '',
}: RiwiLogoProps) {
  const imgClass = `${IMAGE_HEIGHT_CLASSES[size]} w-auto object-contain`;

  return (
    <div className={`inline-flex flex-col items-start leading-none select-none ${className}`}>
      {inverted ? (
        <img src={logoDark} alt="Riwi Social" className={imgClass} />
      ) : (
        <>
          <img src={logoLight} alt="Riwi Social" className={`${imgClass} dark:hidden`} />
          <img src={logoDark} alt="Riwi Social" className={`${imgClass} hidden dark:block`} />
        </>
      )}
    </div>
  );
}
