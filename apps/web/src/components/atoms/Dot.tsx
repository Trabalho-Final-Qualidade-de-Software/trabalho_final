import type { CSSProperties } from "react";
import { CATEGORY_COLOR_TOKEN } from "../../lib/format";
import type { CategoryColor } from "../../types/api";

export function Dot({ color }: { color: CategoryColor }) {
  return (
    <span
      className="dot"
      aria-hidden="true"
      style={{ "--dot": CATEGORY_COLOR_TOKEN[color] } as CSSProperties}
    />
  );
}
