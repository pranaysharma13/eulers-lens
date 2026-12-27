"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { ETA_MAX, N_MAX, num, stepsDone, type DescentControl, type DescentState, type Stretch } from "./math";

const VALLEYS: readonly { id: string; label: string; to: Partial<DescentState> }[] = [
  { id: "one", label: "One direction, x²", to: { view: "one" } },
  { id: "round", label: "Round, x² + y²", to: { view: "valley", a: 1 } },
  { id: "long", label: "Long, x² + 4y²", to: { view: "valley", a: 4 } },
  { id: "very-long", label: "Very long, x² + 9y²", to: { view: "valley", a: 9 } },
];
const idOf = (view: DescentState["view"], a: Stretch) => (view === "one" ? "one" : a === 1 ? "round" : a === 4 ? "long" : "very-long");

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={label}>
        {children}
      </div>
    </div>
  );
}

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<DescentState, DescentControl> & { mode: "guided" | "sandbox" }) {
  const { view, a, eta } = state;
  const walks = view !== "factors";
  const n = stepsDone(state);
  const show = { valley: isEnabled("valley"), eta: isEnabled("eta"), n: isEnabled("n") && walks, play: isEnabled("play") && walks };
  if (!Object.values(show).some(Boolean)) return null;
  const goal = Math.max(1, n);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.valley && (
        <Group label="Valley, by its height">
          {VALLEYS.map((v) => (
            <Button key={v.id} aria-pressed={idOf(view, a) === v.id} onClick={() => update(v.to)} data-testid={`valley-${v.id}`}>
              {v.label}
            </Button>
          ))}
        </Group>
      )}
      {show.eta && <Slider label="Step size" value={eta} min={0.01} max={ETA_MAX[view]} step={0.01} onChange={(v) => update({ eta: v })} valueText={`Step size ${num(eta)}`} testId="eta-slider" />}
      {show.n && <Slider label="Number of steps" value={n} min={0} max={N_MAX} step={1} onChange={(v) => update({ n: v })} testId="n-slider" />}
      {show.play && (
        <div>
          <Button
            onClick={() =>
              play([
                { to: { n: 0 }, durationMs: 0 },
                { to: { n: goal }, durationMs: Math.min(6000, 700 * goal) },
              ])
            }
            data-testid="play-walk"
          >
            ▶ Walk again
          </Button>
        </div>
      )}
    </section>
  );
}
