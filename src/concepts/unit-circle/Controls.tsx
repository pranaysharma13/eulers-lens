"use client";

import { Button } from "@/components/controls/Button";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import { UNROLL, radText, type UCControl, type UCState, type Units } from "./math";

type ToggleKey = "snap15" | "showTriangle" | "showTan" | "showWave" | "showRadian";

const TOGGLES: readonly (readonly [UCControl, ToggleKey, string, PaletteName | null])[] = [
  ["snap", "snap15", "Snap to multiples of 15°", null],
  ["triangle", "showTriangle", "cos and sin legs", "input"],
  ["tan", "showTan", "tan θ on the line x = 1", "slope"],
  ["wave", "showWave", "Unroll: sin θ against θ", "output"],
  ["radian", "showRadian", "Mark of 1 radian", "point"],
];

const UNITS: readonly { value: Units; label: string }[] = [
  { value: "deg", label: "Degrees" },
  { value: "rad", label: "Radians" },
];


export function Controls({ state, update, isEnabled, play }: ConceptViewProps<UCState, UCControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  if (!isEnabled("theta") && !isEnabled("units") && !isEnabled("play") && toggles.length === 0) return null;
  const r = radText(state.deg);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("theta") && (
        <div className="border-l-4 pl-2" style={{ borderColor: cssVar("area") }}>
          <Slider
            label="θ (degrees)"
            value={Math.min(state.deg, 359)}
            min={0}
            max={359}
            step={state.snap15 ? 15 : 1}
            onChange={(deg) => update({ deg, sweep: false })}
            valueText={`θ = ${state.deg} degrees, ${r.full} radians`}
            testId="theta-slider"
          />
        </div>
      )}
      {isEnabled("units") && <Select<Units> label="Angle label in the picture" value={state.units} options={UNITS} onChange={(units) => update({ units })} testId="units-select" />}
      {isEnabled("play") && (
        <div>
          <Button onClick={() => play(UNROLL)} data-testid="play-unroll">
            Play the unroll (0° to 360°)
          </Button>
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
          onChange={(v) => update({ [key]: v } as Partial<UCState>)}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
