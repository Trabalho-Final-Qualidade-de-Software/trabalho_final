import type { CSSProperties, InputHTMLAttributes } from "react";
import { CATEGORY_COLOR_LABEL, CATEGORY_COLOR_TOKEN } from "../../lib/format";
import type { CategoryColor } from "../../types/api";

interface SwatchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "color"> {
  color: CategoryColor;
}

export function Swatch({ color, ...rest }: SwatchProps) {
  return (
    <input
      type="radio"
      className="swatch"
      value={color}
      aria-label={CATEGORY_COLOR_LABEL[color]}
      style={{ "--swatch": CATEGORY_COLOR_TOKEN[color] } as CSSProperties}
      {...rest}
    />
  );
}
