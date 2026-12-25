import { Formula } from "@/components/Formula";
import { texNum } from "@/lib/format";
import { scaledTex } from "@/lib/math/exact";
import { angleBetween, dotN, lengthOf, shadowOf, sqN, verdict, type DotState, type Vec } from "./math";

const pair = ([x, y]: Vec) => `(${texNum(x)},\\ ${texNum(y)})`;
/** A factor in a product: negative numbers in parentheses. */
const f = (x: number) => (x < 0 ? `(${texNum(x)})` : texNum(x));
/** "= exact" or "≈ decimal" in TeX for a length. */
function lenTex(w: Vec): string {
  const L = lengthOf(w);
  if (L.exact) return `= ${L.simplifiedTex}`;
  return `= ${L.simplifiedTex ?? L.radicalTex} \\approx ${texNum(L.value)}`;
}
/** The exact form, then "= decimal" or "≈ decimal" when that adds anything. */
const eqTex = (full: string) => `= ${full}`;

const VERDICT = {
  agree: "u·v > 0: the arrows agree (the angle is less than 90°).",
  perpendicular: "u·v = 0: the arrows are at right angles.",
  oppose: "u·v < 0: the arrows point apart (the angle is more than 90°).",
  zero: "One arrow is the zero arrow, so it has no direction: u·v = 0, but there is no angle.",
} as const;

export function Readouts({ state }: { state: DotState }) {
  const { u, v } = state;
  const D = dotN(u, v);
  const ang = angleBetween(u, v);
  const sh = shadowOf(u, v);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div className="overflow-x-auto" data-testid="ro-uv">
        <Formula tex={(c) => `${c("basisI", "u")} = ${c("basisI", pair(u))},\\quad ${c("basisJ", "v")} = ${c("basisJ", pair(v))}`} />
      </div>
      <div className="overflow-x-auto" data-testid="ro-dot">
        <Formula
          tex={(c) =>
            `${c("basisI", "u")}\\cdot${c("basisJ", "v")} = ${c("basisI", f(u[0]))}\\cdot${c("basisJ", f(v[0]))} + ${c("basisI", f(u[1]))}\\cdot${c("basisJ", f(v[1]))} = ${scaledTex(D, 4)}`
          }
        />
      </div>
      <div className="overflow-x-auto" data-testid="ro-len">
        <Formula tex={(c) => `|${c("basisI", "u")}| ${lenTex(u)},\\quad |${c("basisJ", "v")}| ${lenTex(v)}`} />
      </div>
      <div className="overflow-x-auto" data-testid="ro-angle">
        {ang.kind === "undefined" ? (
          <p>No angle: an arrow of length 0 has no direction.</p>
        ) : (
          <>
            <Formula
              tex={(c) =>
                `${c("input", "\\cos\\theta")} = \\frac{${c("basisI", "u")}\\cdot${c("basisJ", "v")}}{|${c("basisI", "u")}|\\,|${c("basisJ", "v")}|} = \\frac{${scaledTex(D, 4)}}{\\sqrt{${scaledTex(sqN(u) * sqN(v), 8)}}} ${eqTex(ang.cos.fullTex)}`
              }
            />
            <Formula tex={(c) => `${c("input", "\\theta")} ${ang.exact ? `= ${ang.deg}^\\circ` : `\\approx ${texNum(ang.deg)}^\\circ`}`} />
          </>
        )}
      </div>
      <div className="overflow-x-auto" data-testid="ro-shadow">
        {sh.kind === "undefined" ? (
          <p>No shadow: v is the zero arrow, so it has no line to cast a shadow on.</p>
        ) : (
          <>
            <Formula
              tex={(c) => `${c("vector", "\\text{shadow length}")} = \\frac{${c("basisI", "u")}\\cdot${c("basisJ", "v")}}{|${c("basisJ", "v")}|} ${eqTex(sh.length.fullTex)}`}
            />
            <p className="text-xs text-muted">
              Shadow arrow ({sh.xText}, {sh.yText}).{" "}
              {D < 0 ? "The length is negative because the shadow points away from v." : D === 0 ? "u casts no shadow: it is square to v." : "It points the same way as v."}
            </p>
          </>
        )}
      </div>
      <p data-testid="ro-verdict">{VERDICT[verdict(u, v)]}</p>
    </section>
  );
}
