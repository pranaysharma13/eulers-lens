"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num, tidy } from "@/lib/math/terms";
import { B_MAX, P_MAX, P_MIN, P_STEP, STOPS, X_MAX, big, fresh, powerText, snapP, stopIndex, type EndlessControl, type EndlessState } from "./math";

export function Controls({ state: s, update, isEnabled, play, mode }: ConceptViewProps<EndlessState, EndlessControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const spike = s.side === "spike";
  const can = {
    side: !story && isEnabled("side"),
    pair: story && isEnabled("pair"),
    p: isEnabled("p"),
    b: isEnabled("b"),
    blocks: !story && !spike && isEnabled("blocks"),
    x: story && isEnabled("x"),
  };
  if (!Object.values(can).some(Boolean)) return null;
  const letter = spike ? "x" : "t";
  // The first step stays within the hours that its picture is about.
  const last = s.look === "race" ? STOPS.indexOf(10) : s.look === "one" ? STOPS.indexOf(16) : STOPS.length - 1;
  const pairs = spike ? [0.5, 1] : [1, 2];
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {can.side && (
        <Group label="Which endless region?">
          <Button aria-pressed={!spike} onClick={() => update(fresh("tail"))} data-testid="side-tail">
            Tail: endlessly long
          </Button>
          <Button aria-pressed={spike} onClick={() => update(fresh("spike"))} data-testid="side-spike">
            Spike: endlessly tall
          </Button>
        </Group>
      )}
      {can.pair && (
        <Group label={spike ? "Curve" : "Snail"}>
          {pairs.map((p) => (
            <Button key={p} aria-pressed={s.p === p} onClick={() => update({ p })} data-testid={`pair-${p}`}>
              {powerText(p, letter)}
            </Button>
          ))}
        </Group>
      )}
      {can.p && <Slider label={`Power p in 1/${letter}ᵖ`} value={snapP(s.p)} min={P_MIN} max={P_MAX} step={P_STEP} onChange={(p) => update({ p: snapP(p) })} display={num(s.p)} testId="p-slider" />}
      {can.b && (
        <Slider
          label={spike ? "Cut the spike off at x = 1/b, with b" : "Hour b"}
          value={Math.min(last, stopIndex(s.b))}
          min={0}
          max={last}
          step={1}
          onChange={(i) => update({ b: STOPS[Math.round(i)] })}
          display={big(s.b)}
          testId="b-slider"
        />
      )}
      {can.b && !spike && (s.look === "answer" || s.look === "free") && (
        <div>
          <Button onClick={() => play([{ to: { b: 1 }, durationMs: 0 }, { to: { b: s.look === "free" ? B_MAX : 25000 }, durationMs: 5000 }])} data-testid="run-clock">
            Let the clock run
          </Button>
        </div>
      )}
      {can.blocks && <Toggle label="Cut where the clock doubles" checked={s.blocks} onChange={(blocks) => update({ blocks })} testId="toggle-blocks" />}
      {can.x && <Slider label="Compare at x" value={Math.round(s.x * 10) / 10} min={0} max={X_MAX} step={0.1} onChange={(x) => update({ x: tidy(x) })} display={num(s.x)} testId="x-slider" />}
    </section>
  );
}
