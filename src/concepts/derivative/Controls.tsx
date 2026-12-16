"use client";

import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar } from "@/lib/palette";
import { FN_IDS, FUNCTIONS, type DerivControl, type DerivState } from "./math";

const FN_OPTIONS = FN_IDS.map((id) => ({ value: id, label: `f(x) = ${FUNCTIONS[id].label}` }));

export function Controls({
  state,
  update,
  isEnabled,
}: ConceptViewProps<DerivState, DerivControl> & { mode: "guided" | "sandbox" }) {
  const spec = FUNCTIONS[state.fn];
  const toggles = (
    [
      ["secant", "showSecant", "Secant line", "secant"],
      ["tangent", "showTangent", "Tangent line", "slope"],
      ["triangle", "showTriangle", "Rise/run triangle", "output"],
      ["trace", "showTrace", "Trace f′(x)", "slope"],
    ] as const
  ).filter(([c]) => isEnabled(c));
  const any = isEnabled("function") || isEnabled("h") || toggles.length > 0;
  if (!any) return null;

  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("function") && (
        <Select label="Function" value={state.fn} options={FN_OPTIONS} onChange={(fn) => update({ fn })} testId="fn-select" />
      )}
      {isEnabled("h") && (
        <Slider
          label="h (distance from P to Q)"
          value={state.h}
          min={-spec.hMax}
          max={spec.hMax}
          step={0.01}
          onChange={(h) => update({ h })}
          valueText={`h = ${state.h}`}
          testId="h-slider"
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
            const patch: Partial<DerivState> = {};
            patch[key] = v;
            update(patch);
          }}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
