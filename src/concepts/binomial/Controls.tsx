"use client";

import { Button } from "@/components/controls/Button";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { MAX_BALLS, MAX_FLIPS, flipsText, headsText, nextPath, percentText, type BinControl, type BinState, type BinView } from "./math";

const VIEWS: readonly { value: BinView; label: string }[] = [
  { value: "bars", label: "The chance of each result" },
  { value: "balls", label: "Balls falling through pegs (up to 10 flips)" },
  { value: "paths", label: "The number of paths (up to 6 flips)" },
];

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<BinState, BinControl> & { mode: "guided" | "sandbox" }) {
  const { view, n, k, p20 } = state;
  const show = {
    view: isEnabled("view"),
    all: view === "paths" && isEnabled("all-paths"),
    same: view === "paths" && isEnabled("same-slot"),
    flips: isEnabled("flips"),
    // In Explore the full slider does this job.
    tens: view === "bars" && isEnabled("tens") && !isEnabled("flips"),
    chance: view !== "paths" && isEnabled("chance"),
    slot: isEnabled("slot"),
    one: view === "balls" && isEnabled("one-ball"),
    run: view === "balls" && isEnabled("run"),
    band: view === "bars" && isEnabled("band"),
    marks: view === "bars" && isEnabled("marks"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.view && <Select<BinView> label="Picture" value={view} options={VIEWS} onChange={(v) => update({ view: v, balls: 0, trace: false })} testId="view-select" />}
      {show.flips && <Slider label="Flips n" value={n} min={1} max={MAX_FLIPS[view]} step={1} onChange={(v) => update({ n: v })} valueText={flipsText(n)} testId="flips-slider" />}
      {show.tens && <Slider label="Flips n" value={n} min={10} max={100} step={10} onChange={(v) => update({ n: v, k: v / 2 })} valueText={flipsText(n)} testId="tens-slider" />}
      {show.chance && <Slider label="Chance of heads p, in %" value={p20 * 5} min={5} max={95} step={5} onChange={(v) => update({ p20: v / 5 })} valueText={percentText(p20)} testId="chance-slider" />}
      {show.slot && <Slider label="Number of heads k" value={k} min={0} max={n} step={1} onChange={(v) => update({ k: v })} valueText={headsText(k)} testId="slot-slider" />}
      {(show.all || show.same) && (
        <div className="flex flex-wrap gap-2">
          {show.all && (
            <Button variant="primary" onClick={() => update((s) => ({ ...s, seq: (s.seq + 2 ** s.n - 1) % 2 ** s.n }))} data-testid="next-path">
              Next path
            </Button>
          )}
          {show.same && (
            <Button onClick={() => update((s) => ({ ...s, seq: nextPath(s.seq, s.n) }))} data-testid="same-slot">
              Another path to this slot
            </Button>
          )}
        </div>
      )}
      {(show.one || show.run) && (
        <div className="flex flex-wrap items-center gap-3">
          {show.one && (
            <Button disabled={state.balls >= MAX_BALLS} onClick={() => update((s) => ({ ...s, balls: s.balls + 1, trace: true }))} data-testid="one-ball">
              Drop one ball
            </Button>
          )}
          {show.run && (
            <Button
              variant="primary"
              onClick={() =>
                play([
                  { to: { seed: state.balls === 0 ? state.seed : state.seed + 1, balls: 0, trace: false }, durationMs: 0 },
                  { to: { balls: MAX_BALLS }, durationMs: 2600 },
                ])
              }
              data-testid="play-run"
            >
              {state.balls === 0 ? "Drop 1000 balls" : "Drop a new 1000"}
            </Button>
          )}
          <span className="text-sm text-muted" data-testid="run-number">
            Run {state.seed}
          </span>
        </div>
      )}
      {show.marks && <Toggle label="Show the mean and the standard deviation" checked={state.marks} onChange={(marks) => update({ marks })} testId="toggle-marks" />}
      {show.band && <Toggle label="Mark 40% to 60% heads" checked={state.band} onChange={(band) => update({ band })} testId="toggle-band" />}
    </section>
  );
}
