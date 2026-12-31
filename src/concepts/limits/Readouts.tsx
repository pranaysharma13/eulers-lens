import { Formula, type ColorFn } from "@/components/Formula";
import { Readout } from "@/components/Readout";
import { fmt, rel } from "@/lib/format";
import { LIM_FUNCTIONS, exactDelta, staysBeyond, type LimFnId, type LimitState } from "./math";

/** The limit statement for each function, color-linked: x (input), f(x) (output), L (limit). */
export function limitTex(fn: LimFnId, c: ColorFn): string {
  const s = LIM_FUNCTIONS[fn];
  const lim = (side = "") => `\\lim_{${c("input", "x")} \\to ${s.cTex}${side}}`;
  const fx = c("output", "f(x)");
  if (s.kind === "limit" || s.kind === "far") return `${lim()} ${fx} = ${c("limit", String(s.L))}`;
  if (s.kind === "jump")
    return `${lim("^-")} ${fx} = ${c("limit", "-1")}, \\quad ${lim("^+")} ${fx} = ${c("limit", "1")}`;
  return `${lim()} ${c("output", s.tex)} = \\infty`;
}

export function Readouts({ state }: { state: LimitState }) {
  const s = LIM_FUNCTIONS[state.fn];
  const { x, eps } = state;
  const fx = s.f(x);
  const dist = Math.abs(x - s.c);
  const delta = exactDelta(state.fn, eps);
  const e = fmt(eps).text;
  const far = s.kind === "far";

  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4" data-testid="readouts">
      <p className="text-sm">
        <Formula tex={`f(x) = ${s.tex}`} />
      </p>
      <dl className="divide-y divide-border">
        <Readout label="x" value={x} color="input" testId="ro-x" />
        {!far && <Readout label={`distance |x − ${s.c}|`} value={dist} testId="ro-dist" />}
        <Readout label="f(x)" value={fx} color="output" testId="ro-fx" />
        {far && <Readout label="distance |f(x) − 2|" value={Math.abs(fx - 2)} testId="ro-dist" />}
      </dl>
      <p className="text-sm" data-testid="ro-atc">
        {far ? "x runs on without end: " : `At x = ${s.c} itself: `}
        {s.atCText}.
      </p>
      <Formula display tex={(c) => limitTex(state.fn, c)} />
      <p className="text-sm" data-testid="ro-verdict">
        {s.kind === "limit" && (
          <>
            Both sides head to the same value, so the limit is L = {s.L}
            {s.valueAtC === null ? ", even though f is undefined at x = " + s.c : ""}.
          </>
        )}
        {far && <>The farther out you go, the closer f(x) stays to 2, so the limit as x → ∞ is 2. The line y = 2 is a horizontal asymptote.</>}
        {s.kind === "jump" && (
          <>The left side heads to −1 and the right side to 1. They disagree, so the limit does not exist, even though sgn(0) = 0.</>
        )}
        {s.kind === "infinite" && <>f(x) grows without bound as x → 0, so there is no finite limit (∞ is not a number).</>}
      </p>
      {state.showEpsDelta && (
        <div className="rounded-md bg-bg px-3 py-2 text-sm" data-testid="ro-epsdelta">
          {state.fn === "hole" && delta !== null && (
            <p>
              ε {rel(eps)} {e}, and δ = ε works exactly: f(x) = x + 1 for x ≠ 1, so if 0 &lt; |x − 1| &lt; δ, then |f(x) − 2| = |x − 1|
              &lt; ε. Right now |x − 1| {rel(dist)} {fmt(dist).text}, which is {dist < delta ? "inside" : "outside"} the window
              {dist < delta ? ", so (x, f(x)) is inside the band." : "."}
            </p>
          )}
          {state.fn === "sinc" && (
            <p>
              Band only (ε {rel(eps)} {e}). For every ε some δ keeps the graph inside the band near 0, but that δ has no simple exact
              formula, so none is drawn.
            </p>
          )}
          {state.fn === "sign" && (
            <p>
              No δ works for any ε ≤ 1 (here ε {rel(eps)} {e}). Just left of 0, f = −1, and just right, f = 1: both are 1 away from the
              best candidate L = 0, so they are outside the band. Any other L is more than 1 away from one side. The window uses δ =
              |x − 0|; dragging x closer shrinks it, but it never helps.
            </p>
          )}
          {far && (
            <p>
              ε {rel(eps)} {e}, and now the window is everything beyond x. Beyond x {rel(x)} {fmt(x).text}, the graph{" "}
              {staysBeyond(x, eps) ? "stays inside the band for good." : "is still outside the band somewhere."}
            </p>
          )}
          {state.fn === "blowup" && <p>There is no finite L, so there is no band to draw.</p>}
        </div>
      )}
      <p className="text-xs text-muted">≈ marks a value rounded to 4 significant figures.</p>
    </section>
  );
}
