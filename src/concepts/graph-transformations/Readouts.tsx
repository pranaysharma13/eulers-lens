import { Formula } from "@/components/Formula";
import { ValueRow } from "@/components/ValueRow";
import { eq, num } from "@/lib/math/terms";
import { followed, formula, spot, type MoveState } from "./math";

/** "0.3", "(−0.3)" */
const par = (v: number) => (v < 0 ? `(${num(v)})` : num(v));
const plus = (v: number) => `${v < 0 ? "−" : "+"} ${num(Math.abs(v))}`;

export function Readouts({ state: s }: { state: MoveState }) {
  const { from, to } = followed(s);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div>
        <Formula display tex={(c) => `y = ${c("output", "a")}\\,f\\big(${c("input", "b")}(x - ${c("input", "h")})\\big) + ${c("output", "k")}`} />
      </div>
      <dl>
        <ValueRow label="Right now" testId="ro-formula">
          {formula(s)}
        </ValueRow>
        <ValueRow label="Point of f" testId="ro-from">
          {spot(from)}
        </ValueRow>
        <ValueRow label="New x: ÷ b, then + h" color="input" testId="ro-x">
          {num(from[0])} ÷ {par(s.b)} {plus(s.h)} {eq(to[0])}
        </ValueRow>
        <ValueRow label="New y: × a, then + k" color="output" testId="ro-y">
          {num(from[1])} × {par(s.a)} {plus(s.k)} {eq(to[1])}
        </ValueRow>
        <ValueRow label="So it lands on" color="output" testId="ro-to">
          {spot(to)}
        </ValueRow>
      </dl>
      <p className="text-muted">Heights follow the formula as you read it. Across, you do the opposite: divide by b and add h, because x is what you put in.</p>
    </section>
  );
}
