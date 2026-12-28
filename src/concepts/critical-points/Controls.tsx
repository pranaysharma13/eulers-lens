"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { PASS_HEIGHT, SHAPES, SHAPE_IDS, VALLEY_HEIGHT, dirText, quadText, snapPoint, threeD, type CriticalControl, type CriticalState } from "./math";

const PRESETS = [
  { id: "valley", a: 1, b: 0, c: 1 },
  { id: "summit", a: -1, b: 0, c: -1 },
  { id: "pass", a: 1, b: 0, c: -1 },
  { id: "question", a: 1, b: 4, c: 1 },
] as const;

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<CriticalState, CriticalControl> & { mode: "guided" | "sandbox" }) {
  const { shape, a, b, c, p, cut, dir } = state;
  const sandbox = mode === "sandbox";
  const map = state.pitch === 90;
  const quad = shape === "quad";
  const show = {
    shape: isEnabled("shape"),
    shapes: isEnabled("shapes") && !sandbox,
    coefs: isEnabled("coefs") && quad,
    b: isEnabled("b") && quad,
    p: isEnabled("p"),
    cut: isEnabled("cut"),
    dir: isEnabled("dir") && cut === "one",
    plane: isEnabled("plane") && !map,
    water: isEnabled("water") && shape === "lake",
    view: isEnabled("view"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  const coef = (key: "a" | "b" | "c", label: string) => <Slider label={label} value={state[key]} min={-4} max={4} step={1} onChange={(v) => update({ [key]: v })} valueText={`${key} = ${num(state[key])}`} testId={`${key}-slider`} />;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.shape && (
        <Group label="Ground">
          {SHAPE_IDS.map((id) => (
            <Button key={id} aria-pressed={shape === id} onClick={() => update({ shape: id, p: [0, 0], lake: false, ...(map ? {} : threeD({ shape: id, b })) })} data-testid={`shape-${id}`}>
              {SHAPES[id].name}
            </Button>
          ))}
        </Group>
      )}
      {show.shapes && (
        <Group label="Ground">
          {PRESETS.map((k) => (
            <Button key={k.id} aria-pressed={a === k.a && b === k.b && c === k.c} onClick={() => play([{ to: { a: k.a, b: k.b, c: k.c }, durationMs: 1200 }])} data-testid={`preset-${k.id}`}>
              {quadText(k)}
            </Button>
          ))}
        </Group>
      )}
      {show.coefs && coef("a", "a, for x²")}
      {(show.coefs || show.b) && coef("b", "b, for the mixed term xy")}
      {show.coefs && coef("c", "c, for y²")}
      {show.p && <Slider label="Your place, x (east)" value={p[0]} min={-SHAPES[shape].x} max={SHAPES[shape].x} step={0.5} onChange={(v) => update((s) => ({ ...s, p: snapPoint(s.shape, [v, s.p[1]]) }))} valueText={`x = ${num(p[0])}`} testId="x-slider" />}
      {show.p && <Slider label="Your place, y (north)" value={p[1]} min={-SHAPES[shape].y} max={SHAPES[shape].y} step={0.5} onChange={(v) => update((s) => ({ ...s, p: snapPoint(s.shape, [s.p[0], v]) }))} valueText={`y = ${num(p[1])}`} testId="y-slider" />}
      {show.cut && (
        <Group label="Cut through your place">
          <Button aria-pressed={cut === "none"} onClick={() => update({ cut: "none", bend: false })} data-testid="cut-none">
            No cut
          </Button>
          <Button aria-pressed={cut === "axes"} onClick={() => update({ cut: "axes", bend: false })} data-testid="cut-axes">
            Along x and y
          </Button>
          <Button aria-pressed={cut === "one"} onClick={() => update({ cut: "one", bend: true })} data-testid="cut-one">
            Any direction
          </Button>
        </Group>
      )}
      {show.dir && <Slider label="Direction of the cut" value={dir} min={0} max={360} step={15} onChange={(v) => update({ dir: v })} display={dirText(dir)} valueText={`Direction ${dirText(dir)}, ${num(dir)} degrees counterclockwise from east`} testId="dir-slider" />}
      {show.water && sandbox && <Toggle label="Water in the valley" checked={state.lake} onChange={(v) => update({ lake: v })} testId="toggle-lake" />}
      {show.water && state.lake && <Slider label="Water level, in meters" value={state.water} min={VALLEY_HEIGHT} max={PASS_HEIGHT} step={0.25} onChange={(v) => update({ water: v })} valueText={`Water level ${num(state.water)} meters`} testId="water-slider" />}
      {show.view && (
        <Group label="Look at it as">
          <Button aria-pressed={map} onClick={() => play([{ to: { yaw: 0, pitch: 90 }, durationMs: 1400 }])} data-testid="view-map">
            Map
          </Button>
          <Button aria-pressed={!map} onClick={() => play([{ to: { ...threeD(state) }, durationMs: 1400 }])} data-testid="view-three">
            3D
          </Button>
        </Group>
      )}
      {show.plane && sandbox && <Toggle label="Tangent plane" checked={state.plane} onChange={(v) => update({ plane: v })} testId="toggle-plane" />}
    </section>
  );
}
