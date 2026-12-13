import { useId } from 'react';

type KeptLogoProps = {
  size?: number;
  variant?: 'icon' | 'full' | 'mono';
  className?: string;
};

const DOCUMENT_PATH = 'M24 12 L36 12 L46 22 L46 46 Q46 50 42 50 L24 50 Q20 50 20 46 L20 16 Q20 12 24 12 Z';
const FOLD_PATH = 'M36 12 L46 22 L36 22 Z';
const RIBBON_PATH = 'M27 12 L27 33 L31.5 28 L36 33 L36 12 Z';

function LogoSymbol({ gradientId }: { gradientId: string }) {
  return (
    <>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#CBB6FF" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${gradientId})`} />
      <path d={DOCUMENT_PATH} fill="#FFFFFF" />
      <path d={FOLD_PATH} fill="#C7B3F2" />
      <path d={RIBBON_PATH} fill="#FFC857" />
    </>
  );
}

function MonoSymbol() {
  return (
    <path
      d={`${DOCUMENT_PATH} ${RIBBON_PATH}`}
      fill="currentColor"
      fillRule="evenodd"
      transform="translate(4 2) scale(0.875)"
    />
  );
}

export function KeptLogo({ size = 40, variant = 'icon', className }: KeptLogoProps) {
  const gradientId = useId();

  if (variant === 'mono') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        role="img"
        aria-label="Kept"
        className={className}
      >
        <MonoSymbol />
      </svg>
    );
  }

  if (variant === 'full') {
    const height = size;
    const width = Math.round(size * 2.6);
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 166 64"
        role="img"
        aria-label="Kept"
        className={className}
      >
        <LogoSymbol gradientId={gradientId} />
        <text
          x="76"
          y="43"
          fontFamily="Sora, Inter, ui-sans-serif, system-ui, sans-serif"
          fontWeight="600"
          fontSize="30"
          letterSpacing="-0.5"
          fill="#F4EFFF"
        >
          Kept
        </text>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Kept"
      className={className}
    >
      <LogoSymbol gradientId={gradientId} />
    </svg>
  );
}
