"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { MAX_SHIFT, MAX_STRETCH, MAX_TRIPS, PRESETS, shownA, type SpreadControl, type SpreadState } from "./math";

const TOGGLES: readonly (readonly [SpreadControl, "showB" | "showRange" | "showDistances" | "showSquares" | "showSd", string])[] = [
  ["lower", "showB", "Bus B"],
  ["range", "showRange", "Range"],
  ["distances", "showDistances", "Distances from the mean"],
  ["squares", "showSquares", "Squares on the distances"],
  ["sd", "showSd", "The average square and its side (SD)"],
];

export function Controls({ state, update, isEnabled }: ConceptViewProps<SpreadState, SpreadControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  const shows = (["presets", "count", "shift", "stretch"] as const).some((c) => isEnabled(c)) || toggles.length > 0;
  if (!shows) return null;
  const same = (x: readonly number[], y: readonly number[]) => x.length === y.length && x.every((v, i) => v === y[i]);
  // Changing how many trips bus A has fixes the shifted and stretched picture as the new data.
  const setA = (f: (xs: number[]) => number[]) => update((s) => ({ ...s, a: f(shownA(s)), shift: 0, stretch: 1 }));
  const setB = (f: (xs: number[]) => number[]) => update((s) => ({ ...s, b: f([...s.b]) }));
  const counts = [
    { id: "a", name: "Bus A", n: state.a.length, set: setA },
    ...(state.showB ? [{ id: "b", name: "Bus B", n: state.b.length, set: setB }] : []),
  ];
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("presets") && (
        <div>
          <p className="text-sm font-medium">Start from</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button key={p.id} aria-pressed={same(shownA(state), p.to.a) && same(state.b, p.to.b)} onClick={() => update({ ...p.to, shift: 0, stretch: 1 })} data-testid={`preset-${p.id}`}>
                {p.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {isEnabled("count") &&
        counts.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="min-w-24">
              {c.name}: {c.n} {c.n === 1 ? "trip" : "trips"}
            </span>
            <Button disabled={c.n >= MAX_TRIPS} onClick={() => c.set((xs) => [...xs, 20])} data-testid={`add-${c.id}`} aria-label={`Add a trip of 20 minutes to ${c.name}`}>
              Add
            </Button>
            <Button disabled={c.n <= 1} onClick={() => c.set((xs) => xs.slice(0, -1))} data-testid={`remove-${c.id}`} aria-label={`Remove the last trip of ${c.name}`}>
              Remove
            </Button>
          </div>
        ))}
      {isEnabled("shift") && (
        <Slider label="Make every bus A trip longer by (minutes)" value={state.shift} min={-MAX_SHIFT} max={MAX_SHIFT} step={1} onChange={(shift) => update({ shift })} valueText={`${state.shift} minutes`} testId="shift-slider" />
      )}
      {isEnabled("stretch") && (
        <Slider label="Stretch bus A around 20 (times)" value={state.stretch} min={0} max={MAX_STRETCH} step={1} onChange={(stretch) => update({ stretch })} valueText={`${state.stretch} times`} testId="stretch-slider" />
      )}
      {(isEnabled("shift") || isEnabled("stretch")) && <p className="text-xs text-muted">Both stop where a trip would leave 10 to 30 minutes.</p>}
      {toggles.map(([c, key, label]) => (
        <Toggle key={c} label={label} checked={state[key]} onChange={(v) => update({ [key]: v })} testId={`toggle-${c}`} />
      ))}
    </section>
  );
}
