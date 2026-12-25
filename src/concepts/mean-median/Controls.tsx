"use client";

import { Button } from "@/components/controls/Button";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { LONG_AXIS, MAX_FRIENDS, PRESETS, SHORT_AXIS, type MMControl, type MMState } from "./math";

const TOGGLES: readonly (readonly [MMControl, "showMean" | "showMedian" | "showDistances", string])[] = [
  ["mean", "showMean", "Mean (balance point)"],
  ["median", "showMedian", "Median (middle value)"],
  ["distances", "showDistances", "Distances from the mean"],
];

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<MMState, MMControl> & { mode: "guided" | "sandbox" }) {
  const toggles = TOGGLES.filter(([c]) => isEnabled(c));
  if (!isEnabled("share") && !isEnabled("addRemove") && !isEnabled("axis") && !isEnabled("presets") && toggles.length === 0) return null;
  const n = state.values.length;
  const same = (v: readonly number[]) => v.length === n && [...v].sort().join() === [...state.values].sort().join();
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {isEnabled("presets") && (
        <div>
          <p className="text-sm font-medium">Start from</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button key={p.id} aria-pressed={same(p.values)} onClick={() => update({ values: p.values, share: 0, axis: SHORT_AXIS })} data-testid={`preset-${p.id}`}>
                {p.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {isEnabled("addRemove") && (
        <div className="flex flex-wrap gap-2">
          <Button disabled={n >= MAX_FRIENDS} onClick={() => update((s) => ({ ...s, share: 0, values: [...s.values, 50] }))} data-testid="add-friend">
            Add a friend with $50
          </Button>
          <Button disabled={n <= 1} onClick={() => update((s) => ({ ...s, share: 0, values: s.values.slice(0, -1) }))} data-testid="remove-friend">
            Remove friend {n}
          </Button>
        </div>
      )}
      {isEnabled("share") && (
        <div className="flex flex-wrap gap-2">
          <Button disabled={state.share === 1} onClick={() => play([{ to: { share: 1 }, durationMs: 1400 }])} data-testid="share">
            Share it out evenly
          </Button>
          <Button disabled={state.share === 0} onClick={() => play([{ to: { share: 0 }, durationMs: 1000 }])} data-testid="unshare">
            Give it back
          </Button>
        </div>
      )}
      {toggles.map(([c, key, label]) => (
        <Toggle key={c} label={label} checked={state[key]} onChange={(v) => update({ [key]: v })} testId={`toggle-${c}`} />
      ))}
      {isEnabled("axis") && (
        <Toggle label="Longer line (up to $1100)" checked={state.axis > SHORT_AXIS} onChange={(v) => update({ axis: v ? LONG_AXIS : SHORT_AXIS })} testId="toggle-axis" />
      )}
    </section>
  );
}
