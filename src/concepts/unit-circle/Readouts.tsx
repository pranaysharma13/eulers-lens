import { Formula } from "@/components/Formula";
import { decimal4, identityText, quadrant, radText, trig, type UCState } from "./math";

export function Readouts({ state }: { state: UCState }) {
  const t = trig(state.deg);
  const r = radText(state.deg);
  const eqTex = (tex: string) => (tex.startsWith("\\approx") ? tex : `= ${tex}`);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div className="overflow-x-auto" data-testid="ro-angle">
        <Formula tex={(c) => `${c("area", "\\theta")} = ${t.deg}^\\circ = ${c("area", r.tex)}\\ \\text{rad}${r.exact === "0" ? "" : ` \\approx ${decimal4(r.value)}`}`} />
        <p className="text-xs text-muted">Arc length walked on the unit circle: {r.full}. The point is {quadrant(t.deg)}.</p>
      </div>
      <div className="overflow-x-auto" data-testid="ro-cos">
        <Formula tex={(c) => `${c("input", "\\cos\\theta")} ${eqTex(t.cos.tex)}`} />
      </div>
      <div className="overflow-x-auto" data-testid="ro-sin">
        <Formula tex={(c) => `${c("output", "\\sin\\theta")} ${eqTex(t.sin.tex)}`} />
      </div>
      <div className="overflow-x-auto" data-testid="ro-tan">
        {t.tan === "undefined" ? (
          <p>
            <Formula tex={(c) => `${c("slope", "\\tan\\theta")} = \\frac{\\sin\\theta}{\\cos\\theta}`} /> is undefined here, because cos θ = 0.
          </p>
        ) : (
          <Formula tex={(c) => `${c("slope", "\\tan\\theta")} = \\frac{\\sin\\theta}{\\cos\\theta} ${eqTex((t.tan as { tex: string }).tex)}`} />
        )}
      </div>
      <p data-testid="ro-identity">{identityText(t)}</p>
    </section>
  );
}
