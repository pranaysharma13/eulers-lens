"use client";

import { Button } from "@/components/controls/Button";
import { NumberField } from "@/components/controls/NumberField";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar } from "@/lib/palette";
import { ENTRY_LIMIT, PRESETS, TWO_STAGES, firstName, productName, sameMat, secondName, type EntryId, type Mat, type MMControl, type MMState } from "./math";

const CUSTOM = "custom";

const ENTRY_OPTIONS: readonly { value: EntryId; label: string }[] = [
  { value: "11", label: "Row 1, column 1" },
  { value: "12", label: "Row 1, column 2" },
  { value: "21", label: "Row 2, column 1" },
  { value: "22", label: "Row 2, column 2" },
];

function MatrixInput({
  name,
  m,
  presets,
  entries,
  onChange,
}: {
  name: "A" | "B";
  m: Mat;
  presets: boolean;
  entries: boolean;
  onChange: (m: Mat) => void;
}) {
  const match = PRESETS.find((p) => sameMat(p.m, m));
  const options = [...PRESETS.map((p) => ({ value: p.id as string, label: p.label })), { value: CUSTOM, label: "Your own entries" }];
  const cells = [
    { key: "a", label: "row 1, col 1", color: "basisI" },
    { key: "b", label: "row 1, col 2", color: "basisJ" },
    { key: "c", label: "row 2, col 1", color: "basisI" },
    { key: "d", label: "row 2, col 2", color: "basisJ" },
  ] as const;
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium">Matrix {name}</legend>
      {presets && (
        <Select<string>
          label={`Preset for ${name}`}
          value={match ? match.id : CUSTOM}
          options={options}
          onChange={(id) => {
            const p = PRESETS.find((q) => q.id === id);
            if (p) onChange(p.m);
          }}
          testId={`preset-${name}`}
        />
      )}
      {entries && (
        <div className="grid grid-cols-2 gap-2">
          {cells.map((cell) => (
            <div key={cell.key} className="border-l-4 pl-2" style={{ borderColor: cssVar(cell.color) }}>
              <NumberField
                label={`${name}: ${cell.label}`}
                value={m[cell.key]}
                min={-ENTRY_LIMIT}
                max={ENTRY_LIMIT}
                onCommit={(v) => onChange({ ...m, [cell.key]: v })}
                testId={`entry-${name}-${cell.key}`}
              />
            </div>
          ))}
        </div>
      )}
    </fieldset>
  );
}

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<MMState, MMControl> & { mode: "guided" | "sandbox" }) {
  const any = (["play", "stage", "presetsA", "presetsB", "entriesA", "entriesB", "swap", "square", "ghost", "entry"] as const).some(isEnabled);
  if (!any) return null;
  const showA = isEnabled("presetsA") || isEnabled("entriesA");
  const showB = isEnabled("presetsB") || isEnabled("entriesB");
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("play") && (
        <div>
          <Button variant={mode === "sandbox" ? "primary" : "secondary"} onClick={() => play(TWO_STAGES)} data-testid="play-stages">
            ▶ Play: {firstName(state)} first, then {secondName(state)}
          </Button>
        </div>
      )}
      {isEnabled("stage") && (
        <Slider
          label={`Stage: 0 → 1 applies ${firstName(state)}, 1 → 2 then applies ${secondName(state)}`}
          value={state.progress}
          min={0}
          max={2}
          step={0.01}
          onChange={(progress) => update({ progress })}
          testId="stage-slider"
        />
      )}
      {(showA || showB) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {showA && <MatrixInput name="A" m={state.A} presets={isEnabled("presetsA")} entries={isEnabled("entriesA")} onChange={(A) => update({ A })} />}
          {showB && <MatrixInput name="B" m={state.B} presets={isEnabled("presetsB")} entries={isEnabled("entriesB")} onChange={(B) => update({ B })} />}
        </div>
      )}
      {isEnabled("swap") && (
        <Toggle
          label={`Swap the order (now ${productName(state)}: ${firstName(state)} acts first)`}
          checked={state.swap}
          onChange={(swap) => update({ swap })}
          testId="toggle-swap"
        />
      )}
      {isEnabled("square") && (
        <Toggle
          label={
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-0.5 w-4" style={{ background: cssVar("area") }} />
              Unit square and its area
            </span>
          }
          checked={state.showSquare}
          onChange={(showSquare) => update({ showSquare })}
          testId="toggle-square"
        />
      )}
      {isEnabled("ghost") && (
        <Toggle label="Show the other order, dashed (at the end)" checked={state.showGhost} onChange={(showGhost) => update({ showGhost })} testId="toggle-ghost" />
      )}
      {isEnabled("entry") && (
        <Select<EntryId>
          label={`Entry of ${productName(state)} to spell out`}
          value={state.entry}
          options={ENTRY_OPTIONS}
          onChange={(entry) => update({ entry })}
          testId="entry-select"
        />
      )}
    </section>
  );
}
