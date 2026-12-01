import { PRIORITY_LABEL, PRIORITY_LEVEL } from "../../lib/format";
import type { Priority } from "../../types/api";

export function PriorityIndicator({ priority }: { priority: Priority }) {
  return (
    <span className="prio" data-level={PRIORITY_LEVEL[priority]}>
      <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false">
        <rect x="1" y="8" width="3" height="5" rx="1" />
        <rect x="5.5" y="5" width="3" height="8" rx="1" />
        <rect x="10" y="2" width="3" height="11" rx="1" />
      </svg>
      {PRIORITY_LABEL[priority]}
    </span>
  );
}
