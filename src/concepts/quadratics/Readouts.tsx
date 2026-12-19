import { Formula } from "@/components/Formula";
import { exactSqrt, scaledTex, scaledText } from "@/lib/math/exact";
import { hund, roots, standardForm, standardText, vertexForm, type QuadState } from "./math";

/** "(−3)" in TeX when negative, so substitutions read correctly. */
const par = (tex: string) => (tex.startsWith("-") ? `(${tex})` : tex);

export function Readouts({ state }: { state: QuadState }) {
  const sf = standardForm(state);
  const r = roots(state);
  const A = hund(state.a);
  const H = hund(state.h);
  const K = hund(state.k);
  const Dn = -4 * A * K; // D in 10^-4 units
  const cases = r.count === 2 ? "D > 0: two real roots" : r.count === 1 ? "D = 0: one real root" : "D < 0: no real roots";
  const sqrtD = Dn >= 0 ? exactSqrt(Dn, 2) : null;
  const sqrtDTex = sqrtD ? (sqrtD.exact ? sqrtD.simplifiedTex! : (sqrtD.simplifiedTex ?? sqrtD.radicalTex)) : "";
  const minusB = scaledTex(2 * A * H, 4);
  const twoA = scaledTex(2 * A, 2);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div className="overflow-x-auto" data-testid="ro-vertex-form">
        <Formula display tex={(c) => `y = ${c("slope", "a")}(x - ${c("input", "h")})^2 + ${c("output", "k")}`} />
        <Formula display tex={vertexForm(state).tex} />
      </div>
      <p data-testid="ro-vertex">
        Vertex (h, k) = ({scaledText(H, 2)}, {scaledText(K, 2)}); axis of symmetry x = {scaledText(H, 2)}; it {A > 0 ? "opens up" : "opens down"}.
      </p>
      {state.showStandard && (
        <div className="overflow-x-auto" data-testid="ro-standard">
          <Formula tex={standardText(state).tex} />
          <p className="text-xs text-muted">
            b = −2ah = {sf.b.text}, c = ah² + k = {sf.c.text}
          </p>
        </div>
      )}
      <div className="overflow-x-auto" data-testid="ro-discriminant">
        <Formula tex={(c) => `${c("limit", "D")} = b^2 - 4ac = -4${c("slope", "a")}${c("output", "k")} = -4 \\cdot ${par(sf.a.tex)} \\cdot ${par(scaledTex(K, 2))} = ${c("limit", sf.D.tex)}`} />
        <p className="text-xs text-muted">{cases}.</p>
      </div>
      <div className="overflow-x-auto" data-testid="ro-roots">
        {r.count === 0 ? (
          <p>No real roots: the parabola never meets the x-axis.</p>
        ) : r.count === 1 ? (
          <Formula tex={(c) => `${c("limit", "x")} = ${c("input", "h")} = ${c("limit", r.pmTex)}`} />
        ) : (
          <>
            <Formula tex={(c) => `${c("limit", "x")} = ${c("input", "h")} \\pm \\sqrt{-${c("output", "k")}/${c("slope", "a")}} = ${c("limit", r.pmTex)}`} />
            <p className="text-xs text-muted">
              x₁ = {r.each[0].text}, x₂ = {r.each[1].text}
            </p>
          </>
        )}
      </div>
      {state.showFormula && (
        <div className="overflow-x-auto" data-testid="ro-formula">
          {r.count === 0 ? (
            <Formula tex={(c) => `x = \\frac{-b \\pm \\sqrt{${c("limit", "D")}}}{2a}:\\ \\sqrt{${c("limit", sf.D.tex)}}\\ \\text{is not a real number}`} />
          ) : (
            <Formula
              display
              tex={(c) => `x = \\frac{-b \\pm \\sqrt{${c("limit", "D")}}}{2a} = \\frac{${minusB} \\pm \\sqrt{${c("limit", sf.D.tex)}}}{${twoA}}${sqrtD && sqrtD.exact ? ` = \\frac{${minusB} \\pm ${sqrtDTex}}{${twoA}}` : ""}`}
            />
          )}
        </div>
      )}
    </section>
  );
}
