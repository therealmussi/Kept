import { SpinnerIcon } from './icons';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  loadingLabel?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
};

const VARIANTS = {
  primary: 'bg-primary text-background shadow-button hover:bg-primary-hover',
  secondary: 'bg-elevated text-text-primary border border-surface-border hover:bg-elevated/70',
  ghost: 'bg-transparent text-primary hover:text-primary-hover',
} as const;

export function Button({
  loading = false,
  loadingLabel,
  variant = 'primary',
  className = '',
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`flex min-h-[44px] items-center justify-center gap-2 rounded-button px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {loading && <SpinnerIcon className="h-4 w-4" />}
      {loading && loadingLabel ? loadingLabel : children}
    </button>
  );
}
