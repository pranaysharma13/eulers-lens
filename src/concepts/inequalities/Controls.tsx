"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { A_MAX, D_MAX, GRID, PAIRS, PAIR_NAMES, ROOT_MAX, R_MAX, R_MIN, X_STEP, snapTo, xRange, type FitControl, type FitState, type View } from "./math";

const VIEWS: readonly { id: View; label: string }[] = [
  { id: "distance", label: "Distance" },
  { id: "graphs", label: "Two graphs" },
  { id: "chart", label: "Sign chart" },
];

export function Controls({ state: s, update, isEnabled, play, mode }: ConceptViewProps<FitState, FitControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const can = (c: FitControl, view: View) => isEnabled(c) && (story || s.view === view);
  const show = {
    view: !story && isEnabled("view"),
    pair: !story && can("pair", "graphs"),
    x: can("x", "graphs"),
    d: story && isEnabled("d"),
    turn: story && isEnabled("turn"),
    a: can("a", "distance"),
    r: can("r", "distance"),
    p: can("p", "chart"),
    q: can("q", "chart"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  const [lo, hi] = xRange(s.look);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.view && (
        <Group label="Picture">
          {VIEWS.map((v) => (
            <Button key={v.id} aria-pressed={s.view === v.id} onClick={() => update({ view: v.id })} data-testid={`view-${v.id}`}>
              {v.label}
            </Button>
          ))}
        </Group>
      )}
      {show.pair && (
        <Group label="Which numbers fit?">
          {PAIR_NAMES.map((name) => (
            <Button key={name} aria-pressed={s.pair === name} onClick={() => update({ pair: name })} data-testid={`pair-${name}`}>
              {PAIRS[name].label}
            </Button>
          ))}
        </Group>
      )}
      {show.turn && (
        <Group label="The numbers 2 and 5">
          {["as they are", "times −1"].map((text, i) => (
            <Button key={text} aria-pressed={s.turn === i} onClick={() => play([{ to: { turn: i }, durationMs: 900 }])} data-testid={`turn-${i}`}>
              {text}
            </Button>
          ))}
        </Group>
      )}
      {show.d && <Slider label="Subtract from both sides" value={snapTo(s.d, 1, 0, D_MAX)} min={0} max={D_MAX} step={1} onChange={(d) => update({ d })} display={num(s.d)} testId="d-slider" />}
      {show.x && <Slider label="Try the number x" value={snapTo(s.x, X_STEP, lo, hi)} min={lo} max={hi} step={X_STEP} onChange={(x) => update({ x })} display={num(s.x)} testId="x-slider" />}
      {show.a && <Slider label="a: the middle" value={snapTo(s.a, GRID, -A_MAX, A_MAX)} min={-A_MAX} max={A_MAX} step={GRID} onChange={(a) => update({ a })} display={num(s.a)} testId="a-slider" />}
      {show.r && <Slider label="r: the distance" value={snapTo(s.r, GRID, R_MIN, R_MAX)} min={R_MIN} max={R_MAX} step={GRID} onChange={(r) => update({ r })} display={num(s.r)} testId="r-slider" />}
      {show.p && <Slider label="p" value={snapTo(s.p, 1, -ROOT_MAX, ROOT_MAX)} min={-ROOT_MAX} max={ROOT_MAX} step={1} onChange={(p) => update({ p })} display={num(s.p)} testId="p-slider" />}
      {show.q && <Slider label="q" value={snapTo(s.q, 1, -ROOT_MAX, ROOT_MAX)} min={-ROOT_MAX} max={ROOT_MAX} step={1} onChange={(q) => update({ q })} display={num(s.q)} testId="q-slider" />}
    </section>
  );
}
