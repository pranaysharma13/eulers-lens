import type { ReactNode } from "react";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";

interface ReadoutProps {
  label: ReactNode;
  value: number;
  color?: PaletteName;
  sig?: number;
  /** Extra text after the value, e.g. "= 2a". */
  suffix?: ReactNode;
  /** The value is itself an estimate (e.g. a numerical derivative): always shown with "≈". */
  estimate?: boolean;
  testId?: string;
}

/** "label = value", or "label ≈ value" when the shown value is rounded or is an estimate. */
export function Readout({ label, value, color, sig, suffix, estimate, testId }: ReadoutProps) {
  const f = fmt(value, sig);
  const approx = estimate || f.approx;
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/70 py-1.5 text-sm last:border-b-0">
      <dt className="text-muted" style={color ? { color: cssVar(color) } : undefined}>
        {label}
      </dt>
      <dd className="font-mono font-medium tabular-nums" data-testid={testId} data-value={value}>
        {suffix}
        <span aria-label={approx ? "approximately" : "equals"}>{approx ? " ≈ " : " = "}</span>
        {f.text}
      </dd>
    </div>
  );
}
