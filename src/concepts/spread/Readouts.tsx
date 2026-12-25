import { eqFull, shownA, statsOf, type SpreadState, type Stats } from "./math";

function Block({ id, name, xs, stats: s }: { id: string; name: string; xs: readonly number[]; stats: Stats }) {
  const rows: [string, string, string][] = [
    ["Mean", eqFull(s.mean), "min"],
    ["Range", `= ${s.range}`, "min"],
    ["Average distance from the mean", eqFull(s.average), "min"],
    ["Variance (average square)", eqFull(s.variance), "min²"],
    ["Standard deviation (its side)", eqFull(s.sd), "min"],
  ];
  return (
    <div data-testid={`ro-${id}`}>
      <p className="font-medium">
        {name}: {[...xs].sort((a, b) => a - b).join(", ")}
      </p>
      <dl className="mt-1">
        {rows.map(([k, v, unit]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 border-b border-border/70 py-1.5 last:border-b-0">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-mono font-medium tabular-nums">
              {v} {unit}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Readouts({ state }: { state: SpreadState }) {
  const A = shownA(state);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <Block id="a" name="Bus A" xs={A} stats={statsOf(A)} />
      {state.showB && <Block id="b" name="Bus B" xs={state.b} stats={statsOf(state.b)} />}
    </section>
  );
}
