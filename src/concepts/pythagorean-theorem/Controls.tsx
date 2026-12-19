"use client";

import { Button } from "@/components/controls/Button";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import { C_RANGE, LEG_RANGE, LEG_STEP, type PyControl, type PyMode, type PyState } from "./math";

const MODES: readonly { value: PyMode; label: string }[] = [
  { value: "triangle", label: "Triangle and squares" },
  { value: "proof", label: "Rearrangement proof" },
  { value: "distance", label: "Distance between two points" },
];

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<PyState, PyControl> & { mode: "guided" | "sandbox" }) {
  const m = state.mode;
  const legs = m !== "distance";
  const showA = legs && isEnabled("a");
  const showB = legs && isEnabled("b");
  const showC = m === "triangle" && isEnabled("C");
  const showT = m === "proof" && isEnabled("t");
  const showSq = m === "triangle" && isEnabled("squares");
  const showUnits = m === "triangle" && isEnabled("units");
  if (!isEnabled("mode") && !showA && !showB && !showC && !showT && !showSq && !showUnits) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("mode") && <Select<PyMode> label="Picture" value={m} options={MODES} onChange={(mode) => update({ mode })} testId="mode-select" />}
      {showA && (
        <div className="border-l-4 pl-2" style={{ borderColor: cssVar("input") }}>
          <Slider label="a (first leg)" value={state.a} min={LEG_RANGE[0]} max={LEG_RANGE[1]} step={LEG_STEP} onChange={(a) => update({ a })} valueText={`a = ${fmt(state.a).text}`} testId="a-slider" />
        </div>
      )}
      {showB && (
        <div className="border-l-4 pl-2" style={{ borderColor: cssVar("output") }}>
          <Slider label="b (second leg)" value={state.b} min={LEG_RANGE[0]} max={LEG_RANGE[1]} step={LEG_STEP} onChange={(b) => update({ b })} valueText={`b = ${fmt(state.b).text}`} testId="b-slider" />
        </div>
      )}
      {showC && (
        <div className="border-l-4 pl-2" style={{ borderColor: cssVar("point") }}>
          <Slider label="Angle C between the legs (°)" value={state.C} min={C_RANGE[0]} max={C_RANGE[1]} step={1} onChange={(C) => update({ C })} valueText={`C = ${state.C} degrees`} testId="C-slider" />
        </div>
      )}
      {showT && (
        <>
          <Slider label="Slide the triangles" value={state.t} min={0} max={1} step={0.01} onChange={(t) => update({ t })} valueText={`${Math.round(state.t * 100)}% of the way`} testId="t-slider" />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => play([{ to: { t: 1 }, durationMs: 1800 }])} data-testid="play-slide">
              Slide into the corners
            </Button>
            <Button onClick={() => play([{ to: { t: 0 }, durationMs: 1800 }])} data-testid="play-back">
              Slide back
            </Button>
          </div>
        </>
      )}
      {showSq && <Toggle label="Squares on the sides" checked={state.showSquares} onChange={(v) => update({ showSquares: v })} testId="toggle-squares" />}
      {showUnits && <Toggle label="Unit squares (whole-number sides)" checked={state.showUnits} onChange={(v) => update({ showUnits: v })} testId="toggle-units" />}
    </section>
  );
}
