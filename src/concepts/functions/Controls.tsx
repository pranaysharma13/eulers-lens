"use client";

import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import { CHOICES, CHOICE_IDS, X_LIMIT, X_STEP, type FnChoice, type FnControl, type FnState } from "./math";

type ToggleKey = "showTrace" | "showGraph" | "showVLine";

const TOGGLES: readonly (readonly [FnControl, ToggleKey, string, PaletteName])[] = [
  ["trace", "showTrace", "Trace dots (x, f(x))", "point"],
  ["graph", "showGraph", "Whole graph", "curve"],
  ["vline", "showVLine", "Vertical line at x", "secant"],
];

const OPTIONS = CHOICE_IDS.map((id) => ({ value: id, label: CHOICES[id].label }));

export function Controls({ state, update, isEnabled }: ConceptViewProps<FnState, FnControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  const any = isEnabled("fn") || isEnabled("x") || toggles.length > 0;
  if (!any) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("fn") && (
        <Select<FnChoice>
          label="Rule"
          value={state.fn}
          options={OPTIONS}
          onChange={(fn) => update({ fn, traceLo: state.x, traceHi: state.x })}
          testId="fn-select"
        />
      )}
      {isEnabled("x") && (
        <div className="border-l-4 pl-2" style={{ borderColor: cssVar("input") }}>
          <Slider label="Input x" value={state.x} min={-X_LIMIT} max={X_LIMIT} step={X_STEP} onChange={(x) => update({ x })} testId="x-slider" />
        </div>
      )}
      {toggles.map(([c, key, label, color]) => (
        <Toggle
          key={c}
          label={
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-0.5 w-4" style={{ background: cssVar(color) }} />
              {label}
            </span>
          }
          checked={state[key]}
          onChange={(val) => {
            const patch: Partial<FnState> = { [key]: val };
            // Turning the trace on starts a fresh trace at the current input.
            if (key === "showTrace" && val) {
              patch.traceLo = state.x;
              patch.traceHi = state.x;
            }
            update(patch);
          }}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
