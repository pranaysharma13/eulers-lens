import type { ReactNode } from "react";
import { Formula } from "@/components/Formula";
import { cssVar, type PaletteName } from "@/lib/palette";
import { about, amount, average, handMiddle, hasJump, num, overshootText, peak, sinName, waveNumber, type FourierState } from "./math";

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

export function Readouts({ state }: { state: FourierState }) {
  const { view, target, k, bars } = state;
  const n = Math.floor(state.n + 1e-9);
  const last = waveNumber(target, n);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        {view === "sum" && (
          <>
            <Row label={`fastest wave: amount of ${sinName(last)}`} color="area" testId="ro-last">
              {amount(target, last).full}
            </Row>
            <Row label="highest point of the sum" color="output" testId="ro-peak">
              {about(peak(target, n))}
            </Row>
            {hasJump(target) ? (
              <Row label="height above 1, as a share of the jump" testId="ro-overshoot">
                {peak(target, n) > 1 ? overshootText(target, n) : "none"}
              </Row>
            ) : (
              <Row label="still missing at the top" testId="ro-missing">
                {about(1 - peak(target, n))}
              </Row>
            )}
          </>
        )}
        {view === "average" && (
          <>
            <Row label={`average of target · ${sinName(k)}`} color="area" testId="ro-average">
              {average(target, k).full}
            </Row>
            <Row label={`doubled: amount of ${sinName(k)}`} color="area" testId="ro-amount">
              {amount(target, k).full}
            </Row>
          </>
        )}
        {view === "hand" && (
          <Row label="the sum at x = π/2" color="output" testId="ro-middle">
            = {num(handMiddle(bars))}
          </Row>
        )}
      </dl>
      <div className="overflow-x-auto">
        <Formula
          tex={(c) =>
            view === "average"
              ? `${c("area", "b_k")} = 2 \\cdot \\text{average of } ${c("curve", "f(x)")}\\,${c("input", "\\sin kx")}`
              : `${c("output", "S(x)")} = ${c("area", "b_1")}\\sin x + ${c("area", "b_2")}\\sin 2x + \\cdots`
          }
        />
      </div>
    </section>
  );
}
