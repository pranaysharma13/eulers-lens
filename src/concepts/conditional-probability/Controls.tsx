"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { PRESETS, countsOf, type CondControl, type CondState } from "./math";

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<CondState, CondControl> & { mode: "guided" | "sandbox" }) {
  const nobody = countsOf(state).flagged === 0;
  if (!(["p", "d", "f", "gather", "presets"] as const).some((c) => isEnabled(c))) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("presets") && (
        <div>
          <p className="text-sm font-medium">Start from</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.map((q) => (
              <Button key={q.id} aria-pressed={state.p === q.to.p && state.d === q.to.d && state.f === q.to.f} onClick={() => update(q.to)} data-testid={`preset-${q.id}`}>
                {q.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {isEnabled("p") && <Slider label="Sick people per 100" value={state.p} min={1} max={99} step={1} onChange={(p) => update({ p })} valueText={`${state.p} in 100 people are sick`} testId="p-slider" />}
      {isEnabled("d") && (
        <Slider label="Sick people it flags (%)" value={state.d} min={0} max={100} step={10} onChange={(d) => update({ d })} valueText={`flags ${state.d}% of the sick`} testId="d-slider" />
      )}
      {isEnabled("f") && (
        <Slider label="Healthy people it flags by mistake (%)" value={state.f} min={0} max={100} step={10} onChange={(f) => update({ f })} valueText={`flags ${state.f}% of the healthy`} testId="f-slider" />
      )}
      {isEnabled("gather") && (
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={state.gather === 1 || nobody} onClick={() => play([{ to: { gather: 1 }, durationMs: 1600 }])} data-testid="gather">
            Keep only the flagged
          </Button>
          <Button disabled={state.gather === 0} onClick={() => play([{ to: { gather: 0 }, durationMs: 1200 }])} data-testid="ungather">
            Bring everyone back
          </Button>
        </div>
      )}
    </section>
  );
}
