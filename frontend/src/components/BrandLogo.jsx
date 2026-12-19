import { motion } from 'framer-motion';

/**
 * Original चित्रस्पर्श Logo Component
 * Camera silhouette integrated with a 6-blade aperture, Devanagari wordmark,
 * and tagline "Capture • Feel • Forever".
 */
export function BrandLogo({
  variant = 'light', // 'light' (for dark bg) | 'dark' (for ivory bg)
  size = 'md', // 'sm' | 'md' | 'lg' | 'icon'
  showTagline = true,
  animated = false,
  className = '',
}) {
  const isLight = variant === 'light';
  const primaryText = isLight ? '#FFFFFF' : '#101014';
  const bladeColor = isLight ? '#FFFFFF' : '#18181D';
  const goldAccent = isLight ? '#D6A746' : '#9E7219';
  const taglineClass = isLight ? 'text-gold-light/90' : 'text-gold-deep';

  const iconSizes = {
    icon: 'h-10 w-10',
    sm: 'h-9 w-9',
    md: 'h-11 w-11',
    lg: 'h-14 w-14',
  };

  const titleSizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl sm:text-4xl',
  };

  const gradientId = isLight ? 'csLogoGradLight' : 'csLogoGradDark';

  const emblem = (
    <svg
      viewBox="0 0 80 80"
      className={`${iconSizes[size] || iconSizes.md} shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isLight ? '#F5DC96' : '#D6A746'} />
          <stop offset="50%" stopColor={isLight ? '#D6A746' : '#B38528'} />
          <stop offset="100%" stopColor={isLight ? '#A3771E' : '#8A6316'} />
        </linearGradient>
      </defs>

      {/* Delicate editorial crop brackets */}
      <motion.path
        d="M6 19V6H19M61 6H74V19M74 61V74H61M19 74H6V61"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.2"
        strokeOpacity="0.6"
        initial={animated ? { pathLength: 0, opacity: 0 } : false}
        animate={animated ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 1.0, ease: 'easeOut' }}
      />

      {/* Camera Outline */}
      <motion.path
        d="M14 31C14 27.6 16.8 24.8 20.2 24.8H25.7L29.1 19C29.9 17.7 31.3 16.9 32.8 16.9H47.2C48.7 16.9 50.1 17.7 50.9 19L54.3 24.8H59.8C63.2 24.8 66 27.6 66 31V55.2C66 58.6 63.2 61.4 59.8 61.4H20.2C16.8 61.4 14 58.6 14 55.2V31Z"
        stroke={`url(#${gradientId})`}
        strokeWidth="2.1"
        strokeLinejoin="round"
        initial={animated ? { pathLength: 0 } : false}
        animate={animated ? { pathLength: 1 } : undefined}
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Viewfinder highlight dot */}
      <circle cx="57.6" cy="31.8" r="1.8" fill={bladeColor} opacity="0.9" />

      {/* Outer lens ring */}
      <motion.circle
        cx="40"
        cy="43"
        r="12.6"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.7"
        initial={animated ? { scale: 0.7, opacity: 0 } : false}
        animate={animated ? { scale: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.75, delay: 0.25, ease: 'easeOut' }}
      />

      {/* 6-Blade Camera Aperture */}
      <motion.g
        stroke={bladeColor}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.94"
        style={{ originX: '40px', originY: '43px' }}
        initial={animated ? { rotate: -35, opacity: 0 } : false}
        animate={animated ? { rotate: 0, opacity: 0.94 } : undefined}
        transition={{ duration: 1.1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <line x1="40" y1="30.8" x2="45.1" y2="39.8" />
        <line x1="50.5" y1="36.9" x2="43.9" y2="45.2" />
        <line x1="50.5" y1="49.1" x2="39.8" y2="49.1" />
        <line x1="40" y1="55.2" x2="34.9" y2="46.2" />
        <line x1="29.5" y1="49.1" x2="36.1" y2="40.8" />
        <line x1="29.5" y1="36.9" x2="40.2" y2="36.9" />
      </motion.g>

      {/* Aperture center */}
      <circle
        cx="40"
        cy="43"
        r="3.2"
        fill={goldAccent}
        fillOpacity="0.2"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.2"
      />
    </svg>
  );

  if (size === 'icon') {
    return <span className={`inline-flex items-center ${className}`}>{emblem}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      {emblem}
      <span className="h-8 w-px bg-gold/35" aria-hidden="true" />
      <span className="flex flex-col leading-none">
        <span
          className={`font-devanagari font-semibold tracking-wide ${titleSizes[size] || titleSizes.md}`}
          style={{ color: primaryText }}
        >
          चित्रस्पर्श
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[9px] font-medium uppercase tracking-[0.28em] sm:text-[10px] ${taglineClass}`}
          >
            Capture • Feel • Forever
          </span>
        )}
      </span>
    </span>
  );
}
