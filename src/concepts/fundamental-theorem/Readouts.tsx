import { Formula, type ColorFn } from "@/components/Formula";
import { Readout } from "@/components/Readout";
import { fmt, rel, texNum, texRel } from "@/lib/format";
import { FTC_FUNCTIONS, SLOPE_H, accum, deltaA, slopeOfA, type FtcState } from "./math";

/** Part 1, color-linked: the slope of A (slope) is f(x) (output). */
export const part1Tex = (c: ColorFn) => `${c("slope", "A'(x)")} = ${c("output", "f(x)")}`;

/** Part 2, color-linked: the area (area) equals F(b) − F(a). */
export const part2Tex = (c: ColorFn) =>
  `${c("area", "\\int_a^b")} ${c("output", "f(x)")}\\,${c("input", "dx")} = F(b) - F(a)`;

export function Readouts({ state }: { state: FtcState }) {
  const spec = FTC_FUNCTIONS[state.fn];
  const { a, x, dx } = state;
  const fx = spec.f(x);
  const A = accum(state.fn, a, x);
  const dA = deltaA(state.fn, a, x, dx);
  const approx = fx * dx;
  const ratio = dA / dx;
  const slope = slopeOfA(state.fn, a, x);

  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4" data-testid="readouts">
      <p className="text-sm">
        <Formula tex={`f(x) = ${spec.tex}, \\quad F(x) = ${spec.Ftex}`} />
      </p>
      <dl className="divide-y divide-border">
        <Readout label="a (start)" value={a} color="input" testId="ro-a" />
        <Readout label="x" value={x} color="input" testId="ro-x" />
        <Readout label="A(x) = F(x) − F(a)" value={A} color="area" testId="ro-A" />
        <Readout label="slope of A at x (numerical)" value={slope} color="slope" estimate testId="ro-slope" />
        <Readout label="f(x)" value={fx} color="output" testId="ro-fx" />
      </dl>
      {state.showStack && (
        <dl className="rounded-md bg-bg px-3 py-2" data-testid="ro-stack">
          <Readout label="F(x) + C" value={spec.F(x) + state.C} color="secant" testId="ro-FC" />
          <Readout label="(F(x) + C) − (F(a) + C)" value={A} color="area" testId="ro-FCdiff" />
        </dl>
      )}
      <p className="text-xs text-muted" data-testid="ro-slope-note">
        The slope of A is estimated from A alone by a central difference, (A(x + h) − A(x − h)) / 2h with h = {SLOPE_H}, so it is
        always shown with ≈. It agrees closely with f(x), as A′(x) = f(x) predicts.
      </p>
      <div className="text-sm" data-testid="ro-A-tex">
        <Formula
          display
          tex={(c) =>
            // Substituted numbers are shown rounded when needed, so the sign covers a and x too.
            `${c("area", `A(${texNum(x)})`)} = \\int_{${texNum(a)}}^{${texNum(x)}} ${c("output", "f(t)")}\\,dt = F(${texNum(x)}) - F(${texNum(a)}) ${texRel(A, a, x)} ${c("area", texNum(A))}`
          }
        />
      </div>
      {state.showStrip && (
        <div className="rounded-md bg-bg px-3 py-2" data-testid="ro-strip">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Thin strip [x, x + Δx]</p>
          <dl className="divide-y divide-border">
            <Readout label="Δx" value={dx} color="input" testId="ro-dx" />
            <Readout label="ΔA = A(x + Δx) − A(x)" value={dA} color="area" testId="ro-dA" />
            <Readout label="f(x)·Δx (approximation of ΔA)" value={approx} color="output" testId="ro-fdx" />
            <Readout label="ΔA / Δx" value={ratio} testId="ro-ratio" />
          </dl>
          <p className="mt-1 text-xs text-muted">
            ΔA ≈ f(x)·Δx is an approximation: the strip&rsquo;s top is curved. As Δx → 0, ΔA/Δx → f(x) {rel(fx)} {fmt(fx).text}.
          </p>
        </div>
      )}
      <Formula display tex={part1Tex} />
      <Formula display tex={part2Tex} />
      <p className="text-xs text-muted">Part 2 holds for any antiderivative F of f (any F with F′ = f).</p>
      <p className="text-xs text-muted">≈ marks a value rounded to 4 significant figures.</p>
    </section>
  );
}
