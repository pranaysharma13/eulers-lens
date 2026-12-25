import type { ReactNode } from "react";
import { Formula } from "@/components/Formula";
import { cssVar, type PaletteName } from "@/lib/palette";
import { cancels, frequencyText, heightOf, num, sumAt, sumHeight, timeText, wave1, wave2, type SineState } from "./math";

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

export function Readouts({ state }: { state: SineState }) {
  const { t, A, c, T, second, T2 } = state;
  const [a, b] = [wave1(state), wave2(state)];
  const sum = sumHeight(a, b);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="lowest and highest point" color="vector" testId="ro-range">
          {num(c - A)} m, {num(c + A)} m
        </Row>
        <Row label="frequency 1/T, turns per minute" color="input" testId="ro-frequency">{frequencyText(T)}</Row>
        <Row label={`height at ${timeText(t)}`} color="output" testId="ro-height">{heightOf(a, c, t).text} m</Row>
        {second !== "off" && <Row label="second frequency" color="basisI" testId="ro-frequency2">{frequencyText(T2)}</Row>}
        {second === "compare" && <Row label="second height" color="basisI" testId="ro-height2">{heightOf(b, c, t).text} m</Row>}
        {second === "add" && (
          <>
            <Row label="center line plus both waves" testId="ro-sum">{sumAt(state, t).text} m</Row>
            <Row label="amplitude of the sum" testId="ro-sum-height">{cancels(state) ? "= 0, a flat line" : sum ? `${sum.text} m` : "changes over time"}</Row>
          </>
        )}
      </dl>
      <div className="overflow-x-auto">
        <Formula tex={(k) => `${k("output", "h(t)")} = ${k("curve", "c")} + ${k("vector", "A")}\\sin\\!\\left(2\\pi\\,\\frac{t - ${k("area", "t_0")}}{${k("input", "T")}}\\right)`} />
      </div>
    </section>
  );
}
