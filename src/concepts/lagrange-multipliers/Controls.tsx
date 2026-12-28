"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { C0, C_STEP, HILL_NAME, SHIFT_STEP, THREE_D, T_STEP, cMax, nextSpot, placeOf, pointText, snapAt, spotsOf, stepRange, trailText, type HillId, type LagrangeControl, type LagrangeState } from "./math";

const HILL_IDS: readonly HillId[] = ["oval", "round"];

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<LagrangeState, LagrangeControl> & { mode: "guided" | "sandbox" }) {
  const { hill, trail, c, r, t, turn, level } = state;
  const straight = trail === "line";
  const map = state.pitch === 90;
  const sandbox = mode === "sandbox";
  const show = {
    hill: isEnabled("hill"),
    trail: isEnabled("trail"),
    sides: isEnabled("sides") && straight,
    c: isEnabled("c") && straight,
    shift: isEnabled("shift") && !sandbox,
    r: isEnabled("r") && !straight,
    walk: isEnabled("walk"),
    level: isEnabled("level") && !sandbox,
    next: isEnabled("next"),
    marks: isEnabled("marks") && sandbox,
    view: isEnabled("view"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  const [lo, hi] = stepRange(state);
  const m = cMax(state);
  const place = pointText(placeOf(state));
  const side = (key: "a" | "b") => <Slider label={key} value={state[key]} min={-2} max={2} step={1} onChange={(v) => update({ [key]: v })} valueText={`${key} = ${num(state[key])}, trail ${trailText(state)}`} testId={`${key}-slider`} />;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.hill && (
        <Group label="Hill">
          {HILL_IDS.map((h) => (
            <Button key={h} aria-pressed={hill === h} onClick={() => update({ hill: h })} data-testid={`hill-${h}`}>
              {HILL_NAME[h]}
            </Button>
          ))}
        </Group>
      )}
      {show.trail && (
        <Group label="Trail">
          <Button aria-pressed={straight} onClick={() => update({ trail: "line" })} data-testid="trail-line">
            Straight
          </Button>
          <Button aria-pressed={!straight} onClick={() => update({ trail: "loop" })} data-testid="trail-loop">
            Round
          </Button>
        </Group>
      )}
      {show.sides && (
        <>
          <p className="text-sm">
            ax + by = c: now <span className="font-mono font-medium">{trailText(state)}</span>
          </p>
          {side("a")}
          {side("b")}
        </>
      )}
      {show.c && <Slider label="c" value={c} min={-m} max={m} step={C_STEP} onChange={(v) => update({ c: v })} valueText={`c = ${num(c)}, trail ${trailText(state)}`} testId="c-slider" />}
      {show.shift && <Slider label="c, the trail is x + y = c" value={c} min={2.4} max={3.6} step={SHIFT_STEP} onChange={(v) => update({ c: v })} valueText={`Trail ${trailText(state)}`} testId="shift-slider" />}
      {show.shift && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Move the trail to the east">
          {[0.3, 0.15, 0.03].map((d) => (
            <Button key={d} aria-pressed={Math.abs(c - C0 - d) < 1e-9} onClick={() => update({ c: C0 + d })} data-testid={`shift-${Math.round(d * 100)}`}>
              {`+${d}`}
            </Button>
          ))}
        </div>
      )}
      {show.r && <Slider label="Radius of the trail, in squares" value={r} min={0.5} max={2} step={0.5} onChange={(v) => update({ r: v })} valueText={`Radius ${num(r)} squares`} testId="r-slider" />}
      {show.walk && straight && <Slider label="Where you are" value={t} min={lo} max={hi} step={T_STEP} onChange={(v) => update({ t: snapAt(state, v, T_STEP) })} display={place} valueText={`At ${place}`} testId="walk-slider" />}
      {show.walk && !straight && <Slider label="Where you are" value={turn} min={0} max={360} step={5} onChange={(v) => update({ turn: snapAt(state, v, 5) })} display={place} valueText={`At ${place}, ${num(turn)} degrees around the trail`} testId="turn-slider" />}
      {show.next && (
        <div>
          <Button onClick={() => update(nextSpot(state))} data-testid="next-spot">
            {spotsOf(state).length === 1 ? "Go to the highest point" : "Next place where the arrows line up"}
          </Button>
        </div>
      )}
      {show.level && <Slider label="Height of the contour line, in meters" value={level} min={0} max={12} step={0.25} onChange={(v) => update({ level: v })} valueText={`${num(level)} meters`} testId="level-slider" />}
      {show.view && (
        <Group label="Look at it as">
          <Button aria-pressed={map} onClick={() => play([{ to: { yaw: 0, pitch: 90 }, durationMs: 1400 }])} data-testid="view-map">
            Map
          </Button>
          <Button aria-pressed={!map} onClick={() => play([{ to: { ...THREE_D }, durationMs: 1400 }])} data-testid="view-three">
            3D
          </Button>
        </Group>
      )}
      {show.marks && (
        <>
          {map && <Toggle label="Arrows ∇h and ∇g" checked={state.arrows} onChange={(v) => update({ arrows: v })} testId="toggle-arrows" />}
          <Toggle label="The contour line you stand on" checked={state.line === "under"} onChange={(v) => update({ line: v ? "under" : "none" })} testId="toggle-under" />
        </>
      )}
    </section>
  );
}
