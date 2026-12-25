"use client";

import { Button } from "@/components/controls/Button";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import { SWING, type DotControl, type DotState } from "./math";

type ToggleKey = "showProjection" | "showAngle" | "same" | "snap";

const TOGGLES: readonly (readonly [DotControl, ToggleKey, string, PaletteName | null])[] = [
  ["angle", "showAngle", "Angle θ between the arrows", "input"],
  ["projection", "showProjection", "Shadow of u on the line of v", "vector"],
  ["same", "same", "Lock v to u (u·u)", null],
  ["snap", "snap", "Snap to 0.5", null],
];

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<DotState, DotControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  if (!isEnabled("sweep") && toggles.length === 0) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("sweep") && (
        <div>
          <Button onClick={() => play(SWING)} data-testid="play-swing" disabled={state.same}>
            Swing v once around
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
          onChange={(val) => update({ [key]: val } as Partial<DotState>)}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
