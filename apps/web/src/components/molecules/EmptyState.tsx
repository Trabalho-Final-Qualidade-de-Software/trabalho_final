import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="empty" style={{ borderTop: "1px solid var(--color-border)" }}>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
