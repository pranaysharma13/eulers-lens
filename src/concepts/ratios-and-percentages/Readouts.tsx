import { Formula } from "@/components/Formula";
import { ValueRow } from "@/components/ValueRow";
import { num, tidy } from "@/lib/math/terms";
import { PARK, SHAPES, afterBoth, afterFirst, bothFactors, changeText, factorOf, money, moneyEq, signed, type RatioState } from "./math";

function ScaleRows({ s }: { s: RatioState }) {
  const k = s.k;
  const shape = SHAPES[s.shape];
  return (
    <>
      <div>
        <Formula display tex={(c) => `${c("output", "\\text{new area}")} = k^2 \\cdot ${c("input", "\\text{old area}")}`} />
      </div>
      <dl>
        <ValueRow label="Every length × k" testId="ro-k">
          × {num(k)}
        </ValueRow>
        <ValueRow label="Width and height before" color="input" testId="ro-old">
          {PARK[0]} : {PARK[1]}
        </ValueRow>
        <ValueRow label="Width and height after" color="output" testId="ro-new">
          {num(PARK[0] * k)} : {num(PARK[1] * k)}
        </ValueRow>
        <ValueRow label="Area before" color="input" testId="ro-area-old">
          {shape.area} squares
        </ValueRow>
        <ValueRow label="Area after" color="output" testId="ro-area-new">
          {num(shape.area * k * k)} squares
        </ValueRow>
        <ValueRow label="Area × k²" testId="ro-k2">
          × {num(k * k)}
        </ValueRow>
        <ValueRow label="A solid’s volume × k³" testId="ro-k3">
          × {num(k ** 3)}
        </ValueRow>
      </dl>
      <p className="text-muted">The width and the height keep their ratio, 4 : 3. The area’s factor doesn’t depend on the shape.</p>
    </>
  );
}

function PercentRows({ s }: { s: RatioState }) {
  const both = bothFactors(s);
  const end = afterBoth(s);
  return (
    <>
      <div>
        <Formula display tex={(c) => `${c("secant", "\\text{end}")} = ${c("input", "\\text{start}")} \\cdot \\left(1 + \\tfrac{p_1}{100}\\right)\\left(1 + \\tfrac{p_2}{100}\\right)`} />
      </div>
      <dl>
        <ValueRow label="Price before" color="input" testId="ro-price">
          {money(s.price)}
        </ValueRow>
        <ValueRow label={`First: ${changeText(s.p1)}`} color="output" testId="ro-first">
          × {num(factorOf(s.p1))} {moneyEq(afterFirst(s))}
        </ValueRow>
        <ValueRow label={`Second: ${changeText(s.p2)}`} color="secant" testId="ro-second">
          × {num(factorOf(s.p2))} {moneyEq(end)}
        </ValueRow>
        <ValueRow label="Both factors together" testId="ro-both">
          × {num(both)}
        </ValueRow>
        <ValueRow label="So in all" testId="ro-all">
          {signed(tidy((both - 1) * 100))}
        </ValueRow>
      </dl>
      <p className="text-muted">The order of the two changes doesn’t matter: a · b = b · a. Adding the two percentages doesn’t give the result, unless one of them is 0.</p>
    </>
  );
}

export function Readouts({ state: s }: { state: RatioState }) {
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      {s.view === "percent" ? <PercentRows s={s} /> : <ScaleRows s={s} />}
    </section>
  );
}
