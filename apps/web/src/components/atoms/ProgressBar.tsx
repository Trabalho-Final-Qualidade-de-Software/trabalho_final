import type { CSSProperties } from "react";

interface ProgressBarProps {
  value: number;
  label: string;
  color?: string;
}

export function ProgressBar({ value, label, color }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const style = {
    "--value": `${clamped}%`,
    display: "block",
    ...(color ? { background: color } : {}),
  } as CSSProperties;
  return (
    <span
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span className="progress__bar" style={style} />
    </span>
  );
}
