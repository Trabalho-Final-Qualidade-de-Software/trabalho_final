import { forwardRef, type InputHTMLAttributes } from "react";
import { cx } from "../../lib/cx";

export const Checkbox = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type">>(
  function Checkbox({ className, ...rest }, ref) {
    return <input ref={ref} type="checkbox" className={cx("checkbox", className)} {...rest} />;
  },
);
