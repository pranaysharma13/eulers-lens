"use client";

import { Button } from "@/components/controls/Button";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { EVENTS, MAX_ROLLS, ROLL_STEP, TOTALS, sameEvent, toggleTotal, withTotal, type ProbControl, type ProbMode, type ProbState } from "./math";

const MODES: readonly { value: ProbMode; label: string }[] = [
  { value: "two", label: "The 36 outcomes" },
  { value: "rolls", label: "Roll the dice" },
];

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<ProbState, ProbControl> & { mode: "guided" | "sandbox" }) {
  const two = state.mode === "two";
  const rolling = state.mode === "rolls";
  const show = {
    mode: isEnabled("mode"),
    presets: two && isEnabled("presets"),
    totals: two && isEnabled("totals"),
    stack: two && isEnabled("stack"),
    labels: two && isEnabled("labels"),
    rolls: rolling && isEnabled("rolls"),
    again: rolling && isEnabled("again"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.mode && <Select<ProbMode> label="Picture" value={state.mode} options={MODES} onChange={(mode) => update({ mode })} testId="mode-select" />}
      {show.stack && (
        <div className="flex flex-wrap gap-2">
          <Button disabled={state.t === 1} onClick={() => play([{ to: { t: 1 }, durationMs: 1600 }])} data-testid="stack">
            Stack by total
          </Button>
          <Button disabled={state.t === 0} onClick={() => play([{ to: { t: 0 }, durationMs: 1600 }])} data-testid="unstack">
            Back to the grid
          </Button>
        </div>
      )}
      {show.presets && (
        <div>
          <p className="text-sm font-medium">Select an event</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {EVENTS.map((e) => (
              <Button key={e.id} aria-pressed={sameEvent(state.event, e.event)} onClick={() => update({ event: e.event })} data-testid={`event-${e.id}`}>
                {e.label}
              </Button>
            ))}
            <Button disabled={state.event.length === 0} onClick={() => update({ event: [] })} data-testid="event-clear">
              Clear
            </Button>
          </div>
        </div>
      )}
      {show.totals && (
        <div role="group" aria-label="Add or remove a whole total">
          <p className="text-sm font-medium">Add or remove a whole total</p>
          <div className="mt-2 grid grid-cols-6 gap-1.5">
            {TOTALS.map((t) => (
              <Button
                key={t}
                className="px-0! font-mono"
                aria-pressed={withTotal(t).every((i) => state.event.includes(i))}
                onClick={() => update((s) => ({ ...s, event: toggleTotal(s.event, t) }))}
                data-testid={`total-${t}`}
              >
                {t}
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.labels && <Toggle label="Show the total in each square" checked={state.showTotals} onChange={(v) => update({ showTotals: v })} testId="toggle-totals" />}
      {show.rolls && <Slider label="Rolls" value={state.rolls} min={0} max={MAX_ROLLS} step={ROLL_STEP} onChange={(rolls) => update({ rolls })} valueText={`${state.rolls} rolls`} testId="rolls-slider" />}
      {show.again && (
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => play([{ to: { seed: state.seed + 1, rolls: 0 }, durationMs: 0 }, { to: { rolls: state.rolls || 600 }, durationMs: 1600 }])} data-testid="roll-again">
            Roll again
          </Button>
          <span className="text-sm text-muted" data-testid="run-number">
            Run {state.seed}
          </span>
        </div>
      )}
    </section>
  );
}
