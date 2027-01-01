import { Formula } from "@/components/Formula";
import { ValueRow } from "@/components/ValueRow";
import { num, tidy } from "@/lib/math/terms";
import { LEAF, areaOf, areaText, big, powerText, speed, wholeOf, type EndlessState } from "./math";

const GROWS = "none: grows past every number";

export function Readouts({ state: s }: { state: EndlessState }) {
  const spike = s.side === "spike";
  const whole = wholeOf(s);
  const area = areaOf(s);
  const p = tidy(s.p);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div>
        <Formula
          display
          tex={(c) =>
            spike
              ? `${c("area", "\\int_0^1 \\frac{1}{x^p}\\,dx")} = \\lim_{b\\to\\infty} ${c("area", "\\int_{1/b}^1 \\frac{1}{x^p}\\,dx")}`
              : `${c("area", "\\int_1^{\\infty} \\frac{1}{t^p}\\,dt")} = \\lim_{b\\to\\infty} ${c("area", "\\int_1^b \\frac{1}{t^p}\\,dt")}`
          }
        />
      </div>
      <dl>
        <ValueRow label="Power p" color="input" testId="ro-p">
          {num(p)}
        </ValueRow>
        {spike ? (
          <>
            <ValueRow label="Cut off at x = 1/b" color="input" testId="ro-b">
              {num(1 / s.b)}
            </ValueRow>
            <ValueRow label={`Height there, ${powerText(p, "x")}`} color="curve" testId="ro-height">
              {big(s.b ** s.p)}
            </ValueRow>
          </>
        ) : (
          <>
            <ValueRow label="Hour b" color="input" testId="ro-b">
              {big(s.b)}
            </ValueRow>
            <ValueRow label={`Speed then, ${powerText(p, "t")}`} color="curve" testId="ro-height">
              {num(speed(s.p, s.b))} m/h
            </ValueRow>
          </>
        )}
        <ValueRow label={spike ? "Area from 1/b to 1" : "Distance = area from 1 to b"} color="area" testId="ro-area">
          {areaText(s)}
          {spike ? "" : " m"}
        </ValueRow>
        <ValueRow label={spike ? "Area of the whole spike" : "Area of the whole tail"} testId="ro-whole">
          {whole === null ? GROWS : num(whole)}
        </ValueRow>
        {!spike && (
          <ValueRow label={`Leaf at ${LEAF} m`} testId="ro-leaf">
            {area >= LEAF ? "reached" : whole === null ? "not yet, but it will" : whole > LEAF ? "not yet, but it will" : "never"}
          </ValueRow>
        )}
      </dl>
      <p className="text-muted">
        {spike ? "A spike is finite when p < 1. Then its area is 1/(1 − p)." : "A tail is finite when p > 1. Then its area is 1/(p − 1)."} The start at 1 is only a choice. Any other start above 0
        gives the same yes or no.
      </p>
    </section>
  );
}
