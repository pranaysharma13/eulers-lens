import { Formula } from "@/components/Formula";
import { texNum } from "@/lib/format";
import { outputOf, type FnChoice, type FnState } from "./math";

const DOMAIN: Record<FnChoice, string> = {
  linear: "Domain: every real number.",
  square: "Domain: every real number.",
  sqrt: "Domain: x ≥ 0.",
  reciprocal: "Domain: every x except 0.",
  circle: "Points exist for −2 ≤ x ≤ 2. For −2 < x < 2 there are two outputs, so the circle is not a function.",
};

export function Readouts({ state }: { state: FnState }) {
  const out = outputOf(state.fn, state.x);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div className="overflow-x-auto" data-testid="ro-out">
        {out.kind === "none" ? (
          <p>
            <Formula tex={(k) => `${k("input", "x")} = ${k("input", texNum(state.x))}`} />: not defined for this input. {out.reason}
          </p>
        ) : state.fn === "circle" ? (
          <Formula tex={(k) => `${k("input", "x")} = ${k("input", texNum(state.x))}:\\quad ${out.tex.replace(/^y/, k("output", "y"))}`} />
        ) : (
          <Formula tex={(k) => `${k("output", `f(${k("input", texNum(state.x))})`)} = ${out.tex}`} />
        )}
      </div>
      {out.kind === "two" && (
        <p data-testid="ro-two">
          One input, two outputs: y = {out.text}. A vertical line at this x meets the circle twice.
        </p>
      )}
      <p className="text-muted" data-testid="ro-domain">
        {DOMAIN[state.fn]}
      </p>
    </section>
  );
}
