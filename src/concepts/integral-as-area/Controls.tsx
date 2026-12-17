"use client";

import { Button } from "@/components/controls/Button";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps, StepKeyframe } from "@/lib/concepts/types";
import { INT_FN_IDS, INT_FUNCTIONS, N_RANGE, RULES, type IntegralControl, type IntegralState } from "./math";

const FN_OPTIONS = INT_FN_IDS.map((id) => ({ value: id, label: `f(x) = ${INT_FUNCTIONS[id].label}` }));

const TOGGLES = [
  ["rects", "showRects", "Rectangles"],
  ["exact", "showExact", "Exact region"],
] as const;

/** Doubling n, one whole number at a time: 4, 8, 16, 32, 64, 128. */
export const INCREASE_N: readonly StepKeyframe<IntegralState>[] = [4, 8, 16, 32, 64, 128].map((n) => ({
  to: { n },
  durationMs: 0,
  holdMs: 700,
}));

export function Controls({
  state,
  update,
  isEnabled,
  play,
}: ConceptViewProps<IntegralState, IntegralControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  const any = isEnabled("function") || isEnabled("n") || isEnabled("rule") || isEnabled("animate") || toggles.length > 0;
  if (!any) return null;

  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("function") && (
        <Select
          label="Function"
          value={state.fn}
          options={FN_OPTIONS}
          onChange={(fn) => update({ fn, a: INT_FUNCTIONS[fn].a0, b: INT_FUNCTIONS[fn].b0 })}
          testId="fn-select"
        />
      )}
      {isEnabled("n") && (
        <Slider
          label="n (number of rectangles)"
          value={state.n}
          min={N_RANGE[0]}
          max={N_RANGE[1]}
          step={1}
          onChange={(n) => update({ n, showRects: true })}
          testId="n-slider"
        />
      )}
      {isEnabled("rule") && (
        <fieldset>
          <legend className="text-sm font-medium">Sample point x<sub>i</sub>*</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {RULES.map((r) => (
              <Button
                key={r.id}
                aria-pressed={state.rule === r.id}
                onClick={() => update({ rule: r.id, showRects: true })}
                data-testid={`rule-${r.id}`}
                className={state.rule === r.id ? "border-accent! text-accent" : undefined}
              >
                {r.label}
              </Button>
            ))}
          </div>
        </fieldset>
      )}
      {isEnabled("animate") && (
        <Button variant="primary" onClick={() => play([{ to: { showRects: true }, durationMs: 0 }, ...INCREASE_N])} data-testid="increase-n">
          ▶ Increase n (4 → 128)
        </Button>
      )}
      {toggles.map(([c, key, label]) => (
        <Toggle
          key={c}
          label={label}
          checked={state[key]}
          onChange={(v) => {
            const patch: Partial<IntegralState> = {};
            patch[key] = v;
            update(patch);
          }}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
