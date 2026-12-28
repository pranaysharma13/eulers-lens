"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { FACTORS, FACTOR_STEP, FIND_HALF, HALF, LINES, MAX_STEPS, PRESETS, RATES, STARTS, decimal, firstShown, group, hundredths, stepsDone, type GrowthControl, type GrowthState } from "./math";

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<GrowthState, GrowthControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const can = {
    n: isEnabled("n"),
    lo: story && isEnabled("lo"),
    groups: story && isEnabled("groups"),
    half: story && isEnabled("half"),
    rate: story && isEnabled("rate"),
    start: !story && isEnabled("start"),
    factor: !story && isEnabled("factor"),
    line: !story && isEnabled("line"),
  };
  if (!Object.values(can).some(Boolean)) return null;
  const done = stepsDone(state);
  const [min, max] = story ? [state.from, state.to] : [0, MAX_STEPS];
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {can.start && (
        <div>
          <p className="text-sm font-medium">Start</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Start">
            {STARTS.map((v) => (
              <Button key={v} aria-pressed={state.start === v} onClick={() => update({ start: v })} data-testid={`start-${hundredths(v)}`}>
                {v}
              </Button>
            ))}
          </div>
        </div>
      )}
      {can.factor && (
        <>
          <Slider label="Factor at each step" value={state.factor} min={FACTORS[0]} max={FACTORS[1]} step={FACTOR_STEP} onChange={(factor) => update({ factor })} display={`× ${decimal(state.factor)}`} valueText={`times ${decimal(state.factor)}`} testId="factor-slider" />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Factors to try">
            {PRESETS.map((p) => (
              <Button key={p.label} aria-pressed={hundredths(state.factor) === hundredths(p.factor)} onClick={() => update({ factor: p.factor })} data-testid={`factor-${hundredths(p.factor)}`}>
                × {p.label}
              </Button>
            ))}
          </div>
        </>
      )}
      {can.n && <Slider label={state.unit === "days" ? "Day" : state.unit === "years" ? "Years" : "Steps"} value={done} min={min} max={max} step={1} onChange={(n) => update({ n })} testId="n-slider" />}
      {can.rate && (
        <Slider label="Growth per year" value={hundredths(state.factor) - 100} min={RATES[0]} max={RATES[1]} step={1} onChange={(r) => update({ factor: 1 + r / 100, n: state.to })} display={`${hundredths(state.factor) - 100}%`} valueText={`${hundredths(state.factor) - 100} percent`} testId="rate-slider" />
      )}
      {can.lo && <Slider label="Go back to step" value={firstShown(state)} min={state.from} max={state.to} step={1} onChange={(lo) => update({ lo })} testId="lo-slider" />}
      {can.groups && (
        <>
          <Slider label="First doublings" value={state.split} min={1} max={4} step={1} onChange={(split) => update({ split, n: split + state.rest })} testId="split-slider" />
          <Slider label="Then doublings" value={state.rest} min={1} max={4} step={1} onChange={(rest) => update({ rest, n: state.split + rest })} testId="rest-slider" />
        </>
      )}
      {can.half && (
        <>
          <Slider label="Factor for half a step" value={state.root ? Math.SQRT2 : state.half} min={HALF[0]} max={HALF[1]} step={0.01} onChange={(half) => update({ half, root: false })} display={state.root ? "√2" : decimal(state.half)} valueText={state.root ? "square root of 2" : decimal(state.half)} testId="half-slider" />
          <div className="flex flex-wrap gap-2">
            <Button aria-pressed={state.root} onClick={() => update({ root: true })} data-testid="use-root">
              Use √2
            </Button>
            <Button onClick={() => play(FIND_HALF)} data-testid="play-again">
              ▶ Watch it again
            </Button>
          </div>
        </>
      )}
      {can.line && (
        <div>
          <p className="text-sm font-medium">Race a straight line that adds</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="What the straight line adds at each step">
            {LINES.map((v) => (
              <Button key={v} aria-pressed={state.line === v} onClick={() => update({ line: v })} data-testid={`line-${v}`}>
                {v === 0 ? "no line" : group(String(v))}
              </Button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
