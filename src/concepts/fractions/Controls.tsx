"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { ADD_PAIRS, CMP_PAIRS, MAX_D, MAX_HALVINGS, MUL_PAIRS, raw, same, type Frac, type FracControl, type FracState, type Op } from "./math";

const OPS: readonly { value: Op; label: string }[] = [
  { value: "cmp", label: "Compare" },
  { value: "add", label: "Add" },
  { value: "sub", label: "Subtract" },
  { value: "mul", label: "Multiply" },
];
const SIGN: Record<Op, string> = { cmp: "or", add: "+", sub: "−", mul: "×" };

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<FracState, FracControl> & { mode: "guided" | "sandbox" }) {
  const { view, op, p, q, zoom, root } = state;
  const story = mode === "guided";
  const two = view === "two";
  const show = {
    op: two && isEnabled("op"),
    p: (view === "one" || two) && isEnabled("p"),
    q: two && isEnabled("q"),
    split: view === "one" && story && isEnabled("split"),
    pairs: two && story && isEnabled("pairs"),
    slide: two && isEnabled("slide") && (op === "add" || op === "sub"),
    swing: view === "root" && isEnabled("swing"),
    halvings: view === "between" && isEnabled("halvings"),
    zoom: (two || view === "root") && isEnabled("zoom"),
    grid: two && isEnabled("grid"),
    root: two && isEnabled("root"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  const maxD = story ? 12 : MAX_D;
  const most = story ? 1 : 2;
  /** Keeps the point about where it was when the cut changes. */
  const recut = (f: Frac, d: number): Frac => ({ n: Math.min(most * d, Math.max(0, Math.round((f.n / f.d) * d))), d });
  const sliders = (key: "p" | "q", name: string, f: Frac) => (
    <fieldset key={key} className="flex flex-col gap-2">
      <legend className="text-sm font-medium">
        {name} <span className="font-mono">{raw(f)}</span>
      </legend>
      <Slider label="Parts counted" value={f.n} min={0} max={most * f.d} step={1} onChange={(n) => update({ [key]: { n, d: f.d }, slide: 1 } as Partial<FracState>)} testId={`${key}-n`} />
      <Slider label="Parts in each whole" value={f.d} min={1} max={maxD} step={1} onChange={(d) => update({ [key]: recut(f, d), slide: 1 } as Partial<FracState>)} testId={`${key}-d`} />
    </fieldset>
  );
  const pairs = op === "add" ? ADD_PAIRS : op === "mul" ? MUL_PAIRS : CMP_PAIRS;
  const zooms = view === "root" && story ? [1, 10, 100, 1000] : [1, 10, 100];
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.op && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="What to do with the two fractions">
          {OPS.map((o) => (
            <Button key={o.value} aria-pressed={op === o.value} onClick={() => update({ op: o.value, slide: 1 })} data-testid={`op-${o.value}`}>
              {o.label}
            </Button>
          ))}
        </div>
      )}
      {show.p && sliders("p", view === "one" ? "Fraction" : "First fraction", p)}
      {show.q && sliders("q", "Second fraction", q)}
      {show.split && <Slider label="Cut every part into" value={state.split} min={1} max={8} step={1} onChange={(split) => update({ split })} testId="split-slider" />}
      {show.pairs && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Other fractions">
          {pairs.map(([a, b]) => (
            <Button
              key={`${raw(a)} ${raw(b)}`}
              aria-pressed={same(a, p) && same(b, q)}
              onClick={() => (op === "add" ? play([{ to: { p: a, q: b, slide: 0 }, durationMs: 0 }, { to: { slide: 1 }, durationMs: 1200 }]) : update({ p: a, q: b }))}
              data-testid={`pair-${a.n}-${a.d}-${b.n}-${b.d}`}
            >
              {raw(a)} {SIGN[op]} {raw(b)}
            </Button>
          ))}
        </div>
      )}
      {show.swing && (
        <div>
          <Button onClick={() => play([{ to: { zoom: 1, swing: 0 }, durationMs: 0 }, { to: { swing: 1 }, durationMs: 1800 }])} data-testid="play-swing">
            ▶ Swing the diagonal down again
          </Button>
        </div>
      )}
      {show.halvings && <Slider label="Halfway, how many times" value={Math.floor(state.halvings + 1e-9)} min={1} max={MAX_HALVINGS} step={1} onChange={(halvings) => update({ halvings })} testId="halvings-slider" />}
      {show.zoom && (
        <div>
          <p className="text-sm font-medium">Zoom</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Zoom">
            {zooms.map((z) => (
              <Button key={z} aria-pressed={zoom === z} onClick={() => play([{ to: view === "root" ? { zoom: z, swing: 1 } : { zoom: z }, durationMs: 900 }])} data-testid={`zoom-${z}`}>
                {z}×
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.grid && <Toggle label="Shared grid" checked={state.grid} onChange={(grid) => update({ grid })} testId="toggle-grid" />}
      {show.root && <Toggle label="Mark √2 on the line" checked={root} onChange={(v) => update({ root: v })} testId="toggle-root" />}
    </section>
  );
}
