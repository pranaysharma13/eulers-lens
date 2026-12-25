"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { same, type Complex } from "@/lib/math/complex";
import { N_MAX, zText, type ComplexControl, type ComplexState, type Op, type Zoom } from "./math";

const OPS: readonly { value: Op; label: string }[] = [
  { value: "add", label: "Add" },
  { value: "mul", label: "Multiply" },
  { value: "pow", label: "Powers of z" },
];
const REAL: readonly Complex[] = [[2, 0], [0.5, 0], [-1, 0], [-2, 0]];
const PRESETS: readonly Complex[] = [[2, 0], [-1, 0], [0, 1], [1, 1]];
const ZOOMS: readonly Zoom[] = [5, 20, 50];
type ToggleKey = "polar" | "parts" | "grid";
const TOGGLES: readonly (readonly [ToggleKey, string])[] = [
  ["polar", "Angles in the picture"],
  ["parts", "Split w·z into two parts"],
  ["grid", "The whole grid, multiplied by w"],
];

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<ComplexState, ComplexControl> & { mode: "guided" | "sandbox" }) {
  const { op, w, n, zoom } = state;
  const multiply = op === "mul";
  const presets = !isEnabled("times") ? [] : mode === "guided" ? REAL : PRESETS;
  const toggles = multiply ? TOGGLES.filter(([k]) => isEnabled(k)) : [];
  const show = { op: isEnabled("op"), presets: multiply && presets.length > 0, n: op === "pow" && isEnabled("n"), play: multiply && isEnabled("play"), zoom: isEnabled("zoom") };
  if (!Object.values(show).some(Boolean) && toggles.length === 0) return null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.op && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="What to do with the numbers">
          {OPS.map((o) => (
            <Button key={o.value} aria-pressed={op === o.value} onClick={() => update({ op: o.value, turn: 1 })} data-testid={`op-${o.value}`}>
              {o.label}
            </Button>
          ))}
        </div>
      )}
      {show.presets && (
        <div>
          <p className="text-sm font-medium">Multiply z by</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Multiply z by">
            {presets.map((p) => (
              <Button
                key={zText(p)}
                aria-pressed={same(p, w)}
                onClick={() =>
                  play([
                    { to: { w: p, turn: 0 }, durationMs: 0 },
                    { to: { turn: 1 }, durationMs: 1200 },
                  ])
                }
                data-testid={`times-${zText(p)}`}
              >
                {zText(p)}
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.n && <Slider label="Power n" value={Math.floor(n + 1e-9)} min={1} max={N_MAX} step={1} onChange={(v) => update({ n: v })} testId="n-slider" />}
      {show.play && (
        <div>
          <Button
            onClick={() =>
              play([
                { to: { turn: 0 }, durationMs: 0 },
                { to: { turn: 1 }, durationMs: 1400 },
              ])
            }
            data-testid="play-turn"
          >
            ▶ Turn z again
          </Button>
        </div>
      )}
      {toggles.map(([key, label]) => (
        <Toggle key={key} label={label} checked={state[key]} onChange={(v) => update({ [key]: v } as Partial<ComplexState>)} testId={`toggle-${key}`} />
      ))}
      {show.zoom && (
        <div>
          <p className="text-sm font-medium">Picture reaches to</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Picture reaches to">
            {ZOOMS.map((v) => (
              <Button key={v} aria-pressed={zoom === v} onClick={() => update({ zoom: v })} data-testid={`zoom-${v}`}>
                {v}
              </Button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
