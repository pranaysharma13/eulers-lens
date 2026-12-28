"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { SURFACES, SURFACE_IDS, THREE_D, snapPoint, type TangentControl, type TangentState } from "./math";

const ZOOMS = [
  { zoom: 0, label: "1×" },
  { zoom: 1, label: "10×" },
  { zoom: 2, label: "100×" },
] as const;
/** Step 5: the same step, large enough to see, then half and a tenth of it. */
const SCALES = [
  { dx: 2, dy: 3, label: "2 m and 3 m" },
  { dx: 1, dy: 1.5, label: "Half" },
  { dx: 0.2, dy: 0.3, label: "A tenth" },
] as const;

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<TangentState, TangentControl> & { mode: "guided" | "sandbox" }) {
  const { surface, view, p, dx, dy, zoom } = state;
  const s = SURFACES[surface];
  const garden = surface === "garden";
  const land = view === "land";
  const map = land && state.pitch === 90;
  const show = {
    surface: isEnabled("surface"),
    view: isEnabled("view"),
    p: isEnabled("p"),
    step: isEnabled("step"),
    // Only in the story: these steps are longer than the sliders of Explore go.
    scale: isEnabled("scale") && mode === "guided",
    plane: isEnabled("plane") && land,
    zoom: isEnabled("zoom") && land,
  };
  if (!Object.values(show).some(Boolean)) return null;
  const three = () => play([{ to: { view: "land", ...THREE_D[surface] }, durationMs: land ? 1400 : 0 }]);
  const names = garden ? (["length", "width"] as const) : (["x (east)", "y (north)"] as const);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.surface && (
        <Group label="Surface">
          {SURFACE_IDS.map((id) => (
            <Button key={id} aria-pressed={surface === id} onClick={() => update({ surface: id, p: SURFACES[id].start, zoom: 0, view: id === "garden" ? "plan" : "land", ...(land ? {} : { yaw: 0, pitch: 90 }) })} data-testid={`surface-${id}`}>
              {SURFACES[id].name}
            </Button>
          ))}
        </Group>
      )}
      {show.view && (
        <Group label="Look at it as">
          {garden && (
            <Button aria-pressed={!land} onClick={() => update({ view: "plan" })} data-testid="view-plan">
              Garden
            </Button>
          )}
          <Button aria-pressed={map} onClick={() => play([{ to: { view: "land", yaw: 0, pitch: 90 }, durationMs: land ? 1400 : 0 }])} data-testid="view-map">
            Map
          </Button>
          <Button aria-pressed={land && !map} onClick={three} data-testid="view-three">
            3D
          </Button>
        </Group>
      )}
      {show.p && <Slider label={garden ? "Length of the garden, x" : `Your place, ${names[0]}`} value={p[0]} min={s.x[0]} max={s.x[1]} step={s.x[2]} onChange={(v) => update((t) => ({ ...t, p: snapPoint(t.surface, [v, t.p[1]]) }))} valueText={`x = ${num(p[0])}`} testId="x-slider" />}
      {show.p && <Slider label={garden ? "Width of the garden, y" : `Your place, ${names[1]}`} value={p[1]} min={s.y[0]} max={s.y[1]} step={s.y[2]} onChange={(v) => update((t) => ({ ...t, p: snapPoint(t.surface, [t.p[0], v]) }))} valueText={`y = ${num(p[1])}`} testId="y-slider" />}
      {show.step && <Slider label={garden ? "Longer by Δx" : "Step to the east, Δx"} value={dx} min={-1} max={1} step={0.05} onChange={(v) => update({ dx: v })} valueText={`Δx = ${num(dx)}`} testId="dx-slider" />}
      {show.step && <Slider label={garden ? "Wider by Δy" : "Step to the north, Δy"} value={dy} min={-1} max={1} step={0.05} onChange={(v) => update({ dy: v })} valueText={`Δy = ${num(dy)}`} testId="dy-slider" />}
      {show.scale && (
        <Group label="Size of the step">
          {SCALES.map((k) => (
            <Button key={k.label} aria-pressed={dx === k.dx && dy === k.dy} onClick={() => play([{ to: { dx: k.dx, dy: k.dy }, durationMs: 900 }])} data-testid={`scale-${k.dx}`}>
              {k.label}
            </Button>
          ))}
        </Group>
      )}
      {show.zoom && (
        <Group label="Zoom in on your place">
          {ZOOMS.map((z) => (
            <Button key={z.zoom} aria-pressed={zoom === z.zoom} onClick={() => play([{ to: { zoom: z.zoom }, durationMs: 1400 }])} data-testid={`zoom-${z.zoom}`}>
              {z.label}
            </Button>
          ))}
        </Group>
      )}
      {show.plane && mode === "sandbox" && <Toggle label="Tangent plane" checked={state.plane} onChange={(v) => update({ plane: v })} testId="toggle-plane" />}
    </section>
  );
}
