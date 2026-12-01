import type { ReactNode } from "react";
import { Icon } from "../atoms";

export function Alert({ children }: { children: ReactNode }) {
  return (
    <div className="alert alert--error" role="alert">
      <Icon name="alert" />
      <span>{children}</span>
    </div>
  );
}
