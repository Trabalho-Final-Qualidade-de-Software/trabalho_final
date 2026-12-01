import { forwardRef, type SelectHTMLAttributes } from "react";
import { cx } from "../../lib/cx";

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  size?: "md" | "sm";
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { size = "md", className, children, ...rest },
  ref,
) {
  return (
    <select ref={ref} className={cx("select", size === "sm" && "select--sm", className)} {...rest}>
      {children}
    </select>
  );
});
