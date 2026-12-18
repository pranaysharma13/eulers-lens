"use client";

import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import type { CoordControl, CoordState } from "./math";

type ToggleKey = "showGuides" | "showQuadrants" | "showReflections" | "showQ" | "showMidpoint" | "fine";

const TOGGLES: readonly (readonly [CoordControl, ToggleKey, string, PaletteName | null])[] = [
  ["guides", "showGuides", "Guides to the axes", "input"],
  ["quadrants", "showQuadrants", "Quadrant labels", "grid"],
  ["reflections", "showReflections", "Reflections of P", "slope"],
  ["q", "showQ", "Second point Q", "vector"],
  ["midpoint", "showMidpoint", "Midpoint of PQ", "area"],
  ["fine", "fine", "Fine grid (0.01 instead of 0.5)", null],
];

export function Controls({ state, update, isEnabled }: ConceptViewProps<CoordState, CoordControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  if (toggles.length === 0) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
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
          onChange={(val) => {
            const patch: Partial<CoordState> = { [key]: val };
            // The midpoint needs Q.
            if (key === "showMidpoint" && val) patch.showQ = true;
            if (key === "showQ" && !val) patch.showMidpoint = false;
            update(patch);
          }}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
