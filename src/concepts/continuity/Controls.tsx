"use client";

import { Button } from "@/components/controls/Button";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps, StepKeyframe } from "@/lib/concepts/types";
import {
  BISECT_START,
  CONT_FN_IDS,
  CONT_FUNCTIONS,
  MAX_HALVINGS,
  PATCH_RANGE,
  PATCH_STEP,
  bisectionSequence,
  correctSide,
  halve,
  halvings,
  penEnd,
  penStart,
  type ContControl,
  type ContFnId,
  type ContMode,
  type ContState,
} from "./math";

const FN_OPTIONS = CONT_FN_IDS.map((id) => ({ value: id, label: `f(x) = ${CONT_FUNCTIONS[id].label}` }));

const MODES: readonly { id: ContMode; label: string }[] = [
  { id: "graph", label: "Pen test" },
  { id: "bisect", label: "Halving" },
  { id: "temp", label: "Temperature" },
];

/** The pen draws the whole graph from the left edge of the view. */
export function penKeyframes(fn: ContFnId, durationMs = 3500): StepKeyframe<ContState>[] {
  return [
    { to: { pen: penStart(fn) }, durationMs: 0, holdMs: 200 },
    { to: { pen: penEnd(fn) }, durationMs },
  ];
}

/** Halving k times from [lo, hi], always keeping the half with the sign change. */
export function halvingKeyframes(lo: number, hi: number, k: number): StepKeyframe<ContState>[] {
  const frames: StepKeyframe<ContState>[] = [];
  let cur: [number, number] = [lo, hi];
  for (let i = 0; i < k; i++) {
    const side = correctSide(cur[0], cur[1]);
    if (side === null) break;
    cur = halve(cur[0], cur[1], side);
    frames.push({ to: { lo: cur[0], hi: cur[1] }, durationMs: 0, holdMs: 700 });
  }
  return frames;
}

/** The interval after 7 correct halvings (width 1/128, the first width ≤ 0.01). */
export const SEVEN = bisectionSequence(7)[7];

export function Controls({
  state,
  update,
  isEnabled,
  play,
}: ConceptViewProps<ContState, ContControl> & { mode: "guided" | "sandbox" }) {
  const graph = state.mode === "graph";
  const showFn = isEnabled("function") && graph;
  const showPen = isEnabled("pen") && graph;
  const showPatch = isEnabled("patch") && graph && state.fn === "hole";
  const showBisect = isEnabled("bisect") && state.mode === "bisect";
  const showMode = isEnabled("mode");
  if (!showMode && !showFn && !showPen && !showPatch && !showBisect) return null;

  const done = halvings(state.lo, state.hi);
  const atMax = done >= MAX_HALVINGS;
  const canAuto = correctSide(state.lo, state.hi) !== null && !atMax;

  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {showMode && (
        <fieldset>
          <legend className="text-sm font-medium">Picture</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {MODES.map((m) => (
              <Button key={m.id} aria-pressed={state.mode === m.id} onClick={() => update({ mode: m.id })} data-testid={`mode-${m.id}`}>
                {m.label}
              </Button>
            ))}
          </div>
        </fieldset>
      )}
      {showFn && (
        <Select
          label="Function"
          value={state.fn}
          options={FN_OPTIONS}
          onChange={(fn) => update({ fn, pen: penEnd(fn) })}
          testId="fn-select"
        />
      )}
      {showPen && (
        <Button variant="primary" onClick={() => play(penKeyframes(state.fn))} data-testid="pen-draw">
          ▶ Draw with the pen
        </Button>
      )}
      {showPatch && (
        <>
          <Toggle label="Define f(1)" checked={state.patchOn} onChange={(patchOn) => update({ patchOn })} testId="toggle-patch" />
          {state.patchOn && (
            <Slider
              label="f(1)"
              value={state.patch}
              min={PATCH_RANGE[0]}
              max={PATCH_RANGE[1]}
              step={PATCH_STEP}
              onChange={(patch) => update({ patch })}
              valueText={`f(1) = ${state.patch}`}
              testId="patch-slider"
            />
          )}
        </>
      )}
      {showBisect && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={() => update(halveState(state, "left"))} disabled={atMax} data-testid="keep-left">
              Keep left half
            </Button>
            <Button onClick={() => update(halveState(state, "right"))} disabled={atMax} data-testid="keep-right">
              Keep right half
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="primary"
              onClick={() => play(halvingKeyframes(state.lo, state.hi, 7))}
              disabled={!canAuto}
              data-testid="halve-auto"
            >
              ▶ Halve 7 times
            </Button>
            <Button onClick={() => update({ lo: BISECT_START[0], hi: BISECT_START[1] })} data-testid="halve-restart">
              Start over
            </Button>
          </div>
          <p className="text-xs text-muted" data-testid="halvings">
            Halvings so far: {done} (at most {MAX_HALVINGS}).
          </p>
        </>
      )}
    </section>
  );
}

function halveState(s: ContState, side: "left" | "right"): Partial<ContState> {
  const [lo, hi] = halve(s.lo, s.hi, side);
  return { lo, hi };
}
