"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { crossesItself, type Point } from "@/lib/field";
import { num, pair } from "@/lib/math/terms";
import { FIELD_IDS, FIELD_NAME, totalSoFar, type GreenControl, type GreenState } from "./math";

const TOWERS: readonly { p: Point; name: string }[] = [
  { p: [0, 0], name: "At a corner" },
  { p: [2, 2], name: "Inside" },
  { p: [-1, -1], name: "Outside" },
];

export function Controls({ state: s, update, isEnabled, play, mode }: ConceptViewProps<GreenState, GreenControl> & { mode: "guided" | "sandbox" }) {
  const all = mode === "sandbox";
  const on = (c: GreenControl) => !all && isEnabled(c);
  if (!all && !(["walk", "radius", "gap", "loop", "tower", "trace"] as const).some(on)) return null;
  const crossed = crossesItself(s.pts);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {all && (
        <>
          <Group label="Arrows">
            {FIELD_IDS.map((id) => (
              <Button key={id} aria-pressed={s.field === id} onClick={() => update({ field: id })} data-testid={`field-${id}`}>
                {FIELD_NAME[id]}
              </Button>
            ))}
          </Group>
          <Group label="Walk">
            <Button aria-pressed={!s.back} onClick={() => update({ back: false })} data-testid="walk-forth">
              This way
            </Button>
            <Button aria-pressed={s.back} onClick={() => update({ back: true })} data-testid="walk-back">
              The other way
            </Button>
            <Button onClick={() => play([{ to: { s: 0 }, durationMs: 0, holdMs: 200 }, { to: { s: 1 }, durationMs: 5000 }])} data-testid="play-walk">
              Walk around
            </Button>
          </Group>
        </>
      )}
      {(all || on("walk")) && <Slider label="Part of the walk done" value={s.s} min={0} max={1} step={0.01} onChange={(v) => update({ s: v })} display={`${num(s.s * 100)}%`} valueText={`${num(s.s * 100)}% of the walk, ${num(totalSoFar(s))} so far`} testId="walk-slider" />}
      {on("radius") && <Slider label="Radius" value={s.r} min={0.5} max={2} step={0.25} onChange={(v) => update({ r: v })} testId="radius-slider" />}
      {on("gap") && <Slider label="Distance between the pieces" value={s.gap} min={0} max={1} step={0.05} onChange={(v) => update({ gap: v })} display={s.gap === 0 ? "together" : s.gap === 1 ? "apart" : `${num(s.gap * 100)}%`} valueText={s.gap === 0 ? "Pushed together" : `${num(s.gap * 100)}% apart`} testId="gap-slider" />}
      {on("loop") && (
        <>
          <Slider label="South side of the loop, y" value={s.low} min={-1} max={0.75} step={0.25} onChange={(v) => update({ low: v })} testId="low-slider" />
          <Slider label="North side of the loop, y" value={s.high} min={-0.75} max={1} step={0.25} onChange={(v) => update({ high: v })} testId="high-slider" />
        </>
      )}
      {on("tower") && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Place of the tower">
          {TOWERS.map(({ p, name }) => (
            <Button key={name} aria-pressed={s.tower[0] === p[0] && s.tower[1] === p[1]} onClick={() => play([{ to: { tower: p }, durationMs: 900 }])} data-testid={`tower-${name.split(" ").pop()}`}>
              {name}
            </Button>
          ))}
        </div>
      )}
      {on("trace") && (
        <>
          <Slider label="Part of the edge traced" value={s.trace} min={0} max={1} step={0.01} onChange={(v) => update({ trace: v })} display={`${num(s.trace * 100)}%`} testId="trace-slider" />
          <div>
            <Button onClick={() => play([{ to: { trace: 0 }, durationMs: 0, holdMs: 200 }, { to: { trace: 1 }, durationMs: 7000 }])} data-testid="play-trace">
              Trace the edge
            </Button>
          </div>
        </>
      )}
      {all && (
        <>
          {!crossed && <Toggle label="Cut into pieces" checked={s.pieces} onChange={(v) => update({ pieces: v, gap: v ? 1 : 0, wedges: false })} testId="toggle-pieces" />}
          {!crossed && s.pieces && <Slider label="Distance between the pieces" value={s.gap} min={0} max={1} step={0.05} onChange={(v) => update({ gap: v })} display={s.gap === 0 ? "together" : s.gap === 1 ? "apart" : `${num(s.gap * 100)}%`} testId="gap-slider" />}
          {s.field === "half" && <Toggle label="Tower and triangles" checked={s.wedges} onChange={(v) => update({ wedges: v, pieces: false })} testId="toggle-tower" />}
          <Toggle label="Coordinates of the corners" checked={s.names} onChange={(v) => update({ names: v })} testId="toggle-names" />
          <p className="text-sm text-muted">Drag the corners{s.wedges && s.field === "half" ? ` and the tower, now at ${pair(...s.tower)}` : ""}.</p>
          {crossed && (
            <p className="text-sm" data-testid="crossed-note">
              This walk crosses or touches itself. Ground that it goes around clockwise counts negative (orange), so the total can even be 0.
            </p>
          )}
        </>
      )}
    </section>
  );
}
