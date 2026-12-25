"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { EXTRA_STARTS, FIELDS, FIELD_IDS, N_MAX, fieldDefaults, minutesText, num, type SlopeControl, type SlopeState } from "./math";

const ZOOMS = ["30 minutes", "First 10", "Last 2 of 10"] as const;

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

export function Controls({ state, update, isEnabled, mode }: ConceptViewProps<SlopeState, SlopeControl> & { mode: "guided" | "sandbox" }) {
  const { field, starts, clock, euler, n, probe, zoom } = state;
  const spec = FIELDS[field];
  const tea = field === "tea";
  const sandbox = mode === "sandbox";
  const show = {
    field: isEnabled("field"),
    curves: isEnabled("curves") && !probe,
    clock: isEnabled("clock") && !probe && !euler,
    probe: sandbox && isEnabled("probe"),
    euler: isEnabled("euler") && !probe,
    n: isEnabled("n") && euler && !probe,
    zoom: tea && isEnabled("zoom"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.field && (
        <Group label="Rule">
          {FIELD_IDS.filter((id) => sandbox || id === "t" || id === "y").map((id) => (
            <Button key={id} aria-pressed={field === id} onClick={() => update(fieldDefaults(id))} data-testid={`field-${id}`}>
              {id === "tea" ? "Tea" : FIELDS[id].label}
            </Button>
          ))}
        </Group>
      )}
      {show.curves && (
        <Group label="Number of curves">
          {[1, 2, 3].map((k) => (
            <Button key={k} aria-pressed={starts.length === k} onClick={() => update({ starts: [...starts, ...EXTRA_STARTS[field].slice(starts.length - 1)].slice(0, k) })} data-testid={`curves-${k}`}>
              {k}
            </Button>
          ))}
        </Group>
      )}
      {show.clock && (
        <Slider label={tea ? "Time, in minutes" : "Time t"} value={clock} min={spec.t[0]} max={spec.t[1]} step={0.5} onChange={(v) => update({ clock: v })} valueText={tea ? minutesText(clock) : `t = ${num(clock)}`.replace("= ≈", "≈")} testId="clock-slider" />
      )}
      {show.euler && <Toggle label="Euler's method, from the first start" checked={euler} onChange={(v) => update({ euler: v, walked: 1 })} testId="toggle-euler" />}
      {show.n && <Slider label={tea ? "Steps in 10 minutes" : `Steps from start to ${spec.horizon} later`} value={n} min={1} max={N_MAX} step={1} onChange={(v) => update({ n: v, walked: 1 })} testId="n-slider" />}
      {show.zoom && (
        <Group label="Show">
          {ZOOMS.map((text, i) => (
            <Button key={text} aria-pressed={zoom === i} onClick={() => update({ zoom: i })} data-testid={`zoom-${i}`}>
              {text}
            </Button>
          ))}
        </Group>
      )}
      {show.probe && <Toggle label="Show the slope at one point" checked={probe !== null} onChange={(v) => update({ probe: v ? (tea ? [10, 50] : [1, 1]) : null, zoom: 0 })} testId="toggle-probe" />}
    </section>
  );
}
