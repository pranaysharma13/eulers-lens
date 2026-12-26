import type { ReactNode } from "react";
import { Formula } from "@/components/Formula";
import { cssVar, type PaletteName } from "@/lib/palette";
import { coordinate, factor, fateOf, gradientAt, heightShown, num, pointText, stepsDone, stepsText, walkTo, walkTo1, type DescentState } from "./math";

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

const FATE = {
  bottom: "already at the bottom",
  lands: "at the bottom after one step",
  arrives: "closer and closer to the bottom",
  bounces: "back and forth forever",
  climbs: "farther and farther away",
} as const;

export function Readouts({ state }: { state: DescentState }) {
  const { view, a, eta } = state;
  const k = stepsDone(state);
  const one = view === "one";
  const at = walkTo(state, k);
  const x = walkTo1(state, k);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label={`place after ${stepsText(k)}`} testId="ro-place">
          {one ? coordinate(x) : pointText(at)}
        </Row>
        <Row label="height there" testId="ro-height">
          {heightShown(state, k)}
        </Row>
        <Row label={one ? "slope there" : "gradient there"} color="vector" testId="ro-gradient">
          {one ? coordinate(2 * x) : pointText(gradientAt(a, at))}
        </Row>
        <Row label="each step multiplies x by" color="basisI" testId="ro-fx">
          {num(factor(eta, 1))}
        </Row>
        {!one && (
          <Row label="each step multiplies y by" color="basisJ" testId="ro-fy">
            {num(factor(eta, a))}
          </Row>
        )}
        <Row label="in the long run" testId="ro-fate">
          {FATE[fateOf(state)]}
        </Row>
      </dl>
      <div className="overflow-x-auto">
        <Formula tex={(c) => (one ? `x_{\\text{new}} = x - ${c("input", num(eta).replace("≈ ", ""))}\\cdot ${c("vector", "2x")}` : `(x, y)_{\\text{new}} = (x, y) - ${c("input", num(eta).replace("≈ ", ""))}\\cdot ${c("vector", `(2x, ${2 * a}y)`)}`)} />
      </div>
    </section>
  );
}
