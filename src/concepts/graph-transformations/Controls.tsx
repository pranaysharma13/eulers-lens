"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { A_MAX, BASES, BASE_NAMES, B_MAX, B_MIN, GRID, H_MAX, K_MAX, T_MAX, T_MIN, clock, hours, one, snapTo, type MoveControl, type MoveState } from "./math";

const MIRRORS = [
  { id: "none", label: "f(x)", turn: 0, fold: 0 },
  { id: "turn", label: "f(−x)", turn: 1, fold: 0 },
  { id: "fold", label: "|f(x)|", turn: 0, fold: 1 },
] as const;
const STAGES = ["No move", "One move", "Both moves"] as const;

export function Controls({ state: s, update, isEnabled, play, mode }: ConceptViewProps<MoveState, MoveControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const day = s.look === "warmer" || s.look === "later" || s.look === "answer";
  const show = {
    base: isEnabled("base"),
    a: isEnabled("a"),
    b: isEnabled("b"),
    h: isEnabled("h"),
    k: isEnabled("k"),
    p: !story && isEnabled("p"),
    t: story && isEnabled("t"),
    mirror: story && isEnabled("mirror"),
    stage: story && isEnabled("stage"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  // In the story the next step reads f as x² or a wave only.
  const names = story ? BASE_NAMES.filter((n) => n === "parabola" || n === "wave") : BASE_NAMES;
  const [pMin, pMax] = BASES[s.base].points;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.base && (
        <Group label="Graph f">
          {names.map((name) => (
            <Button key={name} aria-pressed={s.base === name} onClick={() => update({ base: name, p: 1 })} data-testid={`base-${name}`}>
              {BASES[name].label}
            </Button>
          ))}
        </Group>
      )}
      {show.mirror && (
        <Group label="Show">
          {MIRRORS.map((m) => (
            <Button key={m.id} aria-pressed={s.turn === m.turn && s.fold === m.fold} onClick={() => play([{ to: { turn: m.turn, fold: m.fold }, durationMs: 700 }])} data-testid={`mirror-${m.id}`}>
              {m.label}
            </Button>
          ))}
        </Group>
      )}
      {show.stage && (
        <Group label="Moves made">
          {STAGES.map((text, i) => (
            <Button key={text} aria-pressed={s.stage === i} onClick={() => play([{ to: { stage: i }, durationMs: 700 }])} data-testid={`stage-${i}`}>
              {text}
            </Button>
          ))}
        </Group>
      )}
      {show.a && <Slider label="a: heights times" value={snapTo(s.a, GRID, -A_MAX, A_MAX)} min={-A_MAX} max={A_MAX} step={GRID} onChange={(a) => update({ a })} display={num(s.a)} testId="a-slider" />}
      {show.b && <Slider label={story ? "Number in front of x" : "b: number in front of x"} value={snapTo(Math.abs(s.b), GRID, B_MIN, B_MAX)} min={B_MIN} max={B_MAX} step={GRID} onChange={(b) => update({ b: s.b < 0 ? -b : b })} display={num(s.b)} testId="b-slider" />}
      {show.b && !story && <Toggle label="Mirror left and right (b below 0)" checked={s.b < 0} onChange={(on) => update({ b: on ? -Math.abs(s.b) : Math.abs(s.b) })} testId="flip-toggle" />}
      {show.h &&
        (day ? (
          <Slider label="Today comes later by" value={snapTo(s.h, 1, 0, H_MAX)} min={0} max={H_MAX} step={1} onChange={(h) => update({ h })} display={hours(s.h)} testId="h-slider" />
        ) : (
          <Slider label="h: to the right" value={snapTo(s.h, GRID, -H_MAX, H_MAX)} min={-H_MAX} max={H_MAX} step={GRID} onChange={(h) => update({ h })} display={num(s.h)} testId="h-slider" />
        ))}
      {show.k &&
        (day ? (
          <Slider label="Today is warmer by" value={snapTo(s.k, 1, 0, K_MAX)} min={0} max={K_MAX} step={1} onChange={(k) => update({ k })} display={`${one(s.k)} °C`} testId="k-slider" />
        ) : (
          <Slider label="k: up" value={snapTo(s.k, GRID, -K_MAX, K_MAX)} min={-K_MAX} max={K_MAX} step={GRID} onChange={(k) => update({ k })} display={num(s.k)} testId="k-slider" />
        ))}
      {show.t && <Slider label="Time today" value={snapTo(s.t, 1, T_MIN, T_MAX)} min={T_MIN} max={T_MAX} step={1} onChange={(t) => update({ t })} display={clock(s.t)} testId="t-slider" />}
      {show.p && <Slider label="Follow the point of f at x =" value={snapTo(s.p, GRID, pMin, pMax)} min={pMin} max={pMax} step={GRID} onChange={(p) => update({ p })} display={num(s.p)} testId="p-slider" />}
    </section>
  );
}
