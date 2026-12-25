import type { ReactNode } from "react";
import { Formula } from "@/components/Formula";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import { areaOf, cm, crowdSize, flipSd, gapText, oneIn, regionText, withCommas, zText, type NormalState } from "./math";

function Row({ label, color, testId, children }: { label: string; color?: PaletteName; testId: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/70 py-1.5 last:border-b-0">
      <dt className="text-muted" style={color ? { color: cssVar(color) } : undefined}>
        {label}
      </dt>
      <dd className="text-right font-mono font-medium tabular-nums" data-testid={testId}>
        {children}
      </dd>
    </div>
  );
}

export function Readouts({ state }: { state: NormalState }) {
  const { view, n, mu, sigma, side, lo, hi } = state;
  if (view === "flips") {
    const sd = fmt(flipSd(n));
    return (
      <section aria-label="Readouts" className="rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
        <dl>
          <Row label="mean n/2" color="output" testId="ro-mean">= {n / 2}</Row>
          <Row label="SD √n/2" color="vector" testId="ro-sd">{sd.approx ? "≈" : "="} {sd.text}</Row>
          <Row label="biggest gap, compared with the tallest bar" testId="ro-gap">{gapText(n)}</Row>
        </dl>
      </section>
    );
  }
  if (view === "crowd") {
    return (
      <section aria-label="Readouts" className="rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
        <p className="pb-1 text-muted">Mean 170 cm, standard deviation 10 cm</p>
        <dl>
          {([190, 200, 210] as const).map((c) => (
            <Row key={c} label={`taller than ${c} cm (z = ${(c - 170) / 10})`} testId={`ro-cut-${c}`}>
              about 1 in {withCommas(crowdSize(c))}
            </Row>
          ))}
        </dl>
      </section>
    );
  }
  const area = areaOf(state);
  const rare = oneIn(area.value);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="mean μ" color="output" testId="ro-mean">= {cm(mu)} cm</Row>
        <Row label="standard deviation σ" color="vector" testId="ro-sd">= {cm(sigma)} cm</Row>
        {side !== "below" && <Row label={`${cm(lo)} cm`} color="input" testId="ro-lo">{zText(lo, mu, sigma)}</Row>}
        {side !== "above" && <Row label={`${cm(hi)} cm`} color="input" testId="ro-hi">{zText(hi, mu, sigma)}</Row>}
        <Row label={`share ${regionText(state)}`} color="area" testId="ro-area">{area.text}</Row>
        {rare && <Row label="in other words" testId="ro-one-in">{rare}</Row>}
      </dl>
      <div className="overflow-x-auto">
        <Formula tex={(c) => `z = \\frac{${c("input", "x")} - ${c("output", "\\mu")}}{${c("vector", "\\sigma")}}`} />
      </div>
    </section>
  );
}
