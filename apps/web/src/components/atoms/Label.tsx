import type { LabelHTMLAttributes } from "react";
import { cx } from "../../lib/cx";

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  optional?: boolean;
}

export function Label({ optional, className, children, ...rest }: LabelProps) {
  return (
    <label className={cx("label", className)} {...rest}>
      {children}
      {optional && <span className="label__opt"> (opcional)</span>}
    </label>
  );
}
