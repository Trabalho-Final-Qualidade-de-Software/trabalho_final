import type { ReactNode } from "react";

interface PageHeaderProps {
  title: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, actions }: PageHeaderProps) {
  return (
    <header className="page-header">
      {typeof title === "string" ? <span className="page-header__title">{title}</span> : title}
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}

export function PageIntro({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <div className="page-intro">
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}
