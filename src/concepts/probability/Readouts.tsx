import { Formula } from "@/components/Formula";
import { percentOf } from "@/lib/math/exact";
import { TOTALS, chance, chanceText, sizeOf, tally, withTotal, type ProbState } from "./math";

export function Readouts({ state }: { state: ProbState }) {
  if (state.mode === "rolls") {
    const counts = tally(state.seed, state.rolls);
    return (
      <section aria-label="Readouts" className="rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
        <table className="w-full tabular-nums">
          <caption className="pb-2 text-left text-muted">
            Run {state.seed}, {state.rolls} rolls of two dice
          </caption>
          <thead>
            <tr className="border-b border-border text-left">
              <th scope="col" className="py-1 font-medium">Total</th>
              <th scope="col" className="py-1 text-right font-medium">Times</th>
              <th scope="col" className="py-1 text-right font-medium">Share</th>
              <th scope="col" className="py-1 text-right font-medium">Predicted</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {TOTALS.map((t, i) => (
              <tr key={t} className="border-b border-border/70 last:border-b-0" data-testid={`ro-total-${t}`}>
                <td className="py-1">{t}</td>
                <td className="py-1 text-right">{counts[i]}</td>
                <td className="py-1 text-right">{state.rolls === 0 ? "–" : percentOf(chance(counts[i], state.rolls)).full}</td>
                <td className="py-1 text-right">{percentOf(chance(withTotal(t).length)).full}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    );
  }
  const size = sizeOf(state.mode);
  const k = state.event.length;
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div className="overflow-x-auto">
        <Formula display tex={(c) => `P(A) = \\frac{${c("area", "\\text{selected squares}")}}{\\text{all squares}} = \\frac{${c("area", String(k))}}{${size}}`} />
      </div>
      <p data-testid="ro-event">Selected: {chanceText(k, size)}</p>
      <p data-testid="ro-not">Not selected: {chanceText(size - k, size)}</p>
      <p className="text-xs text-muted">The two always add up to 1, because every square is either in the event or not.</p>
    </section>
  );
}
