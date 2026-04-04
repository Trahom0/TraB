import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="text-center py-12 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border)]">
      <div className="w-16 h-16 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] flex items-center justify-center mx-auto mb-4">
        <Icon className="w-8 h-8 text-[var(--color-text-muted)]" />
      </div>
      <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-1">{title}</h3>
      {description && <p className="text-[var(--color-text-secondary)] mb-4">{description}</p>}
      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 rounded-full bg-[var(--color-success)] text-white text-sm font-medium hover:bg-[var(--color-primary-dark)] transition-all duration-200"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
