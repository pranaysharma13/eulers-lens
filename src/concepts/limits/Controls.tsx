"use client";

import { Button } from "@/components/controls/Button";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { APPROACH_END, EPS_RANGE, LIM_FN_IDS, LIM_FUNCTIONS, type LimitControl, type LimitState } from "./math";

const FN_OPTIONS = LIM_FN_IDS.map((id) => ({ value: id, label: `f(x) = ${LIM_FUNCTIONS[id].label}` }));

const TOGGLES = [
  ["table", "showTable", "Table of values"],
  ["epsDelta", "showEpsDelta", "ε band and window"],
] as const;

export function Controls({
  state,
  update,
  isEnabled,
  play,
}: ConceptViewProps<LimitState, LimitControl> & { mode: "guided" | "sandbox" }) {
  const spec = LIM_FUNCTIONS[state.fn];
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  const any = isEnabled("function") || isEnabled("approach") || isEnabled("eps") || toggles.length > 0;
  if (!any) return null;

  const far = spec.kind === "far";
  const runOut = () => play([{ to: { x: spec.approachFrom }, durationMs: 0, holdMs: 250 }, { to: { x: spec.xRange[1] }, durationMs: 4000 }]);
  const approach = (side: -1 | 1) =>
    play([
      { to: { x: spec.c + side * spec.approachFrom }, durationMs: 0, holdMs: 250 },
      { to: { x: spec.c + side * APPROACH_END }, durationMs: 2500 },
    ]);

  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("function") && (
        <Select label="Function" value={state.fn} options={FN_OPTIONS} onChange={(fn) => update({ fn })} testId="fn-select" />
      )}
      {isEnabled("approach") && far && (
        <Button onClick={runOut} data-testid="approach-far">
          Far out →
        </Button>
      )}
      {isEnabled("approach") && !far && (
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={() => approach(-1)} data-testid="approach-left">
            ← From the left
          </Button>
          <Button onClick={() => approach(1)} data-testid="approach-right">
            From the right →
          </Button>
        </div>
      )}
      {isEnabled("eps") && (
        <Slider
          label="ε (half-height of the band)"
          value={state.eps}
          min={EPS_RANGE[0]}
          max={EPS_RANGE[1]}
          step={0.05}
          onChange={(eps) => update({ eps, showEpsDelta: true })}
          testId="eps-slider"
        />
      )}
      {toggles.map(([c, key, label]) => (
        <Toggle
          key={c}
          label={label}
          checked={state[key]}
          onChange={(v) => {
            const patch: Partial<LimitState> = {};
            patch[key] = v;
            update(patch);
          }}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
