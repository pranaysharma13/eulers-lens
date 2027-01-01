"use client";

import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import { C_RANGE, C_STEP, DX_RANGE, FTC_FN_IDS, FTC_FUNCTIONS, type FtcControl, type FtcState } from "./math";

const FN_OPTIONS = FTC_FN_IDS.map((id) => ({ value: id, label: `f(x) = ${FTC_FUNCTIONS[id].label}` }));

const TOGGLES: readonly (readonly [FtcControl, "showStrip" | "showTangent" | "showTrace" | "showStack", string, PaletteName])[] = [
  ["strip", "showStrip", "Thin strip", "area"],
  ["tangent", "showTangent", "Tangent to A", "slope"],
  ["trace", "showTrace", "Trace A(x)", "area"],
  ["stack", "showStack", "+ C: every antiderivative", "secant"],
];

export function Controls({
  state,
  update,
  isEnabled,
}: ConceptViewProps<FtcState, FtcControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  const any = isEnabled("function") || isEnabled("dx") || toggles.length > 0;
  if (!any) return null;

  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("function") && (
        <Select
          label="Function"
          value={state.fn}
          options={FN_OPTIONS}
          onChange={(fn) => update({ fn, a: 0, x: 1.5 })}
          testId="fn-select"
        />
      )}
      {isEnabled("dx") && (
        <Slider
          label="Δx (strip width)"
          value={state.dx}
          min={DX_RANGE[0]}
          max={DX_RANGE[1]}
          step={0.001}
          onChange={(dx) => update({ dx, showStrip: true })}
          testId="dx-slider"
        />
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
          onChange={(v) => {
            const patch: Partial<FtcState> = {};
            patch[key] = v;
            update(patch);
          }}
          testId={`toggle-${c}`}
        />
      ))}
      {state.showStack && isEnabled("stack") && (
        <Slider label="C" value={state.C} min={C_RANGE[0]} max={C_RANGE[1]} step={C_STEP} onChange={(C) => update({ C })} testId="c-slider" />
      )}
    </section>
  );
}
