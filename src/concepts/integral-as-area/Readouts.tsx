import { Formula, type ColorFn } from "@/components/Formula";
import { Readout } from "@/components/Readout";
import { fmt, rel, texNum, texRel } from "@/lib/format";
import { INT_FUNCTIONS, RULES, averageOf, boundSymbol, boxOf, dxOf, errorsOf, exactIntegral, isDefaultInterval, riemannSum, type IntegralState } from "./math";

/** The definition, color-linked: Δx and dx (input), f (output), the integral (area). */
export const limitDefinitionTex = (c: ColorFn) =>
  `${c("area", "\\int_a^b")} ${c("output", "f(x)")}\\,${c("input", "dx")} = \\lim_{n \\to \\infty} \\sum_{i=1}^{n} ${c("output", "f(x_i^*)")}\\,${c("input", "\\Delta x")}`;

/** A bound as text, with π shown exactly. */
export function boundText(x: number): string {
  const sym = boundSymbol(x);
  if (sym) return `= ${sym.text} ${rel(x)} ${fmt(x).text}`;
  return `${rel(x)} ${fmt(x).text}`;
}

/** TeX for an exact integral: symbolic on the default interval, otherwise F(b) − F(a) with ≈ when rounded. */
export function exactTex(s: IntegralState, c: ColorFn): string {
  const spec = INT_FUNCTIONS[s.fn];
  const v = exactIntegral(s.fn, s.a, s.b);
  const t = (x: number) => boundSymbol(x)?.tex ?? texNum(x);
  const lhs = `${c("area", `\\int_{${t(s.a)}}^{${t(s.b)}}`)} ${c("output", "f(x)")}\\,${c("input", "dx")}`;
  const sub = `F(${t(s.b)}) - F(${t(s.a)})`;
  if (isDefaultInterval(s)) {
    const sym = spec.exactTex;
    const symIsDecimal = sym === texNum(v);
    return `${lhs} = ${sub} = ${c("area", sym)}${symIsDecimal ? "" : ` ${texRel(v)} ${texNum(v)}`}`;
  }
  const rounded = [s.a, s.b].some((x) => !boundSymbol(x) && fmt(x).approx);
  return `${lhs} = ${sub} ${rounded ? "\\approx" : texRel(v)} ${c("area", texNum(v))}`;
}

export function Readouts({ state }: { state: IntegralState }) {
  const spec = INT_FUNCTIONS[state.fn];
  const { a, b, n, rule } = state;
  const dx = dxOf(a, b, n);
  const sum = riemannSum(state.fn, a, b, n, rule);
  const exact = exactIntegral(state.fn, a, b);
  const { two, factor } = errorsOf(state);
  const average = averageOf(state.fn, a, b);
  const ruleLabel = RULES.find((r) => r.id === rule)?.label ?? rule;

  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4" data-testid="readouts">
      <p className="text-sm">
        <Formula tex={`f(x) = ${spec.tex}`} />
      </p>
      <p className="text-sm" data-testid="ro-bounds">
        a {boundText(a)}, b {boundText(b)}
      </p>
      <dl className="divide-y divide-border">
        <Readout label={rule === "trap" ? "n (trapezoids)" : "n (rectangles)"} value={n} testId="ro-n" />
        <Readout label="Δx = (b − a)/n" value={dx} color="input" testId="ro-dx" />
        <Readout label={rule === "trap" ? "Trapezoid sum" : `${ruleLabel} sum Σ f(xᵢ*)·Δx`} value={sum} color="output" testId="ro-sum" />
        <Readout label="exact integral" value={exact} color="area" testId="ro-exact" />
        <Readout label="error = sum − exact" value={sum - exact} testId="ro-error" />
        <Readout label={`error with 2n = ${2 * n}`} value={two} testId="ro-error2" />
        {factor !== null && <Readout label="times smaller with 2n" value={factor} testId="ro-factor" />}
        <Readout label="average height = exact ÷ (b − a)" value={average} testId="ro-average" />
        {state.showBox && <Readout label="box area" value={boxOf(state.fn, a, b).area} testId="ro-box" />}
      </dl>
      <p className="text-xs text-muted">
        Twice as many strips usually leave about a quarter of the error for midpoints and trapezoids. For left and right ends it is about half, if f(a)
        and f(b) differ. If f(a) = f(b), the left, right and trapezoid sums are all the same.
      </p>
      <div className="text-sm" data-testid="ro-exact-tex">
        <Formula display tex={`F(x) = ${spec.Ftex}`} />
        <Formula display tex={(c) => exactTex(state, c)} />
      </div>
      <Formula display tex={limitDefinitionTex} />
      <p className="text-xs text-muted">
        Area below the x-axis counts as negative. The exact value comes from an antiderivative F, as F(b) − F(a). ≈ marks a rounded
        value.
      </p>
    </section>
  );
}
