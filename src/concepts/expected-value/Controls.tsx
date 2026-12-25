"use client";

import { Button } from "@/components/controls/Button";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { MAX_GAMES, PRESETS, type EvControl, type EvState, type EvView } from "./math";

const VIEWS: readonly { value: EvView; label: string }[] = [
  { value: "game", label: "The game on a balance" },
  { value: "run", label: "1000 games in a row" },
  { value: "one", label: "One die" },
  { value: "two", label: "Two dice" },
];

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<EvState, EvControl> & { mode: "guided" | "sandbox" }) {
  const { view } = state;
  const show = {
    view: isEnabled("view"),
    presets: (view === "game" || view === "run") && isEnabled("presets"),
    one: view === "game" && isEnabled("one-game"),
    games: view === "run" && isEnabled("games"),
    again: view === "run" && isEnabled("again"),
    // In Explore the picture menu does this job.
    dice: (view === "one" || view === "two") && isEnabled("dice") && !isEnabled("view"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.view && <Select<EvView> label="Picture" value={view} options={VIEWS} onChange={(v) => update({ view: v, games: 0 })} testId="view-select" />}
      {show.presets && (
        <div>
          <p className="text-sm font-medium">Start from (a $1 ticket)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button key={p.id} aria-pressed={p.nets.every((v, i) => v === state.nets[i])} onClick={() => update({ nets: p.nets, games: 0 })} data-testid={`preset-${p.id}`}>
                {p.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.one && (
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={state.games >= MAX_GAMES} onClick={() => update((s) => ({ ...s, games: s.games + 1 }))} data-testid="one-game">
            Play one game
          </Button>
          <Button disabled={state.games === 0} onClick={() => update({ games: 0 })} data-testid="start-over">
            Start over
          </Button>
        </div>
      )}
      {show.games && <Slider label="Games played" value={state.games} min={0} max={MAX_GAMES} step={1} onChange={(games) => update({ games })} valueText={`${state.games} games`} testId="games-slider" />}
      {show.dice && (
        <div className="flex flex-wrap gap-2">
          <Button aria-pressed={view === "one"} onClick={() => update({ view: "one" })} data-testid="dice-one">
            One die
          </Button>
          <Button aria-pressed={view === "two"} onClick={() => update({ view: "two" })} data-testid="dice-two">
            Two dice
          </Button>
        </div>
      )}
      {show.again && (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            onClick={() => play([{ to: { seed: state.games === 0 ? state.seed : state.seed + 1, games: 0 }, durationMs: 0 }, { to: { games: MAX_GAMES }, durationMs: 3000 }])}
            data-testid="play-run"
          >
            {state.games === 0 ? "Play 1000 games" : "Play a new run"}
          </Button>
          <span className="text-sm text-muted" data-testid="run-number">
            Run {state.seed}
          </span>
        </div>
      )}
    </section>
  );
}
