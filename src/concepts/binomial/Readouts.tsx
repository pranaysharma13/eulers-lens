import { Formula } from "@/components/Formula";
import { choose } from "@/lib/math/exact";
import { bandOf, chanceBetween, chanceOf, headsText, meanText, pText, runText, sdText, seqText, shareText, type BinState } from "./math";

function Row({ label, value, testId }: { label: string; value: string; testId: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/70 py-1.5 last:border-b-0">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-mono font-medium tabular-nums" data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}

/** "≈ 24.61%" stays, "63/256 …" gets its "=" in front. */
const eq = (text: string) => (/^[=≈uo]/.test(text) ? text : `= ${text}`);

export function Readouts({ state }: { state: BinState }) {
  const { view, n, k, p20 } = state;
  if (view === "paths") {
    return (
      <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
        <Formula display tex={(c) => `C(${n}, ${k}) = ${c("area", String(choose(n, k)))}`} />
        <p data-testid="ro-paths">
          Each path has chance 1/{2 ** n}, so {headsText(k)} has chance {shareText(chanceOf(n, 10, k))}. The highlighted path is {seqText(state.seq, n)}.
        </p>
      </section>
    );
  }
  const zone = bandOf(n);
  const [p, q] = [pText(p20), pText(20 - p20)];
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      {view === "balls" && <p data-testid="ro-run">{runText(state)}</p>}
      <div className="overflow-x-auto">
        <Formula tex={(c) => `P(${k}) = ${c("area", `C(${n}, ${k})`)} \\cdot ${c("input", p)}^{${k}} \\cdot ${q}^{${n - k}}`} />
      </div>
      <dl>
        <Row label={`exactly ${headsText(k)}`} value={eq(shareText(chanceOf(n, p20, k)))} testId="ro-exact" />
        <Row label={`${k} or fewer`} value={eq(shareText(chanceBetween(n, p20, 0, k)))} testId="ro-most" />
        <Row label={`${k} or more`} value={eq(shareText(chanceBetween(n, p20, k, n)))} testId="ro-least" />
        {state.band && view === "bars" && zone.from <= zone.to && <Row label={`${zone.from} to ${zone.to} (40% to 60%)`} value={eq(shareText(chanceBetween(n, p20, zone.from, zone.to)))} testId="ro-band" />}
        <Row label="mean np" value={`= ${meanText(n, p20)}`} testId="ro-mean" />
        <Row label="SD √(np(1 − p))" value={`= ${sdText(n, p20)}`} testId="ro-sd" />
      </dl>
    </section>
  );
}
