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
  testId?: string;
}

/** "label = value", or "label ≈ value" when the shown value is rounded. */
export function Readout({ label, value, color, sig, suffix, testId }: ReadoutProps) {
  const f = fmt(value, sig);
  return (
    <div className="flex items-baseline justify-between gap-3 py-0.5 text-sm">
      <dt className="text-muted" style={color ? { color: cssVar(color) } : undefined}>
        {label}
      </dt>
      <dd className="font-mono tabular-nums" data-testid={testId} data-value={value}>
        {suffix}
        <span aria-label={f.approx ? "approximately" : "equals"}>{f.approx ? " ≈ " : " = "}</span>
        {f.text}
      </dd>
    </div>
  );
}
