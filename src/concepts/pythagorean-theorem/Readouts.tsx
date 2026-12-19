import { Formula } from "@/components/Formula";
import { fmt, texNum } from "@/lib/format";
import { scaledTex, scaledText } from "@/lib/math/exact";
import { decimal4, distance, hund, hypotenuse, type PyState } from "./math";

/** a² as exact TeX from hundredths: a = A/100, so a² = A²/10^4. */
const sqTex = (x: number) => scaledTex(hund(x) ** 2, 4);
const cTex = (t: { tex: string }) => (t.tex.startsWith("\\approx") ? `c ${t.tex}` : `c = ${t.tex}`);

export function Readouts({ state }: { state: PyState }) {
  if (state.mode === "distance") {
    const d = distance(state.p, state.q);
    const [x1, y1] = state.p;
    const [x2, y2] = state.q;
    return (
      <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
        <p data-testid="ro-points">
          P = ({fmt(x1).text}, {fmt(y1).text}), Q = ({fmt(x2).text}, {fmt(y2).text})
        </p>
        <div className="overflow-x-auto" data-testid="ro-distance">
          <Formula display tex={(c) => `d = \\sqrt{${c("input", "\\Delta x")}^2 + ${c("output", "\\Delta y")}^2}`} />
          <Formula
            display
            tex={(c) => `d = \\sqrt{${c("input", texNum(Math.abs(d.dx)))}^2 + ${c("output", texNum(Math.abs(d.dy)))}^2} = \\sqrt{${scaledTex(d.sumN, 4)}}${d.d.exact ? ` = ${c("area", d.d.tex)}` : ` \\approx ${c("area", decimal4(d.d.value).replace("−", "-"))}`}`}
          />
        </div>
        {d.dx === 0 && d.dy === 0 && <p>P and Q are the same point, so the distance is 0.</p>}
      </section>
    );
  }

  const { a, b, C } = state;
  const h = hypotenuse(a, b, C);
  const sTex = scaledTex(hund(a + b) ** 2, 4);
  const triTex = scaledTex(2 * hund(a) * hund(b), 4); // 4 · ab/2 = 2ab
  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <p data-testid="ro-legs">
        a = {fmt(a).text}, b = {fmt(b).text}
        {state.mode === "triangle" ? `, angle C = ${C}°` : ""}
      </p>
      {state.mode === "proof" ? (
        <div className="overflow-x-auto" data-testid="ro-proof">
          <Formula display tex={(c) => `(a+b)^2 = 4\\cdot\\tfrac{ab}{2} + ${c("area", "c^2")}`} />
          <Formula display tex={(c) => `${sTex} = ${triTex} + ${c("area", scaledTex(hund(a) ** 2 + hund(b) ** 2, 4))}`} />
          <p className="text-xs text-muted">
            Big square minus the four triangles: {scaledText(hund(a + b) ** 2, 4)} − {scaledText(2 * hund(a) * hund(b), 4)} = {scaledText(hund(a) ** 2 + hund(b) ** 2, 4)}, which is{" "}
            {state.t === 1 ? "a² + b² in this arrangement" : state.t === 0 ? "c² in this arrangement" : "the same in every arrangement"}.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto" data-testid="ro-sum">
            <Formula tex={(c) => `${c("input", "a^2")} + ${c("output", "b^2")} = ${c("input", sqTex(a))} + ${c("output", sqTex(b))} = ${scaledTex(hund(a) ** 2 + hund(b) ** 2, 4)}`} />
          </div>
          {C === 90 ? (
            <div className="overflow-x-auto" data-testid="ro-c">
              <Formula tex={(c) => `${c("area", "c^2")} = ${c("input", "a^2")} + ${c("output", "b^2")} = ${c("area", h.c2Tex)}`} />
              <Formula tex={(c) => c("area", cTex(h.c))} />
            </div>
          ) : (
            <div className="overflow-x-auto" data-testid="ro-c">
              <Formula tex={(c) => `${c("area", "c^2")} = ${c("input", "a^2")} + ${c("output", "b^2")} - 2ab\\cos C`} />
              <Formula tex={(c) => `\\cos ${C}^\\circ ${h.cosTex.startsWith("\\approx") ? h.cosTex : `= ${h.cosTex}`},\\quad ${c("area", "c^2")} ${h.c2Tex.startsWith("\\approx") ? "" : "="} ${c("area", h.c2Tex)}`} />
              <Formula tex={(c) => c("area", cTex(h.c))} />
            </div>
          )}
          <p className="text-xs text-muted" data-testid="ro-compare">
            {h.compare === "=" ? "A right angle: c² equals a² + b² exactly." : h.compare === "<" ? `C < 90°, so c² is less than a² + b² = ${h.sumText}.` : `C > 90°, so c² is more than a² + b² = ${h.sumText}.`}
          </p>
        </>
      )}
    </section>
  );
}
