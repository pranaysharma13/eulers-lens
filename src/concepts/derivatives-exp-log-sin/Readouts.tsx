import { ValueRow } from "@/components/ValueRow";
import { num, tidy } from "@/lib/math/terms";
import { aOf, aText, angleAt0, baseOf, cosOf, heightAt, radians, sinOf, slopeAt, xOf, type SlopesState } from "./math";

export function Readouts({ state }: { state: SlopesState }) {
  const box = "flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm";
  if (state.view === "mirror") {
    const a = aOf(state);
    const cut = tidy(Math.log(a) - 1);
    return (
      <section aria-label="Readouts" className={box} data-testid="readouts">
        <dl>
          <ValueRow label="x" testId="ro-a">
            {state.a === 27 ? `e ≈ 2.718` : aText(state)}
          </ValueRow>
          <ValueRow label="ln x" color="output" testId="ro-ln">
            {num(Math.log(a))}
          </ValueRow>
          <ValueRow label="Slope of ln x" color="slope" testId="ro-slope">
            {num(1 / a)}
          </ValueRow>
          <ValueRow label="Slope of eˣ in the mirror" color="slope" testId="ro-mirror">
            {num(a)}
          </ValueRow>
          <ValueRow label="Tangent to ln x meets the y-axis at" testId="ro-cut">
            {num(cut)}
          </ValueRow>
        </dl>
        <p className="text-muted">The two slopes multiply to 1. The point that shows 2.7 on a ruler is exactly e here.</p>
      </section>
    );
  }
  if (state.view === "circle") {
    return (
      <section aria-label="Readouts" className={box} data-testid="readouts">
        <dl>
          <ValueRow label="θ" color="area" testId="ro-deg">
            {num(state.deg)}°
          </ValueRow>
          <ValueRow label="θ in radians" color="area" testId="ro-rad">
            {num(radians(state))}
          </ValueRow>
          <ValueRow label="Height sin θ" color="output" testId="ro-sin">
            {num(sinOf(state))}
          </ValueRow>
          <ValueRow label="Slope of sin θ, which is cos θ" color="slope" testId="ro-cos">
            {num(cosOf(state))}
          </ValueRow>
        </dl>
        <p className="text-muted">The slope is per radian. A full turn is 2π ≈ 6.283 radians.</p>
      </section>
    );
  }
  const b = baseOf(state);
  return (
    <section aria-label="Readouts" className={box} data-testid="readouts">
      <dl>
        <ValueRow label="Base b" color="curve" testId="ro-base">
          {b.text}
        </ValueRow>
        <ValueRow label="Slope at 0, which is ln b" color="slope" testId="ro-at0">
          {num(b.ln)}
        </ValueRow>
        <ValueRow label="Angle at (0, 1)" testId="ro-angle">
          {num(angleAt0(state))}°
        </ValueRow>
        <ValueRow label={`Height at x = ${num(xOf(state))}`.replace("= ≈", "≈")} color="output" testId="ro-height">
          {num(heightAt(state))}
        </ValueRow>
        <ValueRow label="Slope there" color="slope" testId="ro-slope">
          {num(slopeAt(state))}
        </ValueRow>
      </dl>
      <p className="text-muted">The slope is always ln b times the height. The stops 0.37, 2.72 and 7.39 of the slider are exactly 1/e, e and e².</p>
    </section>
  );
}
