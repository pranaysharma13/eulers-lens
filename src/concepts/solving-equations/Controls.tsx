"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { BOXES, PAIRS, TAKE_BOXES, TRY, WEIGHTS, boxOf, canShare, show, solve, splitUp, type EqControl, type EqState } from "./math";

const COEFS: readonly { key: "a" | "b" | "c" | "d"; label: string }[] = [
  { key: "a", label: "Boxes on the left (a)" },
  { key: "b", label: "Weight on the left (b)" },
  { key: "c", label: "Boxes on the right (c)" },
  { key: "d", label: "Weight on the right (d)" },
];

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<EqState, EqControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const { a, b, c, d } = state;
  const sol = solve(state);
  const can = {
    coef: isEnabled("coef"),
    x: isEnabled("x"),
    solve: !story && isEnabled("solve"),
    pair: story && isEnabled("pair"),
    balloon: story && isEnabled("balloon"),
    replay: story && isEnabled("replay"),
    take: story && isEnabled("take"),
    share: story && isEnabled("share"),
  };
  if (!Object.values(can).some(Boolean)) return null;
  const x = boxOf(state);
  const [lo, hi] = state.frame === "question" ? [0, 7] : state.frame === "pair" ? [-3, 4] : TRY;
  // The question's own scale: 4 kg off both pans, or back on.
  const four = b === 4;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {can.coef &&
        COEFS.map(({ key, label }) => {
          const box = key === "a" || key === "c";
          return <Slider key={key} label={label} value={state[key]} min={box ? 0 : -WEIGHTS} max={box ? BOXES : WEIGHTS} step={1} onChange={(v) => update({ [key]: v, solved: false } as Partial<EqState>)} display={box ? undefined : `${state[key] < 0 ? "−" : ""}${Math.abs(state[key])} kg`} testId={`${key}-slider`} />;
        })}
      {can.x && <Slider label="Try a weight for x" value={Math.min(hi, Math.max(lo, x.value))} min={lo} max={hi} step={0.5} onChange={(v) => update({ x: v, trying: true, solved: false })} display={state.trying ? `${show(x)} kg` : "unknown"} valueText={state.trying ? `${show(x)} kilograms` : "unknown"} testId="x-slider" />}
      {can.solve && (
        <div>
          <Button variant="primary" disabled={sol.kind !== "one"} aria-pressed={state.solved} onClick={() => update({ solved: true, trying: true })} data-testid="show-solution">
            {sol.kind === "one" ? "Show the solution" : sol.kind === "none" ? "No weight works" : "Every weight works"}
          </Button>
        </div>
      )}
      {can.take && (
        <div>
          <Button onClick={() => play([{ to: four ? { b: 0, d: d - 4 } : { b: 4, d: d + 4 }, durationMs: 1200 }])} data-testid="take-four">
            {four ? "Take 4 kg off both pans" : "Put 4 kg back on both pans"}
          </Button>
        </div>
      )}
      {can.share && (
        <div>
          <Button onClick={() => play(canShare(state) ? splitUp(state) : [{ to: { a: 3, b: 0, c: 0, d: 15, share: 0 }, durationMs: 0 }])} data-testid="share">
            {canShare(state) ? "Share into 3 equal groups" : "Put all 3 boxes back"}
          </Button>
        </div>
      )}
      {can.balloon && (
        <div>
          <Button
            onClick={() => play(b < 0 ? [{ to: { b: 0, d: d - b }, durationMs: 1600 }] : canShare(state) ? splitUp(state) : [{ to: { a: 2, b: -3, c: 0, d: 9, share: 0 }, durationMs: 0 }])}
            data-testid="balloon"
          >
            {b < 0 ? "Put 3 kg on both pans" : canShare(state) ? "Share into 2 equal groups" : "Start again"}
          </Button>
        </div>
      )}
      {can.pair && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Which equation">
          <Button aria-pressed={d !== b} onClick={() => update({ ...PAIRS.apart })} data-testid="pair-apart">
            2x + 3 = 2x + 5
          </Button>
          <Button aria-pressed={a === c && b === d} onClick={() => update({ ...PAIRS.same })} data-testid="pair-same">
            2(x + 1) = 2x + 2
          </Button>
        </div>
      )}
      {can.replay && (
        <div>
          <Button onClick={() => play(TAKE_BOXES)} data-testid="play-again">
            ▶ Watch it again
          </Button>
        </div>
      )}
    </section>
  );
}
