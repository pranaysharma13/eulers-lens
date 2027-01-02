"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { A_MAX, GRID, LEVEL_MAX, ROOT_MAX, WIDES, skipZero, snapTo, type PolyControl, type PolyState } from "./math";

const MEETS = [
  { label: "None", to: { r1: -2, r2: 1, r3: 5 } },
  { label: "Two", to: { r1: -2, r2: 3, r3: 3 } },
  { label: "All three", to: { r1: 3, r2: 3, r3: 3 } },
] as const;
const ROOTS = ["r1", "r2", "r3", "r4"] as const;

export function Controls({ state: s, update, isEnabled, play, mode }: ConceptViewProps<PolyState, PolyControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const show = {
    deg: story && isEnabled("deg"),
    n: !story && isEnabled("n"),
    roots: !story && isEnabled("roots"),
    a: isEnabled("a"),
    level: isEnabled("level"),
    x: story && isEnabled("x"),
    wide: story && isEnabled("wide"),
    out: story && isEnabled("out"),
    meet: story && isEnabled("meet"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  const [low, high] = story ? [-2, 6] : [-LEVEL_MAX, LEVEL_MAX];
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.deg && (
        <Group label="Degree">
          {[1, 2, 3, 4].map((deg) => (
            <Button key={deg} aria-pressed={s.deg === deg} onClick={() => update({ deg })} data-testid={`deg-${deg}`}>
              {deg}
            </Button>
          ))}
        </Group>
      )}
      {show.n && (
        <Group label="How many roots">
          {[1, 2, 3, 4].map((n) => (
            <Button key={n} aria-pressed={s.n === n} onClick={() => update({ n })} data-testid={`n-${n}`}>
              {n}
            </Button>
          ))}
        </Group>
      )}
      {show.meet && (
        <Group label="Roots that meet at 3">
          {MEETS.map((m, i) => (
            <Button key={m.label} aria-pressed={s.r1 === m.to.r1 && s.r2 === m.to.r2 && s.r3 === m.to.r3} onClick={() => play([{ to: m.to, durationMs: 1200 }])} data-testid={`meet-${i}`}>
              {m.label}
            </Button>
          ))}
        </Group>
      )}
      {show.wide && (
        <Group label="Look as far as x =">
          {WIDES.map((w) => (
            <Button key={w} aria-pressed={s.wide === w} onClick={() => play([{ to: { wide: w }, durationMs: 1000 }])} data-testid={`wide-${w}`}>
              {w}
            </Button>
          ))}
        </Group>
      )}
      {show.out && (
        <Group label="Factors taken out">
          {[0, 1, 2, 3].map((out) => (
            <Button key={out} aria-pressed={s.out === out} onClick={() => update({ out })} data-testid={`out-${out}`}>
              {out}
            </Button>
          ))}
        </Group>
      )}
      {show.roots &&
        ROOTS.slice(0, s.n).map((r, i) => (
          <Slider key={r} label={`Root ${i + 1}`} value={snapTo(s[r], 1, -ROOT_MAX, ROOT_MAX)} min={-ROOT_MAX} max={ROOT_MAX} step={1} onChange={(v) => update({ [r]: v })} display={num(s[r])} testId={`${r}-slider`} />
        ))}
      {show.a && <Slider label="a: the number in front" value={snapTo(s.a, GRID, -A_MAX, A_MAX)} min={-A_MAX} max={A_MAX} step={GRID} onChange={(a) => update((p) => ({ ...p, a: skipZero(a, p.a) }))} display={num(s.a)} testId="a-slider" />}
      {show.level && <Slider label="Level line at height" value={snapTo(s.level, GRID, low, high)} min={low} max={high} step={GRID} onChange={(level) => update({ level })} display={num(s.level)} testId="level-slider" />}
      {show.x && <Slider label="Read the curve at x =" value={snapTo(s.x, GRID, -3, 6)} min={-3} max={6} step={GRID} onChange={(x) => update({ x })} display={num(s.x)} testId="x-slider" />}
    </section>
  );
}
