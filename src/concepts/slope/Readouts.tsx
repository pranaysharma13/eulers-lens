import { Formula } from "@/components/Formula";
import { fmt, texNum } from "@/lib/format";
import { dec, equation, mbFractions, twoPoints, type SlopeState, type Vec } from "./math";

const pairTex = ([x, y]: Vec) => `(${dec(x).tex},\\ ${dec(y).tex})`;
/** "a − b" in TeX, with b in parentheses when negative. */
const minus = (a: number, b: number) => `${dec(a).tex} - ${b < 0 ? `(${dec(b).tex})` : dec(b).tex}`;
const paren = (v: number) => (v < 0 ? `(${dec(v).tex})` : dec(v).tex);

export function Readouts({ state }: { state: SlopeState }) {
  if (state.mode === "mb") {
    const { m, b } = mbFractions(state);
    const eq = equation(m, b);
    return (
      <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
        <div className="overflow-x-auto" data-testid="ro-eq">
          <Formula display tex={(k) => `y = ${k("slope", "m")}x + ${k("output", "b")}`} />
          <Formula display tex={eq.tex} />
        </div>
        <p data-testid="ro-m">
          <Formula tex={(k) => `${k("slope", "m")} = ${k("slope", texNum(state.m))}`} />: for each step of 1 to the right, the line goes{" "}
          {state.m >= 0 ? "up" : "down"} by {fmt(Math.abs(state.m)).text}.
        </p>
        <p data-testid="ro-b">
          <Formula tex={(k) => `${k("output", "b")} = ${k("output", texNum(state.b))}`} />: the line crosses the y-axis at (0, {fmt(state.b).text}).
        </p>
      </section>
    );
  }

  const { p1, p2 } = state;
  const tp = twoPoints(p1, p2);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div data-testid="ro-points">
        <Formula tex={`P_1 = ${pairTex(p1)},\\quad P_2 = ${pairTex(p2)}`} />
      </div>
      {tp.kind === "same" ? (
        <p data-testid="ro-same">P₁ = P₂: one point doesn&rsquo;t fix a line, so there is no slope. Move one of the points.</p>
      ) : (
        <>
          <div className="overflow-x-auto" data-testid="ro-rise">
            <Formula tex={(k) => `${k("output", "\\text{rise}")} = y_2 - y_1 = ${minus(p2[1], p1[1])} = ${k("output", dec(p2[1] - p1[1]).tex)}`} />
          </div>
          <div className="overflow-x-auto" data-testid="ro-run">
            <Formula tex={(k) => `${k("input", "\\text{run}")} = x_2 - x_1 = ${minus(p2[0], p1[0])} = ${k("input", dec(p2[0] - p1[0]).tex)}`} />
          </div>
        </>
      )}
      {tp.kind === "vertical" && (
        <p data-testid="ro-undefined">
          The run is 0, and you can&rsquo;t divide by 0, so the slope is <strong>undefined</strong>. This is a vertical line, x ={" "}
          {dec(tp.x).text}.
        </p>
      )}
      {tp.kind === "line" && (
        <>
          <div className="overflow-x-auto" data-testid="ro-m">
            <Formula
              tex={(k) => {
                const raw = `\\dfrac{${dec(tp.rise).tex}}{${dec(tp.run).tex}}`;
                const same = tp.m.den !== 1 && dec(tp.rise).tex === String(tp.m.num) && dec(tp.run).tex === String(tp.m.den);
                return `${k("slope", "m")} = \\dfrac{${k("output", "\\text{rise}")}}{${k("input", "\\text{run}")}} = ${same ? "" : `${raw} = `}${k("slope", tp.m.fullTex.replace(/\\frac/g, "\\dfrac"))}`;
              }}
            />
            <p className="text-xs text-muted">
              {tp.m.num > 0 ? "Positive: the line goes uphill." : tp.m.num < 0 ? "Negative: the line goes downhill." : "Zero: the line is horizontal."}
            </p>
          </div>
          {state.showEquation && (
            <div className="overflow-x-auto" data-testid="ro-b">
              <Formula tex={(k) => `${k("output", "b")} = y_1 - ${k("slope", "m")}\\,x_1 = ${dec(p1[1]).tex} - ${tp.m.num < 0 ? "\\left(" : ""}${k("slope", tp.m.tex.replace(/\\frac/g, "\\dfrac"))}${tp.m.num < 0 ? "\\right)" : ""} \\cdot ${paren(p1[0])} = ${k("output", tp.b.fullTex.replace(/\\frac/g, "\\dfrac"))}`} />
              <div data-testid="ro-eq">
                <Formula display tex={equation(tp.m, tp.b).tex} />
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
