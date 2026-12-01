import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

interface NavItemProps {
  to: string;
  children: ReactNode;
  leading?: ReactNode;
  count?: number;
  end?: boolean;
}

export function NavItem({ to, children, leading, count, end }: NavItemProps) {
  return (
    <NavLink className="nav-item" to={to} end={end}>
      {leading}
      {children}
      {count !== undefined && <span className="nav-item__count">{count}</span>}
    </NavLink>
  );
}
