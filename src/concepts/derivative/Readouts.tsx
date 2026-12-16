import { Formula } from "@/components/Formula";
import { Readout } from "@/components/Readout";
import { fmt, texNum } from "@/lib/format";
import { FUNCTIONS, H_MIN, secantSlope, type DerivState } from "./math";

export function Readouts({ state }: { state: DerivState }) {
  const spec = FUNCTIONS[state.fn];
  const { a, h } = state;
  const fa = spec.f(a);
  const fah = spec.f(a + h);
  const m = secantSlope(state.fn, a, h);
  const d = spec.df(a);
  const dShown = fmt(d);
  // ≈ whenever a substituted or resulting number is rounded (e.g. a mid-animation).
  const aRounded = fmt(a).approx;
  const snapped = Math.abs(Math.abs(h) - H_MIN) < 1e-12;

  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4" data-testid="readouts">
      <p className="text-sm">
        <Formula tex={`f(x) = ${spec.tex}`} />
      </p>
      <dl className="divide-y divide-border">
        <Readout label="a" value={a} testId="ro-a" />
        <Readout label="h" value={h} color="input" testId="ro-h" />
        <Readout label="f(a)" value={fa} testId="ro-fa" />
        <Readout label="f(a + h)" value={fah} testId="ro-fah" />
        <Readout label="Δy = f(a + h) − f(a)" value={fah - fa} color="output" testId="ro-dy" />
        <Readout label="secant slope" value={m} color="secant" testId="ro-msec" />
        <Readout label="f′(a), exact" value={d} color="slope" testId="ro-df" />
      </dl>
      <Formula
        display
        tex={(c) =>
          `${c("secant", "m_{\\text{sec}}")} = \\frac{${c("output", "f(a+h)-f(a)")}}{${c("input", "h")}}`
        }
      />
      {state.showTangent && (
        <Formula
          display
          tex={(c) =>
            `${c("slope", "f'(a)")} = \\lim_{h\\to 0}\\frac{${c("output", "f(a+h)-f(a)")}}{${c("input", "h")}}`
          }
        />
      )}
      <p className="text-sm" data-testid="ro-exact">
        <Formula
          tex={(c) =>
            `${c("slope", "f'(a)")} = ${spec.dtexA} ${aRounded ? "\\approx" : "="} ${spec.dtexAt(texNum(a))} ${dShown.approx || aRounded ? "\\approx" : "="} ${texNum(d)}`
          }
        />
      </p>
      {snapped && (
        <p className="text-xs text-muted" data-testid="snap-note">
          h stops at ±{H_MIN}: at h = 0, P and Q would be the same point, and a secant needs two different points (the slope
          would be 0/0). The derivative is the <em>limit</em> as h → 0, not the value at h = 0.
        </p>
      )}
    </section>
  );
}
