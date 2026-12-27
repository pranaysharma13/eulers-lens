import type { ReactNode } from "react";
import { cssVar, type PaletteName } from "@/lib/palette";
import { FRAMES, equation, filled, show, solutionText, solve, verdict, weigh, type EqState } from "./math";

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

/** Says so when the crossing point is outside the picture of the lines. */
function where(s: EqState): string | null {
  const sol = solve(s);
  if (sol.kind !== "one") return null;
  const { x, y } = FRAMES.wide;
  const at = sol.x.value;
  const height = s.a * at + s.b;
  return at > x[0] && at < x[1] && height > y[0] && height < y[1] ? null : "The two lines cross outside this picture.";
}

export function Readouts({ state }: { state: EqState }) {
  const w = weigh(state);
  const sol = solve(state);
  const note =
    sol.kind === "none"
      ? "The same number of boxes on each side, but different weights: the difference never changes."
      : sol.kind === "every"
        ? "Both sides are the same, so every weight for x works."
        : (where(state) ?? "The lines cross at the solution.");
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="Equation" testId="ro-equation">{equation(state)}</Row>
        <Row label="Trying x" color="input" testId="ro-x">{show(w.x)}</Row>
        <Row label="Left side" color="area" testId="ro-left">{filled(state.a, state.b, w.x)}</Row>
        <Row label="Right side" color="output" testId="ro-right">{filled(state.c, state.d, w.x)}</Row>
        <Row label="Solution" testId="ro-solution">{solutionText(state)}</Row>
      </dl>
      <p data-testid="ro-verdict">{verdict(state)}</p>
      <p className="text-muted" data-testid="ro-note">{note}</p>
    </section>
  );
}
