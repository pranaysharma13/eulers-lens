import type { ReactNode } from "react";
import { cssVar, type PaletteName } from "@/lib/palette";
import { combine, fromRoot, fullText, gridOf, over, working, type FracState } from "./math";

function Row({ label, color, testId, children }: { label: string; color?: PaletteName; testId: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/70 py-1.5 last:border-b-0">
      <dt className="text-muted" style={color ? { color: cssVar(color) } : undefined}>
        {label}
      </dt>
      <dd className="text-right font-mono font-medium tabular-nums" data-testid={testId}>
        {children}
      </dd>
    </div>
  );
}

export function Readouts({ state }: { state: FracState }) {
  const { op, p, q, root } = state;
  const D = gridOf(op, p, q);
  const r = combine(op, p, q);
  return (
    <section aria-label="Readouts" className="rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="First" color="input" testId="ro-p">{fullText(p)}</Row>
        <Row label="Second" color="vector" testId="ro-q">{fullText(q)}</Row>
        {op !== "mul" && <Row label="On a shared grid" testId="ro-shared">{D === 1 ? "whole numbers" : `${over(p, D)} and ${over(q, D)}`}</Row>}
        <Row label={op === "cmp" ? "Compared" : "Step by step"} testId="ro-working">{working(op, p, q)}</Row>
        {op !== "cmp" && <Row label="Result" color="output" testId="ro-result">{r.full}</Row>}
        {root && (
          <>
            <Row label="First to √2" color="area" testId="ro-root-p">{fromRoot(p)}</Row>
            <Row label="Second to √2" color="area" testId="ro-root-q">{fromRoot(q)}</Row>
          </>
        )}
      </dl>
    </section>
  );
}
