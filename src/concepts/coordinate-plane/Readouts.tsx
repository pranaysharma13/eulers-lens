import { Formula } from "@/components/Formula";
import { fmt, texNum } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import { scaledTex, toScaled } from "@/lib/math/exact";
import { midpointText, placeText, reflectO, reflectX, reflectY, samePoint, type CoordState, type Vec } from "./math";

const pairTex = ([x, y]: Vec) => `(${texNum(x)},\\ ${texNum(y)})`;
/** "a + b", with b in parentheses when it is negative. */
const plus = (a: number, b: number) => `${texNum(a)} + ${b < 0 ? `(${texNum(b)})` : texNum(b)}`;
/** A grid value (hundredths) as exact TeX. */
const exactTex = (v: number) => {
  const k = toScaled(v);
  return k === null ? texNum(v) : scaledTex(k, 2);
};

export function Readouts({ state }: { state: CoordState }) {
  const { p, q } = state;
  const mid = midpointText(p, q);
  const onTarget = samePoint(p, state.target);

  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div data-testid="ro-p">
        <Formula tex={(k) => `P = (${k("input", exactTex(p[0]))},\\ ${k("output", exactTex(p[1]))})`} />
        <span className="text-xs text-muted">
          {" "}
          (<span style={{ color: cssVar("input") }}>x</span> right, <span style={{ color: cssVar("output") }}>y</span> up)
        </span>
      </div>
      <p data-testid="ro-place">P is {placeText(p)}.</p>

      {state.showReflections && (
        <div className="flex flex-col gap-1" data-testid="ro-reflect">
          <Formula tex={`\\text{across the x-axis: } (x,\\ -y) = ${pairTex(reflectX(p))}`} />
          <Formula tex={`\\text{across the y-axis: } (-x,\\ y) = ${pairTex(reflectY(p))}`} />
          <Formula tex={`\\text{through the origin: } (-x,\\ -y) = ${pairTex(reflectO(p))}`} />
        </div>
      )}

      {state.showQ && (
        <div data-testid="ro-q">
          <Formula tex={(k) => `${k("vector", "Q")} = ${k("vector", pairTex(q))}`} />
          <span className="text-xs text-muted">: Q is {placeText(q)}</span>
        </div>
      )}

      {state.showQ && state.showMidpoint && mid && (
        <div className="overflow-x-auto" data-testid="ro-mid">
          <Formula
            display
            tex={(k) =>
              `${k("area", "M")} = \\left(\\tfrac{x_1 + x_2}{2},\\ \\tfrac{y_1 + y_2}{2}\\right) = \\left(\\tfrac{${plus(p[0], q[0])}}{2},\\ \\tfrac{${plus(p[1], q[1])}}{2}\\right) = ${k("area", `(${mid[0]},\\ ${mid[1]})`.replace(/−/g, "-"))}`
            }
          />
          <p className="text-xs text-muted">The midpoint averages the x&rsquo;s and averages the y&rsquo;s.</p>
        </div>
      )}

      {state.showTarget && (
        <p data-testid="ro-target" className={onTarget ? "font-medium" : undefined}>
          {onTarget ? "✓ P is exactly on the target " : "Target: "}({fmt(state.target[0]).text}, {fmt(state.target[1]).text})
          {onTarget ? "." : ". Not there yet."}
        </p>
      )}
    </section>
  );
}
