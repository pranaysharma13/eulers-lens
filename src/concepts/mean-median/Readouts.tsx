import { Formula } from "@/components/Formula";
import { distanceOf, distanceText, dollars, eqMoney, meanOf, medianOf, sum, type MMState } from "./math";

export function Readouts({ state }: { state: MMState }) {
  const { values } = state;
  const n = values.length;
  const s = [...values].sort((a, b) => a - b);
  const mean = meanOf(values);
  const median = medianOf(values);
  const mid = n % 2 === 1 ? [s[(n - 1) / 2]] : [s[n / 2 - 1], s[n / 2]];
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <p data-testid="ro-values">
        In order: {s.map(dollars).join(", ")} ({n} {n === 1 ? "friend" : "friends"})
      </p>
      <div className="overflow-x-auto" data-testid="ro-mean">
        <Formula tex={(c) => `${c("output", "\\text{mean}")} = \\frac{\\text{total}}{n} = \\frac{${sum(values)}}{${n}}${mean.den === 1 ? ` = ${c("output", mean.tex)}` : n === mean.den ? ` ${mean.terminates ? "=" : "\\approx"} ${c("output", mean.decimal)}` : ` = ${mean.fullTex}`}`} />
      </div>
      <p data-testid="ro-median">
        Median: {n % 2 === 1 ? "the middle amount" : `halfway between ${dollars(mid[0])} and ${dollars(mid[1])}`}, so the median {eqMoney(median)}.
      </p>
      <p data-testid="ro-distances">
        Distances from the mean: {s.map((v) => distanceText(distanceOf(v, values))).join(", ")}. They add up to exactly 0.
      </p>
    </section>
  );
}
