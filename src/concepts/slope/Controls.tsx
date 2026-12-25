"use client";

import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import { MB_RANGE, MB_STEP, type SlopeControl, type SlopeMode, type SlopeState } from "./math";

type ToggleKey = "showTriangle" | "showEquation" | "fine";

const TOGGLES: readonly (readonly [SlopeControl, ToggleKey, string, PaletteName | null])[] = [
  ["triangle", "showTriangle", "Rise-over-run triangle", "output"],
  ["equation", "showEquation", "Equation y = mx + b", "output"],
  ["fine", "fine", "Fine grid (0.01 instead of 0.5)", null],
];

const MODES: readonly { value: SlopeMode; label: string }[] = [
  { value: "points", label: "Drag two points" },
  { value: "mb", label: "Set m and b with sliders" },
];

export function Controls({ state, update, isEnabled }: ConceptViewProps<SlopeState, SlopeControl> & { mode: "guided" | "sandbox" }) {
  const isMb = state.mode === "mb";
  const toggles = TOGGLES.filter(([c, key]) => isEnabled(c) && !(isMb && key === "fine"));
  const any = isEnabled("mode") || (isMb && (isEnabled("m") || isEnabled("b"))) || isEnabled("road") || toggles.length > 0;
  if (!any) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("mode") && <Select<SlopeMode> label="Mode" value={state.mode} options={MODES} onChange={(mode) => update({ mode })} testId="mode-select" />}
      {isMb && isEnabled("m") && (
        <div className="border-l-4 pl-2" style={{ borderColor: cssVar("slope") }}>
          <Slider label="m (slope)" value={state.m} min={MB_RANGE[0]} max={MB_RANGE[1]} step={MB_STEP} onChange={(m) => update({ m })} testId="m-slider" />
        </div>
      )}
      {isMb && isEnabled("b") && (
        <div className="border-l-4 pl-2" style={{ borderColor: cssVar("output") }}>
          <Slider label="b (y-intercept)" value={state.b} min={MB_RANGE[0]} max={MB_RANGE[1]} step={MB_STEP} onChange={(b) => update({ b })} testId="b-slider" />
        </div>
      )}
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
          onChange={(val) => update({ [key]: val } as Partial<SlopeState>)}
          testId={`toggle-${c}`}
        />
      ))}
      {isEnabled("road") && (
        <Toggle
          label={
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="inline-block w-4 border-t-2 border-dashed" style={{ borderColor: cssVar("secant") }} />
              Road two (5 up, 8 across)
            </span>
          }
          checked={state.other === "two"}
          onChange={(on) => update({ other: on ? "two" : null })}
          testId="toggle-road"
        />
      )}
    </section>
  );
}
