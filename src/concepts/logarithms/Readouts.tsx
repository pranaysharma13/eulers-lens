import type { ReactNode } from "react";
import { cssVar, type PaletteName } from "@/lib/palette";
import { BASES, logProduct, logTenths, logX, productText, says, tenths, xText, type Base, type LogState } from "./math";

function Row({ label, color, testId, children }: { label: ReactNode; color?: PaletteName; testId: string; children: ReactNode }) {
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

export function Readouts({ state }: { state: LogState }) {
  const box = "flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm";
  if (state.view === "slide") {
    return (
      <section aria-label="Readouts" className={box} data-testid="readouts">
        <dl>
          <Row label="Upper 1 at" color="input" testId="ro-a">
            log {tenths(state.a)} {says(logTenths(state.a))}
          </Row>
          <Row label="Upper number" color="vector" testId="ro-b">
            log {tenths(state.b)} {says(logTenths(state.b))}
          </Row>
          <Row label="Together" color="output" testId="ro-sum">
            log {productText(state)} {says(logProduct(state))}
          </Row>
          <Row label="So" testId="ro-product">
            {tenths(state.a)} × {tenths(state.b)} = {productText(state)}
          </Row>
        </dl>
        <p className="text-muted">Here log means log₁₀. The lengths on the rulers are these logs: one unit is the way from 1 to 10.</p>
      </section>
    );
  }
  const l = logX(state, state.base);
  const base = BASES[state.base];
  return (
    <section aria-label="Readouts" className={box} data-testid="readouts">
      <dl>
        {(["2", "e", "10"] as const satisfies readonly Base[]).map((b) => (
          <Row key={b} label={`Factors of ${BASES[b].text}`} color={b === state.base ? "input" : undefined} testId={`ro-log-${b}`}>
            {BASES[b].name} {xText(state)} {says(logX(state, b))}
          </Row>
        ))}
        <Row label="In other words" testId="ro-power">
          {base.text}
          <sup>{l.text}</sup> {l.rel} {xText(state)}
        </Row>
      </dl>
      <p data-testid="ro-sign">{l.value > 0 ? "x is above 1, so you multiply." : l.value < 0 ? "x is below 1, so you divide. The count is negative." : "x is 1. No multiplication is needed, whatever the base."}</p>
    </section>
  );
}
