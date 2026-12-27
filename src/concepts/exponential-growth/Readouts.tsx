import type { ReactNode } from "react";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import { amount, compareBig, decimal, hundredths, lineAt, lineText, pace, product, stepsDone, topOf, valueAt, type GrowthState } from "./math";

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

export function Readouts({ state }: { state: GrowthState }) {
  const n = stepsDone(state);
  const v = valueAt(state, n);
  const now = amount(v);
  const percent = hundredths(state.factor) - 100;
  const shrinks = percent < 0;
  // A start of 100 makes the value a percentage.
  const all = amount(valueAt({ ...state, start: shrinks ? 100 : 1 }, n));
  const p = pace(state.factor);
  const steps = p && fmt(p.steps);
  const race = compareBig(v, lineAt(state, n));
  const top = amount(topOf(state));
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="Each step" color="vector" testId="ro-each">
          × {decimal(state.factor)} ({percent === 0 ? "no change" : `${percent > 0 ? "+" : "−"}${Math.abs(percent)}%`})
        </Row>
        <Row label={`After ${n} ${n === 1 ? "step" : "steps"}`} color="output" testId="ro-value">
          {product(state, n)} {now.rel} {now.text}
        </Row>
        <Row label="All steps together" testId="ro-all">
          {shrinks ? `${all.rel === "≈" ? "≈ " : ""}${all.text}% of the start` : `× ${all.rel === "≈" ? "≈ " : ""}${all.text}`}
        </Row>
        <Row label={p ? `The curve ${p.word} every` : "The curve"} testId="ro-pace">
          {p && steps ? `${p.rel === "≈" ? "≈ " : ""}${steps.text} ${p.steps === 1 ? "step" : "steps"}` : "stays flat"}
        </Row>
        {state.line > 0 && (
          <Row label="The straight line" color="area" testId="ro-line">
            {lineText(state, n)}
          </Row>
        )}
      </dl>
      {state.line > 0 && <p data-testid="ro-race">{race > 0 ? "Multiplying is ahead of the line here." : race < 0 ? "The line is ahead here." : "Both are the same here."}</p>}
      <p className="text-muted" data-testid="ro-top">
        The top of the picture is {top.text}. It jumps to the next round number when the bars or the line need more room.
      </p>
    </section>
  );
}
