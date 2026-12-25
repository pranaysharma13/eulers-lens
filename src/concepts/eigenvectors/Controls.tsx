"use client";

import { Button } from "@/components/controls/Button";
import { NumberField } from "@/components/controls/NumberField";
import { Toggle } from "@/components/controls/Toggle";
import { SmallMatrix } from "@/components/SmallMatrix";
import type { ConceptViewProps, StepKeyframe } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import { ENTRY_LIMIT, MAGNET_DEG, PRESETS, sameMatrix, type EigenControl, type EigenState } from "./math";

const ENTRIES: readonly { key: "a" | "b" | "c" | "d"; label: string }[] = [
  { key: "a", label: "a (row 1, column 1)" },
  { key: "b", label: "b (row 1, column 2)" },
  { key: "c", label: "c (row 2, column 1)" },
  { key: "d", label: "d (row 2, column 2)" },
];

type ToggleKey = "showGrid" | "showLine" | "showEigenLines" | "magnet" | "snap";

const TOGGLES: readonly (readonly [EigenControl, ToggleKey, string, PaletteName | null])[] = [
  ["eigenLines", "showEigenLines", "Eigen-lines", "eigen"],
  ["line", "showLine", "v's line", "vector"],
  ["grid", "showGrid", "Transformed grid", "grid"],
  ["magnet", "magnet", `Snap v onto eigen-lines (within ${MAGNET_DEG}°)`, null],
  ["snap", "snap", "Entries snap to 0.5", null],
];

/**
 * One full turn of v, starting from the positive x-axis. θ may reach 2π only while sweeping is true;
 * the instant last keyframe clears it, which wraps θ to 0 (the same point), so the readout ends at 0°.
 */
export const SWEEP: readonly StepKeyframe<EigenState>[] = [
  { to: { theta: 0, sweeping: false }, durationMs: 0, holdMs: 200 },
  { to: { theta: 2 * Math.PI, sweeping: true }, durationMs: 8000 },
  { to: { sweeping: false }, durationMs: 0 },
];

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<EigenState, EigenControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  const any = isEnabled("sweep") || isEnabled("presets") || isEnabled("entries") || toggles.length > 0;
  if (!any) return null;

  return (
    <section aria-label="Controls" className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4">
      {isEnabled("sweep") && (
        <Button variant="primary" data-testid="sweep" onClick={() => play(SWEEP)}>
          ▶ Sweep v once around the circle
        </Button>
      )}
      {isEnabled("presets") && (
        <div>
          <p className="text-sm font-medium">Presets</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PRESETS.map((p) => (
              <Button
                key={p.id}
                aria-pressed={sameMatrix(state, p.m)}
                onClick={() => update({ ...p.m })}
                aria-label={p.typeset ? p.label : undefined}
                data-testid={`preset-${p.id}`}
              >
                {p.typeset ? <span className="text-lg leading-none"><SmallMatrix r1={[p.m.a, p.m.b]} r2={[p.m.c, p.m.d]} /></span> : p.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {isEnabled("entries") && (
        <fieldset>
          <legend className="text-sm font-medium">Matrix entries</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {ENTRIES.map((e) => (
              <NumberField
                key={e.key}
                label={e.label}
                value={state[e.key]}
                min={-ENTRY_LIMIT}
                max={ENTRY_LIMIT}
                onCommit={(v) => {
                  const patch: Partial<EigenState> = {};
                  patch[e.key] = v;
                  update(patch);
                }}
                testId={`entry-${e.key}`}
              />
            ))}
          </div>
        </fieldset>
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
          onChange={(v) => {
            const patch: Partial<EigenState> = {};
            patch[key] = v;
            update(patch);
          }}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
