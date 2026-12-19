"use client";

import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import { A_RANGE, A_STEP, HK_RANGE, HK_STEP, type QuadControl, type QuadState } from "./math";

type ToggleKey = "showRoots" | "showAxis" | "showPair" | "showStandard" | "showFormula";

const TOGGLES: readonly (readonly [QuadControl, ToggleKey, string, PaletteName | null])[] = [
  ["roots", "showRoots", "Roots on the x-axis", "limit"],
  ["axis", "showAxis", "Axis of symmetry", "input"],
  ["pair", "showPair", "Mirror pair (drag it)", "output"],
  ["standard", "showStandard", "Standard form ax² + bx + c", null],
  ["formula", "showFormula", "Quadratic formula", null],
];

const SLIDERS: readonly (readonly [QuadControl, "a" | "h" | "k", string, PaletteName, [number, number], number])[] = [
  ["a", "a", "a (stretch and flip)", "slope", A_RANGE, A_STEP],
  ["h", "h", "h (left and right)", "input", HK_RANGE, HK_STEP],
  ["k", "k", "k (up and down)", "output", HK_RANGE, HK_STEP],
];

export function Controls({ state, update, isEnabled, mode }: ConceptViewProps<QuadState, QuadControl> & { mode: "guided" | "sandbox" }) {
  const sliders = SLIDERS.filter(([c]) => isEnabled(c));
  // The guided story only shows the overlays it uses; their toggles live in Explore.
  const toggles = TOGGLES.filter(([c]) => isEnabled(c) && mode === "sandbox");
  if (sliders.length === 0 && toggles.length === 0) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {sliders.map(([c, key, label, color, range, step]) => (
        <div key={c} className="border-l-4 pl-2" style={{ borderColor: cssVar(color) }}>
          <Slider
            label={label}
            value={state[key]}
            min={range[0]}
            max={range[1]}
            step={step}
            onChange={(v) => update({ [key]: v } as Partial<QuadState>)}
            valueText={`${key} = ${fmt(state[key]).text}`}
            testId={`${key}-slider`}
          />
        </div>
      ))}
      {toggles.map(([c, key, label, color]) => (
        <Toggle
          key={c}
          label={
            <span className="inline-flex items-center gap-2">
              {color && <span aria-hidden="true" className="inline-block h-0.5 w-4" style={{ background: cssVar(color) }} />}
              {label}
            </span>
          }
          checked={state[key]}
          onChange={(v) => update({ [key]: v } as Partial<QuadState>)}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
