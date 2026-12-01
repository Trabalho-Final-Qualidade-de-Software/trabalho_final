import type { ReactNode } from "react";
import { cx } from "../../lib/cx";

interface StatProps {
  label: string;
  value: ReactNode;
  footer?: ReactNode;
  tone?: "default" | "danger";
}

export function Stat({ label, value, footer, tone = "default" }: StatProps) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span className={cx("stat__value", tone === "danger" && "stat__value--danger")}>{value}</span>
      <span className="stat__foot">{footer}</span>
    </div>
  );
}
