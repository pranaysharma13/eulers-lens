import { Formula } from "@/components/Formula";
import { ValueRow } from "@/components/ValueRow";
import { num } from "@/lib/math/terms";
import { angleText, big, cosineSums, crowdSums, filmOf, onScreen, placeText, stripOf, type UndoState } from "./math";

const box = "flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm";

function FilmRows({ state: s }: { state: UndoState }) {
  const m = filmOf(s);
  const tap = s.scene === "tap";
  const x = m.xOf(s.u);
  const strip = stripOf(m, s.k);
  const unit = tap ? " L" : "";
  const rate = tap ? " L/min" : "";
  return (
    <>
      <div>
        <Formula
          display
          tex={(c) =>
            tap ? `${c("output", "\\int_0^{\\sqrt b} f(x^2)\\cdot 2x\\,dx")} = ${c("area", "\\int_0^b f(u)\\,du")}` : `${c("output", "\\int_0^{\\sqrt[3] b} \\sin(x^3)\\cdot 3x^2\\,dx")} = ${c("area", "\\int_0^b \\sin u\\,du")}`
          }
        />
      </div>
      <dl>
        <ValueRow label={tap ? "Minutes on the screen, x" : "End x"} color="input" testId="ro-x">
          {num(x)}
        </ValueRow>
        <ValueRow label={tap ? "Film minute, b = x²" : "End b = x³"} color="input" testId="ro-u">
          {placeText(s)}
        </ValueRow>
        <ValueRow label={tap ? "The film’s speed, 2x" : "The factor 3x²"} color="slope" testId="ro-speed">
          {num(m.speed(x))}
          {tap ? "×" : ""}
        </ValueRow>
        <ValueRow label={tap ? "Real flow" : "Height of sin u"} color="area" testId="ro-real">
          {num(m.f(s.u))}
          {rate}
        </ValueRow>
        <ValueRow label={tap ? "Flow on the screen" : "Height of 3x² · sin(x³)"} color="output" testId="ro-screen">
          {num(onScreen(m, x))}
          {rate}
        </ValueRow>
        <ValueRow label={tap ? "Water so far, in both" : "Area so far, under both"} testId="ro-area">
          {num(m.F(s.u))}
          {unit}
        </ValueRow>
      </dl>
      {s.strips && (
        <>
          <p className="el-label">Strip {s.k + 1}</p>
          <dl>
            <ValueRow label={tap ? "Width on the screen" : "Width under 3x² · sin(x³)"} color="output" testId="ro-strip-x">
              {num(strip.x1 - strip.x0)}
            </ValueRow>
            <ValueRow label={tap ? "Width in reality" : "Width under sin u"} color="area" testId="ro-strip-u">
              {num(strip.u1 - strip.u0)}
            </ValueRow>
            <ValueRow label="Area of each" testId="ro-strip-area">
              {num(strip.area)}
              {unit}
            </ValueRow>
          </dl>
        </>
      )}
    </>
  );
}

function CrowdRows({ T }: { T: number }) {
  const c = crowdSums(T);
  return (
    <>
      <div>
        <Formula display tex={(k) => `${k("area", "\\int_0^T v\\,dt")} = T \\cdot v(T) - ${k("output", "\\int_0^T t\\,v'(t)\\,dt")}`} />
      </div>
      <dl>
        <ValueRow label="People, v(T) = T²/20" testId="ro-people">
          {num(c.people)}
        </ValueRow>
        <ValueRow label="Box: people × T" testId="ro-box">
          {big(c.box)} min
        </ValueRow>
        <ValueRow label="All arrival times" color="output" testId="ro-arrivals">
          {big(c.arrivals)} min
        </ValueRow>
        <ValueRow label="All waiting times" color="area" testId="ro-waiting">
          {big(c.waiting)} min
        </ValueRow>
        <ValueRow label="Average wait" testId="ro-average">
          {num(c.average)} min
        </ValueRow>
      </dl>
      <p className="text-muted">The smooth curve treats the crowd like water: it rounds away the steps from one person to the next.</p>
    </>
  );
}

function CosineRows({ j }: { j: number }) {
  const c = cosineSums(j);
  return (
    <>
      <div>
        <Formula display tex={(k) => `${k("output", "\\int_0^b x\\cos x\\,dx")} = b\\sin b - ${k("area", "\\int_0^b \\sin x\\,dx")}`} />
      </div>
      <dl>
        <ValueRow label="End b" color="input" testId="ro-b">
          {angleText(j)}
        </ValueRow>
        <ValueRow label="Box, b · sin b" testId="ro-box">
          {num(c.box)}
        </ValueRow>
        <ValueRow label="Under the sine curve, 1 − cos b" color="area" testId="ro-under">
          {num(c.under)}
        </ValueRow>
        <ValueRow label="Area for x · cos x" color="output" testId="ro-rest">
          {num(c.rest)}
        </ValueRow>
      </dl>
      <p className="text-muted">Up to π/2 the two parts fill the box. Beyond it the sine curve comes back down and leaves the box. The subtraction still holds, with signs.</p>
    </>
  );
}

export function Readouts({ state }: { state: UndoState }) {
  return (
    <section aria-label="Readouts" className={box} data-testid="readouts">
      {state.scene === "crowd" ? <CrowdRows T={state.T} /> : state.scene === "cosine" ? <CosineRows j={state.j} /> : <FilmRows state={state} />}
    </section>
  );
}
