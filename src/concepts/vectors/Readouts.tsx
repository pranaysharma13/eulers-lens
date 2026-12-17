import { Formula, type ColorFn } from "@/components/Formula";
import { fmt, rel, relOf, texNum, texRel } from "@/lib/format";
import { scaledText, toScaled } from "@/lib/math/exact";
import { add, scale } from "@/lib/math/linear2d";
import type { PaletteName } from "@/lib/palette";
import { ST_RANGE, combo, lengthOf, reaches, solve, type Vec, type VectorsState } from "./math";

const n = (x: number) => fmt(x).text;
/** A value that is a whole number of 10⁻⁴ (a product or cross product of hundredths), shown exactly. */
const exact4 = (x: number) => {
  const k = toScaled(x, 4);
  return k === null ? n(x) : scaledText(k, 4);
};

const pair = ([x, y]: Vec) => `(${texNum(x)},\\ ${texNum(y)})`;
const sq = (x: number) => (x < 0 ? `(${texNum(x)})^2` : `${texNum(x)}^2`);

/** |w| = √(x² + y²) = √r, then "= exact" or "≈ decimal" (and k√m when it simplifies). */
export function lengthTex(c: ColorFn, name: string, color: PaletteName, w: Vec): string {
  const L = lengthOf(w);
  const head = `${c(color, `|${name}|`)} = \\sqrt{${sq(w[0])} + ${sq(w[1])}} = ${L.radicalTex}`;
  if (L.exact) return `${head} = ${L.simplifiedTex}`;
  const simp = L.simplifiedTex ? ` = ${L.simplifiedTex}` : "";
  return `${head}${simp} \\approx ${texNum(L.value)}`;
}

/** Plain-text version for steps: "√25 = 5", "√5 ≈ 2.236", "√8 = 2√2 ≈ 2.828". */
export function lengthText(w: Vec): string {
  const L = lengthOf(w);
  if (L.exact) return `${L.radical} = ${L.simplified}`;
  return `${L.radical}${L.simplified ? ` = ${L.simplified}` : ""} ≈ ${n(L.value)}`;
}

export function Readouts({ state }: { state: VectorsState }) {
  const { u, v, c } = state;
  const showV = state.showSum || state.showCombo || state.showSpan;
  const cu = scale(c, u);
  const sum = add(u, v);
  const p = combo(state);
  const sol = solve(state);
  const hit = reaches(state);
  const gap = Math.hypot(p[0] - state.target[0], p[1] - state.target[1]);

  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div data-testid="ro-u">
        <Formula tex={(k) => `${k("basisI", "u")} = ${k("basisI", pair(u))}`} />
      </div>
      <div className="overflow-x-auto" data-testid="ro-len-u">
        <Formula tex={(k) => lengthTex(k, "u", "basisI", u)} />
      </div>
      {showV && (
        <>
          <div data-testid="ro-v">
            <Formula tex={(k) => `${k("basisJ", "v")} = ${k("basisJ", pair(v))}`} />
          </div>
          <div className="overflow-x-auto" data-testid="ro-len-v">
            <Formula tex={(k) => lengthTex(k, "v", "basisJ", v)} />
          </div>
        </>
      )}
      {state.showScaled && (
        <div className="overflow-x-auto" data-testid="ro-cu">
          <Formula
            tex={(k) =>
              `${texNum(c)}\\,${k("basisI", "u")} = (${texNum(c)} \\cdot ${texNum(u[0])},\\ ${texNum(c)} \\cdot ${texNum(u[1])}) ${texRel(cu[0], cu[1])} ${k("basisI", pair(cu))}`
            }
          />
          <p className="text-xs text-muted">
            {c > 0 ? "c > 0: same direction" : c < 0 ? "c < 0: the direction flips" : "c = 0: the zero vector"}
            {c !== 0 && `, length × ${n(Math.abs(c))}`}.
          </p>
        </div>
      )}
      {state.showSum && (
        <div className="overflow-x-auto" data-testid="ro-sum">
          <Formula
            tex={(k) =>
              `${k("basisI", "u")} + ${k("basisJ", "v")} = (${texNum(u[0])} + ${texNum(v[0])},\\ ${texNum(u[1])} + ${texNum(v[1])}) ${texRel(sum[0], sum[1])} ${k("vector", pair(sum))}`
            }
          />
        </div>
      )}
      {state.showCombo && (
        <div className="flex flex-col gap-1 rounded-md bg-bg px-3 py-2" data-testid="ro-combo">
          <div className="overflow-x-auto">
            <Formula
              tex={(k) =>
                `${texNum(state.s)}\\,${k("basisI", "u")} + ${texNum(state.t)}\\,${k("basisJ", "v")} ${texRel(state.s, state.t, p[0], p[1])} ${k("vector", pair(p))}`
              }
            />
          </div>
          <div>
            <Formula tex={(k) => `${k("point", "T")} = ${k("point", pair(state.target))}`} />
          </div>
          <p data-testid="ro-reached">
            {hit ? (
              <>✓ s·u + t·v reaches T exactly.</>
            ) : (
              <>
                Not there yet: the distance from s·u + t·v to T {rel(gap)} {n(gap)}.
              </>
            )}
          </p>
          <SolutionNote state={state} />
        </div>
      )}
      {state.showSpan && !state.showCombo && (
        <p data-testid="ro-span">
          {sol.kind === "unique"
            ? "u and v are not parallel, so their combinations fill the whole plane."
            : sol.kind === "origin"
              ? "u = v = 0: the only combination is the origin."
              : "u and v are parallel, so every combination lies on one line."}
        </p>
      )}
    </section>
  );
}

function SolutionNote({ state }: { state: VectorsState }) {
  const sol = solve(state);
  if (sol.kind === "unique") {
    const sF = fmt(sol.s);
    const tF = fmt(sol.t);
    const out = Math.max(Math.abs(sol.s), Math.abs(sol.t)) > ST_RANGE[1];
    return (
      <div data-testid="ro-solution">
        <p>Exact solution (Cramer&rsquo;s rule):</p>
        <p className="font-mono text-xs tabular-nums">
          s = det[T v] / det[u v] = {exact4(sol.detTV)} / {exact4(sol.detUV)} {relOf(sF)} {sF.text}
        </p>
        <p className="font-mono text-xs tabular-nums">
          t = det[u T] / det[u v] = {exact4(sol.detUT)} / {exact4(sol.detUV)} {relOf(tF)} {tF.text}
        </p>
        {out && <p className="text-xs text-muted">This is outside the slider range (−5 to 5), so Solve can&rsquo;t move the sliders there.</p>}
      </div>
    );
  }
  return (
    <p data-testid="ro-solution">
      {sol.kind === "line-off"
        ? "u and v are parallel, so s·u + t·v stays on one line. This target can’t be reached."
        : sol.kind === "line-on"
          ? "u and v are parallel and T is on their line, so T can be reached in infinitely many ways."
          : sol.reachable
            ? "u = v = 0, so the only reachable point is the origin, and T is the origin."
            : "u = v = 0, so the only reachable point is the origin. This target can’t be reached."}
    </p>
  );
}
