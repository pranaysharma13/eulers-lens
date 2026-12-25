"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { BAR_MAX, HAND, K_MAX, N_MAX, hasJump, sinName, snapBar, waves, type FourierControl, type FourierState, type Target, type View } from "./math";

const VIEWS: readonly { value: View; label: string }[] = [
  { value: "sum", label: "Add up" },
  { value: "hand", label: "Set by hand" },
  { value: "average", label: "Multiply and average" },
];
const TARGETS: readonly { value: Target; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "sawtooth", label: "Sawtooth" },
  { value: "triangle", label: "Triangle" },
  { value: "mystery", label: "Mystery" },
  { value: "sine", label: "sin 3x" },
];
const OFFERED: Record<View, readonly Target[]> = {
  sum: ["square", "sawtooth", "triangle"],
  hand: ["square", "sawtooth", "triangle", "mystery"],
  average: ["square", "sawtooth", "triangle", "mystery", "sine"],
};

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

export function Controls({ state, update, isEnabled }: ConceptViewProps<FourierState, FourierControl> & { mode: "guided" | "sandbox" }) {
  const { view, target, n, k, bars, reach, zoom } = state;
  const show = {
    view: isEnabled("view"),
    target: isEnabled("target"),
    n: view === "sum" && isEnabled("n"),
    zoom: view === "sum" && isEnabled("zoom"),
    k: view === "average" && isEnabled("k"),
    bars: view === "hand" && isEnabled("bars"),
    reach: view === "hand" && isEnabled("reach"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.view && (
        <Group label="What to do">
          {VIEWS.map((v) => (
            <Button key={v.value} aria-pressed={view === v.value} onClick={() => update({ view: v.value })} data-testid={`view-${v.value}`}>
              {v.label}
            </Button>
          ))}
        </Group>
      )}
      {show.target && (
        <Group label="Target wave (dashed)">
          {TARGETS.filter((t) => OFFERED[view].includes(t.value)).map((t) => (
            <Button key={t.value} aria-pressed={target === t.value} onClick={() => update({ target: t.value })} data-testid={`target-${t.value}`}>
              {t.label}
            </Button>
          ))}
        </Group>
      )}
      {/* While a wave grows in, the slider shows the waves that are complete. */}
      {show.n && <Slider label="Sine waves added" value={Math.floor(n + 1e-9)} min={1} max={N_MAX} step={1} onChange={(v) => update({ n: v })} valueText={waves(Math.floor(n + 1e-9))} testId="n-slider" />}
      {show.zoom && <Toggle label={hasJump(target) ? "Zoom in at the jump" : "Zoom in at the top"} checked={zoom > 0.5} onChange={(v) => update({ zoom: v ? 1 : 0 })} testId="toggle-zoom" />}
      {show.k && <Slider label="Test wave sin kx: k" value={k} min={1} max={K_MAX} step={1} onChange={(v) => update({ k: v })} valueText={sinName(k)} testId="k-slider" />}
      {show.bars && (
        <div className="grid grid-cols-2 gap-x-5 gap-y-2">
          {Array.from({ length: HAND }, (_, i) => (
            <Slider
              key={i}
              label={sinName(i + 1)}
              value={bars[i]}
              min={-BAR_MAX}
              max={BAR_MAX}
              step={0.1}
              onChange={(v) => update((s) => ({ ...s, bars: s.bars.map((b, j) => (j === i ? snapBar(v) : b)) }))}
              testId={`bar-${i + 1}`}
            />
          ))}
        </div>
      )}
      {show.reach && (
        <Group label="Height of the graph">
          {([2, 9] as const).map((r) => (
            <Button key={r} aria-pressed={reach === r} onClick={() => update({ reach: r })} data-testid={`reach-${r}`}>
              ±{r}
            </Button>
          ))}
        </Group>
      )}
    </section>
  );
}
