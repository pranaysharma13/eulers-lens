"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { HOURS, MAX, PATTERN, REACHES, TEMPS, num, whenText, type NegControl, type NegState, type Op } from "./math";

const OPS: readonly { value: Op; label: string }[] = [
  { value: "add", label: "Add" },
  { value: "sub", label: "Subtract" },
  { value: "mul", label: "Multiply" },
];

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<NegState, NegControl> & { mode: "guided" | "sandbox" }) {
  const { view, op, a, b, reach, times } = state;
  const story = mode === "guided";
  const max = story ? 5 : MAX;
  const line = view === "line";
  const show = {
    temp: view === "thermo" && isEnabled("temp"),
    op: line && isEnabled("op"),
    ab: line && isEnabled("ab"),
    factor: line && op === "mul" && story && isEnabled("factor"),
    again: line && op === "mul" && isEnabled("again"),
    reach: line && isEnabled("reach"),
    hours: view === "clock" && isEnabled("hours"),
    rows: view === "pattern" && isEnabled("rows"),
    b: view === "pattern" && isEnabled("b"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  /** Watch the second arrow, or the line, move again. */
  const replay = () => play(op === "mul" ? [{ to: { times: 0 }, durationMs: 0 }, { to: { times: 1 }, durationMs: 1500 }] : [{ to: { walk: 0 }, durationMs: 0 }, { to: { walk: 1 }, durationMs: 1200 }]);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.temp && <Slider label="Temperature" value={a} min={TEMPS[0]} max={TEMPS[1]} step={1} onChange={(v) => update({ a: v })} display={`${num(a)} °C`} testId="temp-slider" />}
      {show.op && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="What to do with a and b">
          {OPS.filter((o) => !story || o.value !== "mul").map((o) => (
            <Button key={o.value} aria-pressed={op === o.value} onClick={() => update({ op: o.value, walk: 1, times: 1 })} data-testid={`op-${o.value}`}>
              {o.label}
            </Button>
          ))}
        </div>
      )}
      {show.ab && (
        <>
          <Slider label="a" value={a} min={-max} max={max} step={1} onChange={(v) => update({ a: v, walk: 1, times: 1 })} testId="a-slider" />
          <Slider label="b" value={b} min={-max} max={max} step={1} onChange={(v) => update({ b: v, walk: 1, times: 1 })} testId="b-slider" />
        </>
      )}
      {show.factor && (
        <div>
          <p className="text-sm font-medium">Multiply every number by</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Multiply every number by">
            {(a > 0 ? [1, 2, 3] : [-1, -2]).map((v) => (
              <Button key={v} aria-pressed={a === v} onClick={() => play([{ to: { a: v, times: 0 }, durationMs: 0 }, { to: { times: 1 }, durationMs: 1500 }])} data-testid={`factor-${v}`}>
                {num(v)}
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.again && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={replay} data-testid="replay">
            ▶ Move the line again
          </Button>
          {a === -1 && (
            <Button disabled={times !== 1} onClick={() => play([{ to: { times: 2 }, durationMs: 1500 }])} data-testid="once-more">
              One more half turn
            </Button>
          )}
        </div>
      )}
      {show.reach && (
        <div>
          <p className="text-sm font-medium">Line reaches to</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Line reaches to">
            {REACHES.map((v) => (
              <Button key={v} aria-pressed={reach === v} onClick={() => update({ reach: v })} data-testid={`reach-${v}`}>
                {v}
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.hours && <Slider label="Clock" value={state.hours} min={HOURS[0]} max={HOURS[1]} step={0.5} onChange={(v) => update({ hours: v })} display={whenText(state.hours)} valueText={whenText(state.hours)} testId="hours-slider" />}
      {show.rows && <Slider label="Lines shown" value={state.rows} min={1} max={PATTERN.length} step={1} onChange={(v) => update({ rows: v })} testId="rows-slider" />}
      {show.b && <Slider label="Second number" value={b} min={-3} max={3} step={1} onChange={(v) => update({ b: v })} testId="pattern-b-slider" />}
    </section>
  );
}
