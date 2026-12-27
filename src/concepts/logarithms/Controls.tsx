"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { AB_RANGE, BASES, CHAIN, H_RANGE, HOPS, MAX_HOPS, MILLION, SLIDE, X_STOPS, isSet, scaleX, stepsDone, stopOf, tenths, xText, type Base, type LogControl, type LogState } from "./math";

const MOVES: readonly { label: string; num: number; den: number }[] = [
  { label: "× 2", num: 2, den: 1 },
  { label: "÷ 2", num: 1, den: 2 },
  { label: "× 10", num: 10, den: 1 },
  { label: "÷ 10", num: 1, den: 10 },
];

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<LogState, LogControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const { view } = state;
  const pair = view === "sum" || view === "slide";
  const can = {
    view: !story && isEnabled("view"),
    base: !story && view === "one" && isEnabled("base"),
    x: !story && view === "one" && isEnabled("x"),
    n: story && isEnabled("n"),
    h: story && isEnabled("h"),
    morph: story && isEnabled("morph"),
    a: pair && isEnabled("a"),
    b: pair && isEnabled("b"),
  };
  if (!Object.values(can).some(Boolean)) return null;
  const done = stepsDone(state);
  // The story adds lengths for whole numbers; the slide rule also has tenths.
  const step = view === "sum" ? 10 : 1;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {can.view && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Picture">
          <Button aria-pressed={view === "one"} onClick={() => update({ view: "one" })} data-testid="view-one">
            One number
          </Button>
          <Button aria-pressed={view === "slide"} onClick={() => update({ view: "slide", shift: 1 })} data-testid="view-slide">
            Slide rule
          </Button>
        </div>
      )}
      {can.base && (
        <div>
          <p className="text-sm font-medium">Count factors of</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Base">
            {(["2", "e", "10"] as const satisfies readonly Base[]).map((b) => (
              <Button key={b} aria-pressed={state.base === b} onClick={() => update({ base: b })} data-testid={`base-${b}`}>
                {b === "e" ? "e ≈ 2.718" : b}
              </Button>
            ))}
          </div>
        </div>
      )}
      {can.x && (
        <>
          <Slider label="The number x" value={stopOf(state.x)} min={0} max={X_STOPS.length - 1} step={1} onChange={(i) => update({ x: X_STOPS[i] })} display={xText(state)} valueText={`x = ${xText(state)}`} testId="x-slider" />
          <div className="flex flex-wrap gap-2" role="group" aria-label={`Change x by a factor. Now x = ${xText(state)} and ${BASES[state.base].name} counts`}>
            {MOVES.map((m) => {
              const next = scaleX(state.x, m.num, m.den);
              return (
                <Button key={m.label} disabled={next === null} onClick={() => next !== null && update({ x: next })} data-testid={`x-${m.num}-${m.den}`}>
                  {m.label}
                </Button>
              );
            })}
          </div>
        </>
      )}
      {can.n && view === "hops" && <Slider label="Doublings" value={done} min={0} max={MAX_HOPS} step={1} onChange={(n) => update({ n, zoom: n <= 3 ? 1 : 3 })} testId="n-slider" />}
      {can.n && view === "chain" && <Slider label="Doublings" value={done} min={0} max={CHAIN} step={1} onChange={(n) => update({ n })} testId="n-slider" />}
      {can.n && view === "million" && <Slider label="Factors of ten" value={done} min={0} max={MILLION} step={1} onChange={(n) => update({ n })} testId="n-slider" />}
      {can.h && <Slider label="Height on the curve" value={state.h} min={H_RANGE[0]} max={H_RANGE[1]} step={1} onChange={(h) => update({ h })} display={tenths(state.h)} valueText={`height ${tenths(state.h)}`} testId="h-slider" />}
      {can.a && <Slider label={view === "slide" ? "Put the upper 1 at" : "First number"} value={state.a} min={AB_RANGE[0]} max={AB_RANGE[1]} step={step} onChange={(a) => update({ a, shift: 1 })} display={tenths(state.a)} valueText={tenths(state.a)} testId="a-slider" />}
      {can.b && <Slider label={view === "slide" ? "Read below the upper" : "Second number"} value={state.b} min={AB_RANGE[0]} max={AB_RANGE[1]} step={step} onChange={(b) => update({ b, shift: 1 })} display={tenths(state.b)} valueText={tenths(state.b)} testId="b-slider" />}
      {can.morph && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lower ruler">
          <Button aria-pressed={state.morph === 0} onClick={() => play([{ to: { morph: 0 }, durationMs: 1400 }])} data-testid="ruler-flat">
            Ordinary ruler
          </Button>
          <Button aria-pressed={isSet(state.morph)} onClick={() => play([{ to: { morph: 1 }, durationMs: 1800 }])} data-testid="ruler-log">
            Log ruler
          </Button>
        </div>
      )}
      {story && ((can.n && view === "hops") || (pair && (can.a || can.b))) && (
        <div>
          <Button onClick={() => play(view === "hops" ? HOPS : SLIDE)} data-testid="play-again">
            ▶ Watch it again
          </Button>
        </div>
      )}
    </section>
  );
}
