import { ValueRow } from "@/components/ValueRow";
import { num } from "@/lib/math/terms";
import { KIND_TEXT, atText, bestText, candidates, capital, fnOf, partner, placeText, slopeText, valueText, type HighState } from "./math";

export function Readouts({ state }: { state: HighState }) {
  const fn = fnOf(state);
  const box = "flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm";
  const { x } = state;
  const dd = fn.dd(x);
  const point = (
    <>
      <ValueRow label={fn.id === "sprinkler" ? "Angle θ" : "Point"} color="input" testId="ro-x">
        {placeText(fn, x)}
      </ValueRow>
      <ValueRow label={fn.id === "sprinkler" ? "Lands at" : "Height"} color="output" testId="ro-y">
        {valueText(fn, fn.f(x))}
      </ValueRow>
      <ValueRow label="Slope" color="slope" testId="ro-slope">
        {slopeText(fn, x)}
      </ValueRow>
    </>
  );
  if (state.view === "garden") {
    return (
      <section aria-label="Readouts" className={box} data-testid="readouts">
        <dl>
          {point}
          <ValueRow label="Partner with the same landing spot" color="input" testId="ro-partner">
            {num(partner(x))}°
          </ValueRow>
        </dl>
        <p className="text-muted">Flat ground, a jet that starts at ground level, and no air resistance.</p>
      </section>
    );
  }
  return (
    <section aria-label="Readouts" className={box} data-testid="readouts">
      <dl>
        <ValueRow label={fn.id === "sprinkler" ? "Distance in meters" : "Height"} color="curve" testId="ro-formula">
          {fn.formula}
        </ValueRow>
        {point}
        <ValueRow label="Second slope (how the slope changes)" color="area" testId="ro-second">
          {dd === null ? "none" : num(dd)}
        </ValueRow>
      </dl>
      <p className="el-label">Candidates on the stretch</p>
      <dl>
        {candidates(state).map((c) => (
          <ValueRow key={c.x} label={`${capital(atText(fn, c.x))}: ${KIND_TEXT[c.kind]}`} testId="ro-candidate">
            {valueText(fn, c.y)}
          </ValueRow>
        ))}
        <ValueRow label="Highest" color="output" testId="ro-highest">
          {bestText(state, "highest")}
        </ValueRow>
        <ValueRow label="Lowest" color="output" testId="ro-lowest">
          {bestText(state, "lowest")}
        </ValueRow>
      </dl>
    </section>
  );
}
