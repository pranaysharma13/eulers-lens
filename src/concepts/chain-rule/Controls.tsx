"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num, tidy } from "@/lib/math/terms";
import { ALONG_STEP, HILL_NAME, THREE_D, alongRange, angleOf, dirText, lapTime, type ChainControl, type ChainState, type HillId } from "./math";

const HILL_IDS: readonly HillId[] = ["oval", "round"];

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<ChainState, ChainControl> & { mode: "guided" | "sandbox" }) {
  const { hill, path, r, dir, way, speed, turn, along } = state;
  const circle = path === "circle";
  const map = state.pitch === 90;
  const show = {
    hill: isEnabled("hill"),
    path: isEnabled("path"),
    r: isEnabled("r") && circle,
    dir: isEnabled("dir") && !circle,
    way: isEnabled("way") && circle,
    speed: isEnabled("speed"),
    walk: isEnabled("walk"),
    view: isEnabled("view"),
    arrows: isEnabled("arrows") && map,
  };
  if (!Object.values(show).some(Boolean)) return null;
  const [lo, hi] = alongRange(hill, dir);
  const place = dirText(tidy(angleOf(state)));
  // A lap at 2 squares a minute takes four seconds, at 4 squares a minute two.
  const walk = () =>
    circle
      ? play([
          { to: { turn: 0 }, durationMs: 0 },
          { to: { turn: 360 }, durationMs: 8000 / speed },
        ])
      : play([
          { to: { along: lo }, durationMs: 0 },
          { to: { along: hi }, durationMs: ((hi - lo) / speed) * 1400 },
        ]);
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
      {show.path && (
        <Group label="Path">
          <Button aria-pressed={circle} onClick={() => update({ path: "circle" })} data-testid="path-circle">
            Circle
          </Button>
          <Button aria-pressed={!circle} onClick={() => update({ path: "line", along: 0 })} data-testid="path-line">
            Straight through (2, 1)
          </Button>
        </Group>
      )}
      {show.r && <Slider label="Radius of the circle, in squares" value={r} min={0.5} max={2} step={0.5} onChange={(v) => update({ r: v })} valueText={`Radius ${num(r)} squares`} testId="r-slider" />}
      {show.dir && <Slider label="Direction of the path" value={dir} min={0} max={345} step={15} onChange={(v) => update({ dir: v })} display={dirText(dir)} valueText={`Direction ${dirText(dir)}, ${num(dir)} degrees counterclockwise from east`} testId="dir-slider" />}
      {show.way && (
        <Group label="Way round">
          <Button aria-pressed={way === 1} onClick={() => update({ way: 1 })} data-testid="way-ccw">
            Counterclockwise
          </Button>
          <Button aria-pressed={way === -1} onClick={() => update({ way: -1 })} data-testid="way-cw">
            Clockwise
          </Button>
        </Group>
      )}
      {show.speed && (
        <Group label="Squares per minute">
          {([2, 4] as const).map((v) => (
            <Button key={v} aria-pressed={speed === v} onClick={() => update({ speed: v })} data-testid={`speed-${v}`}>
              {v}
            </Button>
          ))}
        </Group>
      )}
      {show.walk && circle && <Slider label="Where you are" value={turn} min={0} max={360} step={15} onChange={(v) => update({ turn: v })} display={place} valueText={`${num(turn)} degrees of the lap done, now at ${place}, one lap takes ${num(lapTime(state))} minutes`} testId="turn-slider" />}
      {show.walk && !circle && <Slider label="Where you are, squares past (2, 1)" value={along} min={lo} max={hi} step={ALONG_STEP} onChange={(v) => update({ along: v })} valueText={`${num(along)} squares past (2, 1)`} testId="along-slider" />}
      {show.walk && (
        <div>
          <Button onClick={walk} data-testid="play-walk">
            {circle ? "▶ Walk one lap" : "▶ Walk the path"}
          </Button>
        </div>
      )}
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
      {show.arrows && mode === "sandbox" && <Toggle label="Gradient and velocity" checked={state.arrows} onChange={(v) => update({ arrows: v })} testId="toggle-arrows" />}
    </section>
  );
}
