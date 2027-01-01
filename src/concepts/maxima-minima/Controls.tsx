"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num, tidy } from "@/lib/math/terms";
import { FN_IDS, FNS, fnOf, fresh, placeText, snap, type HighControl, type HighState } from "./math";

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<HighState, HighControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const fn = fnOf(state);
  const graph = state.view === "graph";
  const can = {
    fn: !story && isEnabled("fn"),
    view: !story && fn.id === "sprinkler" && isEnabled("view"),
    x: isEnabled("x"),
    ends: graph && isEnabled("ends"),
    flow: story && isEnabled("flow"),
  };
  if (!Object.values(can).some(Boolean)) return null;
  const x = snap(state.x, fn.step, fn.domain);
  const pointName = fn.id === "sprinkler" ? "Angle θ" : fn.id === "trail" ? "Point, kilometers from the start" : "Point x";
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {can.fn && (
        <Group label="What to look at">
          {FN_IDS.map((id) => (
            <Button key={id} aria-pressed={fn.id === id} onClick={() => update(fresh(id))} data-testid={`fn-${id}`}>
              {FNS[id].name}
            </Button>
          ))}
        </Group>
      )}
      {can.view && (
        <Group label="Picture">
          <Button aria-pressed={graph} onClick={() => update({ view: "graph" })} data-testid="view-graph">
            Graph
          </Button>
          <Button aria-pressed={!graph} onClick={() => update({ view: "garden" })} data-testid="view-garden">
            Garden
          </Button>
        </Group>
      )}
      {can.flow && (
        <>
          <Slider label="Follow one drop" value={Math.round(state.flow * 100)} min={0} max={100} step={1} onChange={(v) => update({ flow: tidy(v / 100) })} display={`${Math.round(state.flow * 100)}% of its flight`} testId="flow-slider" />
          <div>
            <Button onClick={() => play([{ to: { flow: 0 }, durationMs: 0 }, { to: { flow: 1 }, durationMs: 2200 }])} data-testid="flow-play">
              Turn on the water again
            </Button>
          </div>
        </>
      )}
      {can.x && <Slider label={pointName} value={x} min={fn.domain[0]} max={fn.domain[1]} step={fn.step} onChange={(v) => update({ x: snap(v, fn.step, fn.domain) })} display={placeText(fn, state.x)} valueText={fn.ux === "°" ? `${num(state.x)} degrees` : placeText(fn, state.x)} testId="x-slider" />}
      {can.ends && (
        <>
          <Slider label="Start of the stretch" value={state.a} min={fn.domain[0]} max={fn.domain[1]} step={fn.endStep} onChange={(v) => update({ a: Math.min(snap(v, fn.endStep, fn.domain), tidy(state.b - fn.endStep)) })} display={placeText(fn, state.a)} testId="a-slider" />
          <Slider label="End of the stretch" value={state.b} min={fn.domain[0]} max={fn.domain[1]} step={fn.endStep} onChange={(v) => update({ b: Math.max(snap(v, fn.endStep, fn.domain), tidy(state.a + fn.endStep)) })} display={placeText(fn, state.b)} testId="b-slider" />
        </>
      )}
    </section>
  );
}
