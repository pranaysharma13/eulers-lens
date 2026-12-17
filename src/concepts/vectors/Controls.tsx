"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import { C_RANGE, ST_RANGE, oneSolutionOnLine, solve, type VectorsControl, type VectorsState } from "./math";

type ToggleKey = "showComponents" | "showScaled" | "showSum" | "showCombo" | "showSpan" | "snap";

const TOGGLES: readonly (readonly [VectorsControl, ToggleKey, string, PaletteName | null])[] = [
  ["components", "showComponents", "Components of u", "basisI"],
  ["scaled", "showScaled", "Scaled vector c·u", "basisI"],
  ["sum", "showSum", "Sum u + v", "vector"],
  ["combo", "showCombo", "Combination s·u + t·v and target T", "vector"],
  ["span", "showSpan", "Span of u and v", "grid"],
  ["snap", "snap", "Snap to 0.5", null],
];

/** The (s, t) that "Solve" animates to, or null when there is none inside the slider range. */
export function solveTarget(state: VectorsState): [number, number] | null {
  const sol = solve(state);
  if (sol.kind === "unique") {
    const inRange = Math.max(Math.abs(sol.s), Math.abs(sol.t)) <= ST_RANGE[1];
    return inRange ? [sol.s, sol.t] : null;
  }
  const one = oneSolutionOnLine(state);
  return one && Math.max(Math.abs(one[0]), Math.abs(one[1])) <= ST_RANGE[1] ? one : null;
}

export function Controls({
  state,
  update,
  isEnabled,
  play,
}: ConceptViewProps<VectorsState, VectorsControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  const any = isEnabled("c") || isEnabled("s") || isEnabled("t") || isEnabled("solve") || toggles.length > 0;
  if (!any) return null;
  const goal = solveTarget(state);

  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("c") && (
        <Slider
          label="c (scalar)"
          value={state.c}
          min={C_RANGE[0]}
          max={C_RANGE[1]}
          step={0.05}
          onChange={(c) => update({ c, showScaled: true })}
          testId="c-slider"
        />
      )}
      {isEnabled("s") && (
        <div className="border-l-4 pl-2" style={{ borderColor: cssVar("basisI") }}>
          <Slider label="s (how much u)" value={state.s} min={ST_RANGE[0]} max={ST_RANGE[1]} step={0.01} onChange={(s) => update({ s })} testId="s-slider" />
        </div>
      )}
      {isEnabled("t") && (
        <div className="border-l-4 pl-2" style={{ borderColor: cssVar("basisJ") }}>
          <Slider label="t (how much v)" value={state.t} min={ST_RANGE[0]} max={ST_RANGE[1]} step={0.01} onChange={(t) => update({ t })} testId="t-slider" />
        </div>
      )}
      {isEnabled("solve") && state.showCombo && (
        <Button
          variant="primary"
          data-testid="solve"
          disabled={goal === null}
          onClick={() => goal && play([{ to: { s: goal[0], t: goal[1] }, durationMs: 1200 }])}
        >
          ▶ Solve for s and t
        </Button>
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
          onChange={(val) => {
            const patch: Partial<VectorsState> = {};
            patch[key] = val;
            update(patch);
          }}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
