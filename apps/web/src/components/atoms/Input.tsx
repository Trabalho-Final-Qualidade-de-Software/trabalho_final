import { forwardRef, type InputHTMLAttributes } from "react";
import { cx } from "../../lib/cx";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: "md" | "sm";
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = "md", className, ...rest },
  ref,
) {
  return <input ref={ref} className={cx("input", size === "sm" && "input--sm", className)} {...rest} />;
});
