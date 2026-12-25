"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/controls/Button";
import { NumberField } from "@/components/controls/NumberField";
import { Select } from "@/components/controls/Select";
import { Toggle } from "@/components/controls/Toggle";
import { SmallMatrix } from "@/components/SmallMatrix";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import { ENTRY_LIMIT, PRESETS, SHAPES, sameMatrix, type DetControl, type DetState, type ShapeId } from "./math";

const ENTRIES: readonly { key: "a" | "b" | "c" | "d"; color: PaletteName; label: string }[] = [
  { key: "a", color: "basisI", label: "a (row 1, column 1)" },
  { key: "b", color: "basisJ", label: "b (row 1, column 2)" },
  { key: "c", color: "basisI", label: "c (row 2, column 1)" },
  { key: "d", color: "basisJ", label: "d (row 2, column 2)" },
];

const SHAPE_OPTIONS: readonly { value: ShapeId; label: string }[] = [
  { value: "none", label: "No extra shape" },
  { value: "triangle", label: SHAPES.triangle.label },
  { value: "rectangle", label: SHAPES.rectangle.label },
  { value: "puddle", label: SHAPES.puddle.label },
];

type ToggleKey = "showGrid" | "showUnitSquare" | "showOrientation" | "showBox" | "snap";

const TOGGLES: readonly (readonly [DetControl, ToggleKey, ReactNode])[] = [
  ["grid", "showGrid", "Transformed grid"],
  ["unitSquare", "showUnitSquare", "Unit square"],
  ["orientation", "showOrientation", "Orientation arrow (î → ĵ)"],
  ["box", "showBox", <>Box picture (for <SmallMatrix r1={[3, 1]} r2={[1, 2]} />)</>],
  ["snap", "snap", "Snap to 0.5"],
];

export function Controls({ state, update, isEnabled }: ConceptViewProps<DetState, DetControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  const any = isEnabled("presets") || isEnabled("entries") || isEnabled("shape") || toggles.length > 0;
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
                onClick={() => update(p.id === "box" ? { ...p.m, showBox: true } : { ...p.m })}
                data-testid={`preset-${p.id}`}
              >
                {p.label}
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
              <div key={e.key} className="border-l-4 pl-2" style={{ borderColor: cssVar(e.color) }}>
                <NumberField
                  label={e.label}
                  value={state[e.key]}
                  min={-ENTRY_LIMIT}
                  max={ENTRY_LIMIT}
                  onCommit={(v) => {
                    const patch: Partial<DetState> = {};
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
      {isEnabled("shape") && (
        <Select label="Extra shape" value={state.shape} options={SHAPE_OPTIONS} onChange={(shape) => update({ shape })} testId="shape-select" />
      )}
      {toggles.map(([c, key, label]) => (
        <Toggle
          key={c}
          label={label}
          checked={state[key]}
          onChange={(v) => {
            const patch: Partial<DetState> = {};
            patch[key] = v;
            update(patch);
          }}
          testId={`toggle-${c}`}
        />
      ))}
    </section>
  );
}
