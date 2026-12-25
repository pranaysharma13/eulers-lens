import type { ReactNode } from "react";
import { Formula } from "@/components/Formula";
import { cssVar, type PaletteName } from "@/lib/palette";
import { curveAt, endTime, eulerAt, missOf, num, slopeAt, stepText, type SlopeState } from "./math";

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

export function Readouts({ state }: { state: SlopeState }) {
  const { field, starts, clock, euler, probe } = state;
  const tea = field === "tea";
  const unit = tea ? " °C" : "";
  const at = (t: number) => (tea ? `at minute ${num(t)}` : `at t = ${num(t)}`);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        {probe ? (
          <Row label={tea ? `slope at ${num(probe[1])} °C, per minute` : `slope at (${num(probe[0])}, ${num(probe[1])})`} color="slope" testId="ro-slope">
            {slopeAt(field, probe).full}
            {unit}
          </Row>
        ) : euler ? (
          <>
            <Row label={tea ? "one step, in minutes" : "one step"} color="input" testId="ro-step">
              = {stepText(state)}
            </Row>
            <Row label={`Euler ${at(endTime(state))}`} color="secant" testId="ro-euler">
              {eulerAt(state, state.n).full}
              {unit}
            </Row>
            <Row label={`true value ${at(endTime(state))}`} color="curve" testId="ro-true">
              {curveAt(field, starts[0], endTime(state)).full}
              {unit}
            </Row>
            <Row label="true value minus Euler" testId="ro-miss">
              {missOf(state).full}
              {unit}
            </Row>
          </>
        ) : (
          starts.map((p, i) => {
            const v = curveAt(field, p, clock);
            return (
              <Row key={i} label={`from (${num(p[0])}, ${num(p[1])}), ${at(clock)}`} color="output" testId={`ro-curve-${i}`}>
                {v.full}
                {unit}
              </Row>
            );
          })
        )}
      </dl>
      <div className="overflow-x-auto">
        <Formula tex={(c) => (tea ? `${c("slope", "T'")} = -0.1\\,(${c("output", "T")} - 20)` : `${c("slope", "y'")} = ${{ t: c("input", "t"), y: c("output", "y"), ty: `${c("input", "t")} - ${c("output", "y")}` }[field as "t" | "y" | "ty"]}`)} />
      </div>
    </section>
  );
}
