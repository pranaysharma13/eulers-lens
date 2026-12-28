"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { CUT_STEP, GRID_TEXT, SHAPE_NAME, THE, TOP, Z_STEP, cameraFor, cutRange, extent, type DoubleControl, type DoubleState, type GridId, type Mode, type ShapeId } from "./math";

const SHAPES: readonly ShapeId[] = ["hill", "cone", "dome", "land"];
const MODES: readonly (readonly [Mode, string])[] = [
  ["boxes", "Boxes"],
  ["upright", "Upright slices"],
  ["level", "Level slices"],
  ["flat", "Flat block"],
];
const GRIDS: readonly GridId[] = [1, 2, 3, 4];

export function Controls({ state, update, isEnabled, play, mode: place }: ConceptViewProps<DoubleState, DoubleControl> & { mode: "guided" | "sandbox" }) {
  const { shape, mode, grid, axis, cut, z, sink, flat } = state;
  const show = {
    shape: isEnabled("shape"),
    mode: isEnabled("mode") && place === "sandbox",
    grid: isEnabled("grid") && mode === "boxes",
    axis: isEnabled("axis") && mode === "upright",
    cut: isEnabled("cut") && mode === "upright",
    z: isEnabled("z") && (mode === "level" || mode === "three"),
    sink: isEnabled("sink") && place === "guided",
    flat: isEnabled("flat") && mode === "flat",
  };
  if (!Object.values(show).some(Boolean)) return null;
  const [lo, hi] = cutRange(shape, axis);
  /** The slices come toward you from the northeast, everything else is seen from the southeast. */
  const setMode = (m: Mode) => (m === mode ? undefined : update({ mode: m, ...(m === "upright" || mode === "upright" ? cameraFor(shape, m) : {}) }));
  const middle = (s: ShapeId, a: DoubleState["axis"]) => (s === "land" ? extent(s, a)[1] / 2 : 0);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.shape && (
        <Group label="Shape">
          {SHAPES.map((s) => (
            <Button key={s} aria-pressed={shape === s} onClick={() => update({ shape: s, cut: middle(s, axis), z: TOP[s] / 4, flat: 3, ...(mode === "upright" ? cameraFor(s, mode) : {}) })} data-testid={`shape-${s}`}>
              {SHAPE_NAME[s]}
            </Button>
          ))}
        </Group>
      )}
      {show.mode && (
        <Group label="Measure it with">
          {MODES.map(([m, name]) => (
            <Button key={m} aria-pressed={mode === m} onClick={() => setMode(m)} data-testid={`mode-${m}`}>
              {name}
            </Button>
          ))}
        </Group>
      )}
      {show.grid && (
        <Group label="Width of a box, in squares">
          {GRIDS.map((g) => (
            <Button key={g} aria-pressed={grid === g} onClick={() => update({ grid: g })} data-testid={`grid-${g}`}>
              {GRID_TEXT[g]}
            </Button>
          ))}
        </Group>
      )}
      {show.axis && (
        <Group label="Add the slices">
          <Button aria-pressed={axis === "y"} onClick={() => update({ axis: "y", cut: middle(shape, "y") })} data-testid="axis-y">
            South to north
          </Button>
          <Button aria-pressed={axis === "x"} onClick={() => update({ axis: "x", cut: middle(shape, "x") })} data-testid="axis-x">
            West to east
          </Button>
        </Group>
      )}
      {show.cut && <Slider label={`Last slice, at ${axis}`} value={cut} min={lo} max={hi} step={CUT_STEP} onChange={(v) => update({ cut: v })} valueText={`Slice at ${axis} = ${num(cut)}`} testId="cut-slider" />}
      {show.cut && (
        <div>
          <Button
            onClick={() =>
              play([
                { to: { cut: lo }, durationMs: 0, holdMs: 300 },
                { to: { cut: hi }, durationMs: 3500 },
              ])
            }
            data-testid="play-slices"
          >
            Add all slices
          </Button>
        </div>
      )}
      {show.z && <Slider label="Height of the slice, in meters" value={z} min={0} max={TOP[shape]} step={shape === "land" ? 0.25 : Z_STEP} onChange={(v) => update({ z: v })} valueText={`${num(z)} meters`} testId="z-slider" />}
      {show.sink && <Slider label="How far it has sunk" value={sink} min={0} max={1} step={0.05} onChange={(v) => update({ sink: v })} display={`${Math.round(sink * 100)}%`} valueText={`${Math.round(sink * 100)} percent of the way to level`} testId="sink-slider" />}
      {show.flat && <Slider label="Height of the flat block, in meters" value={flat} min={0} max={TOP[shape]} step={0.25} onChange={(v) => update({ flat: v })} valueText={`${num(flat)} meters, on the same base as ${THE[shape]}`} testId="flat-slider" />}
    </section>
  );
}
