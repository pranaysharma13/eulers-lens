import { Formula } from "@/components/Formula";
import { ValueRow } from "@/components/ValueRow";
import { num, tidy } from "@/lib/math/terms";
import { PAIRS, between, minus, product, roots, together, within, type FitState } from "./math";

function DistanceRows({ s }: { s: FitState }) {
  const [lo, hi] = [tidy(s.a - s.r), tidy(s.a + s.r)];
  return (
    <>
      <div>
        <Formula display tex={(c) => `|x - ${c("point", "a")}| < ${c("input", "r")} \\iff ${c("point", "a")} - ${c("input", "r")} < x < ${c("point", "a")} + ${c("input", "r")}`} />
      </div>
      <dl>
        <ValueRow label="Right now" testId="ro-within">
          {within(s)}
        </ValueRow>
        <ValueRow label="So" color="area" testId="ro-between">
          {between(lo, hi)}
        </ValueRow>
        <ValueRow label="Farther away: > r" testId="ro-outside">
          x &lt; {num(lo)} or x &gt; {num(hi)}
        </ValueRow>
      </dl>
      <p className="text-muted">|x − a| is the distance between x and a. The two ends are exactly r away, so they don&rsquo;t count.</p>
    </>
  );
}

function GraphRows({ s }: { s: FitState }) {
  const pair = PAIRS[s.pair];
  const other = pair.g(s.x);
  const exists = Number.isFinite(other);
  return (
    <dl>
      <ValueRow label="Number x" color="input" testId="ro-x">
        {num(s.x)}
      </ValueRow>
      <ValueRow label={pair.name} color="output" testId="ro-other">
        {exists ? num(other) : "doesn’t exist"}
      </ValueRow>
      <ValueRow label={`Is ${pair.label}?`} testId="ro-fits">
        {exists && s.x > other ? "yes" : "no"}
      </ValueRow>
      <ValueRow label="All numbers that fit" color="area" testId="ro-all">
        {pair.words}
      </ValueRow>
    </dl>
  );
}

function ChartRows({ s }: { s: FitState }) {
  const [lo, hi] = roots(s);
  const one = lo === hi;
  return (
    <>
      <dl>
        <ValueRow label="Product" testId="ro-product">
          {product(s.p, s.q)}
        </ValueRow>
        <ValueRow label="Changes its sign at" testId="ro-roots">
          {one ? "no number" : together(`${num(lo)} and ${num(hi)}`)}
        </ValueRow>
        <ValueRow label="Below 0 for" color="secant" testId="ro-below">
          {one ? "no x" : between(lo, hi)}
        </ValueRow>
        <ValueRow label="Above 0 for" color="area" testId="ro-above">
          {one ? `every x except ${num(lo)}` : `x < ${num(lo)} or x > ${num(hi)}`}
        </ValueRow>
      </dl>
      <p className="text-muted">
        {minus(s.p)} is negative to the left of {num(s.p)} and positive to the right of it.
      </p>
    </>
  );
}

export function Readouts({ state: s }: { state: FitState }) {
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      {s.view === "distance" ? <DistanceRows s={s} /> : s.view === "graphs" ? <GraphRows s={s} /> : <ChartRows s={s} />}
    </section>
  );
}
