import type { ReactNode } from "react";
import { cx } from "../../lib/cx";

interface AppLayoutProps {
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
  narrow?: boolean;
}

export function AppLayout({ sidebar, header, children, narrow }: AppLayoutProps) {
  return (
    <div className="app-layout">
      {sidebar}
      <div className="app-layout__main">
        {header}
        <main className={cx("app-layout__content", narrow && "app-layout__content--narrow")}>{children}</main>
      </div>
    </div>
  );
}
