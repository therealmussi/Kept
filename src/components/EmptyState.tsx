import type { ReactNode } from 'react';

type EmptyStateProps = {
  illustration: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ illustration, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-12 text-center">
      <div className="h-24 w-24">{illustration}</div>
      <h2 className="font-heading text-xl font-semibold text-text-primary">{title}</h2>
      <p className="max-w-sm text-sm leading-relaxed text-text-secondary">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 min-h-[44px] rounded-button bg-primary px-5 py-2.5 text-sm font-semibold text-background shadow-button transition-colors hover:bg-primary-hover"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
