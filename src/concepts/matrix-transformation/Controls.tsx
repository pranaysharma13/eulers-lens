"use client";

import { Button } from "@/components/controls/Button";
import { NumberField } from "@/components/controls/NumberField";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import { ENTRY_LIMIT, PRESETS, sameMatrix, type MatrixControl, type MatrixState } from "./math";

const ENTRIES: readonly { key: "a" | "b" | "c" | "d"; color: PaletteName; label: string }[] = [
  { key: "a", color: "basisI", label: "a (row 1, column 1)" },
  { key: "b", color: "basisJ", label: "b (row 1, column 2)" },
  { key: "c", color: "basisI", label: "c (row 2, column 1)" },
  { key: "d", color: "basisJ", label: "d (row 2, column 2)" },
];

const TOGGLES = [
  ["grid", "showTransformedGrid", "Transformed grid"],
  ["unitSquare", "showUnitSquare", "Unit square"],
  ["sample", "showSample", "Sample vector v"],
  ["snap", "snap", "Snap to 0.5"],
] as const;

export function Controls({
  state,
  update,
  isEnabled,
  play,
  mode,
}: ConceptViewProps<MatrixState, MatrixControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  const showProgress = mode === "sandbox";
  const any = isEnabled("presets") || isEnabled("animate") || isEnabled("entries") || toggles.length > 0 || showProgress;
  if (!any) return null;

  return (
    <section aria-label="Controls" className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4">
      {isEnabled("presets") && (
        <div>
          <p className="text-sm font-medium">Presets</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PRESETS.map((p) => (
              <Button
                key={p.id}
                aria-pressed={sameMatrix(state, p.m)}
                onClick={() => update({ ...p.m, progress: 1 })}
                data-testid={`preset-${p.id}`}
                className={sameMatrix(state, p.m) ? "border-accent! text-accent" : undefined}
              >
                {p.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {isEnabled("animate") && (
        <Button
          variant="primary"
          data-testid="play"
          onClick={() =>
            play([
              { to: { progress: 0 }, durationMs: 0, holdMs: 250 },
              { to: { progress: 1 }, durationMs: 2000 },
            ])
          }
        >
          ▶ Play identity → A
        </Button>
      )}
      {showProgress && (
        <Slider
          label="Morph progress t (identity → A)"
          value={state.progress}
          min={0}
          max={1}
          step={0.01}
          onChange={(progress) => update({ progress })}
          testId="progress-slider"
        />
      )}
      {isEnabled("entries") && (
        <fieldset>
          <legend className="text-sm font-medium">Matrix entries</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {ENTRIES.map((e) => (
              <div key={e.key} className="border-l-4 pl-2" style={{ borderColor: cssVar(e.color) }}>
                <NumberField
                  label={e.label}
                  value={state[e.key]}
                  min={-ENTRY_LIMIT}
                  max={ENTRY_LIMIT}
                  onCommit={(v) => {
                    const patch: Partial<MatrixState> = { progress: 1 };
                    patch[e.key] = v;
                    update(patch);
                  }}
                  testId={`entry-${e.key}`}
                />
              </div>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">Column 1 (a, c) is where î lands; column 2 (b, d) is where ĵ lands.</p>
        </fieldset>
      )}
      {toggles.map(([c, key, label]) => (
        <Toggle
          key={c}
          label={label}
          checked={state[key]}
          onChange={(v) => {
            const patch: Partial<MatrixState> = {};
            patch[key] = v;
            update(patch);
          }}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
