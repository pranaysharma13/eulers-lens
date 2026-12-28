"use client";

import { useMemo, type ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { AXIS, Caption, Compass, PAPER, TurnArea, Txt, boxOf, fit, path, stroke, type Place } from "@/components/surface/kit";
import { Surface3D } from "@/components/surface/Surface3D";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { num } from "@/lib/math/terms";
import { cssVar } from "@/lib/palette";
import type { Camera, Vec3 } from "@/lib/project3d";
import { facing, multiples, surfaceOf, type Layer, type Point, type Surface } from "@/lib/surface";
import { AVERAGE, FRACTION, GRID_TEXT, LAND, OVALS, RX, RY, SCALE, SHAPE_NAME, THE, TOP, amount, baseArea, boxSum, boxesOf, extent, heightAt, levelArea, oval, shareAt, sliceArea, sunk, volumeOf, volumeUpTo, type Axis, type DoubleControl, type DoubleState, type GridId, type OvalId, type ShapeId } from "./math";

type Props = ConceptViewProps<DoubleState, DoubleControl>;
const FACE = { fill: `color-mix(in srgb, ${cssVar("area")} 45%, ${PAPER})`, stroke: cssVar("area"), strokeWidth: 1.5, strokeLinejoin: "round" as const };

export function captionOf(s: DoubleState): string {
  const { shape, mode } = s;
  if (mode === "boxes") return `${boxesOf(shape, s.grid).length} boxes: ${amount(boxSum(shape, s.grid), "block")}`;
  if (mode === "upright") return `Slice at ${s.axis} = ${num(s.cut)}: ${amount(sliceArea(shape, s.axis, s.cut), "tile")}`;
  if (mode === "level") return `Slice at ${num(s.z)} m: ${amount(levelArea(shape, s.z), "square")}`;
  if (mode === "flat") return `Flat block: ${amount(s.flat * baseArea(shape), "block")}`;
  if (mode === "three") return `Level slices at ${num(s.z)} m`;
  if (s.sink === 0) return shape === "land" ? "The landscape xy" : `${SHAPE_NAME[shape].replace("Oval hill", "The hill")} in its can`;
  return s.sink === 1 ? `Level at ${num(AVERAGE[shape])} m: ${amount(volumeOf(shape), "block")}` : `Highest point ${num(sunk(shape, TOP[shape], s.sink))} m: ${amount(volumeOf(shape), "block")}`;
}

// ---------- the solids as level layers ----------

const NO_STRIPS: Layer["strips"] = { s: [], e: [], n: [], w: [] };
interface Part {
  axis?: Axis;
  cut?: number;
  /** Nothing above this height. */
  top?: number;
  sink?: number;
  /** Fewer layers for small pictures. */
  layers?: number;
}
/** Cone, hill or dome: every level slice is an exact oval, or a piece of one. */
function ovalSurface(shape: OvalId, { axis, cut, top, sink = 0, layers: count = 48 }: Part): Surface {
  const low = sunk(shape, 0, sink);
  const peak = sunk(shape, 12, sink);
  const hi = Math.min(peak, top ?? peak);
  const share = (h: number) => (h <= low ? 1 : sink === 1 ? 0 : shareAt(shape, (h - low) / (1 - sink)));
  const ring = (h: number) => oval(share(h), axis, cut);
  const layers: Layer[] = [];
  for (let i = 0; i <= count; i++) {
    const h = (hi * i) / count;
    const pts = ring(Math.min(h, sink === 1 ? low : h));
    if (pts.length) layers.push({ h, k: h / 12, outlines: [pts.map(([x, y]) => [x, y, false] as const)], strips: NO_STRIPS });
  }
  const lines = multiples(2, 0, 10)
    .map((v) => ({ h: sunk(shape, v, sink), pts: oval(shareAt(shape, v), axis, cut) }))
    // Level at last, only the rim is left.
    .filter((l, i) => l.pts.length > 0 && (sink === 1 ? i === 0 : l.h < hi - 1e-9))
    .map((l) => ({ h: l.h, runs: [l.pts] }));
  if (sink > 0) lines.unshift({ h: 0, runs: [oval(1)] });
  return { f: () => 0, rect: { x0: -RX, x1: RX, y0: -RY, y1: RY }, lo: 0, hi: Math.max(hi, 1e-9), layers, lines };
}
/** The landscape, or its part up to a cut or below a level. */
function landSurface({ axis, cut, top }: Part): Surface | null {
  const rect = { x0: 0, x1: axis === "x" ? cut! : LAND.x, y0: 0, y1: axis === "y" ? cut! : LAND.y };
  if (rect.x1 <= 0 || rect.y1 <= 0) return null;
  const full = surfaceOf((x, y) => x * y, rect, { n: 24, count: 32, lines: multiples(1, 1, 5), floor: 0 });
  if (top === undefined) return full;
  const layers = full.layers.filter((l) => l.h < top);
  return { ...full, f: (x, y) => Math.min(x * y, top), hi: Math.max(top, 1e-9), layers: layers.length ? layers : full.layers.slice(0, 1), lines: full.lines.filter((l) => l.h < top) };
}
const solidOf = (shape: ShapeId, part: Part): Surface | null => (shape === "land" ? landSurface(part) : ovalSurface(shape, part));

const RECT: readonly Point[] = [[0, 0], [LAND.x, 0], [LAND.x, LAND.y], [0, LAND.y], [0, 0]];
const baseOf = (shape: ShapeId): readonly Point[] => (shape === "land" ? RECT : oval(1));

/** The upright cut, as a closed outline. */
function faceOf(shape: ShapeId, axis: Axis, cut: number): Vec3[] {
  const [a, b] = shape === "land" ? [0, axis === "x" ? LAND.y : LAND.x] : (() => { const w = axis === "x" ? Math.sqrt(Math.max(0, (12 - cut * cut) / 2)) : Math.sqrt(Math.max(0, 12 - 2 * cut * cut)); return [-w, w]; })();
  if (b - a < 1e-9) return [];
  const place = (s: number, z: number): Vec3 => (axis === "x" ? [cut, s, z] : [s, cut, z]);
  // Close together at the ends, where the dome is steep.
  const top = Array.from({ length: 65 }, (_, i) => { const s = (a + b) / 2 - ((b - a) / 2) * Math.cos((Math.PI * i) / 64); return place(s, heightAt(shape, axis === "x" ? cut : s, axis === "x" ? s : cut)); });
  return [place(a, 0), ...top, place(b, 0)];
}

/** Where the outline of an upright can touches: its leftmost and rightmost point as the camera sees it. */
function sides(at: Place, h: number): [Point, Point] {
  const ring = oval(1);
  let [l, r] = [ring[0], ring[0]];
  for (const p of ring) {
    if (at(p[0], p[1], h)[0] < at(l[0], l[1], h)[0]) l = p;
    if (at(p[0], p[1], h)[0] > at(r[0], r[1], h)[0]) r = p;
  }
  return [l, r];
}
/** The can: its rims and the two edges that you see. */
function Can({ at, height = 12, color = false, testId }: { at: Place; height?: number; color?: boolean; testId?: string }) {
  const style = color ? stroke("area", 1.75) : { fill: "none", stroke: AXIS, strokeWidth: 1.25, opacity: 0.6 };
  return (
    <g data-testid={testId}>
      <path d={path(oval(1).map(([x, y]) => at(x, y, height)))} style={style} />
      {sides(at, height).map(([x, y], i) => (
        <path key={i} d={path([at(x, y, 0), at(x, y, height)])} style={style} />
      ))}
    </g>
  );
}

// ---------- boxes ----------

function Boxes({ shape, grid, at, camera }: { shape: ShapeId; grid: GridId; at: Place; camera: Camera }) {
  const boxes = useMemo(() => boxesOf(shape, grid), [shape, grid]);
  const w = 1 / grid;
  // Toward the camera on the map. Boxes farther away are painted first.
  const a = ((-90 - camera.yaw) * Math.PI) / 180;
  const [vx, vy] = [Math.cos(a), Math.sin(a)];
  const sorted = [...boxes].sort((p, q) => p.x * vx + p.y * vy - q.x * vx - q.y * vy);
  const [ex, ey] = [vx > 0 ? w : 0, vy > 0 ? w : 0];
  const wall = `color-mix(in srgb, ${cssVar("curve")} 34%, ${PAPER})`;
  const lid = `color-mix(in srgb, ${cssVar("curve")} 11%, ${PAPER})`;
  const line = { stroke: cssVar("curve"), strokeWidth: grid === 1 ? 1.1 : grid === 2 ? 0.8 : 0.5, strokeLinejoin: "round" as const };
  return (
    <g data-testid="di-boxes" data-count={boxes.length}>
      {sorted.map(({ x, y, h }) => {
        const p = (dx: number, dy: number, z: number) => at(x + dx, y + dy, z);
        const [fx, fy] = [ex, ey];
        const [bx, by] = [w - ex, w - ey];
        return (
          <g key={`${x},${y}`}>
            <path d={path([p(bx, fy, 0), p(fx, fy, 0), p(fx, by, 0), p(fx, by, h), p(fx, fy, h), p(bx, fy, h)], true) + path([p(fx, fy, 0), p(fx, fy, h)])} style={{ fill: wall, ...line }} />
            <path d={path([p(0, 0, h), p(w, 0, h), p(w, w, h), p(0, w, h)], true)} style={{ fill: lid, ...line }} />
          </g>
        );
      })}
    </g>
  );
}

// ---------- the graph of the slice areas ----------

interface Area {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
/** Level slices: how large the slice is at every height. The outline is the can's own graph. */
function LevelGraph({ shape, z, box, y0, y1, label, title = true }: { shape: ShapeId; z: number; box: Area; y0: number; y1: number; label?: string; title?: boolean }) {
  const top = TOP[shape];
  const X = (area: number) => box.left + ((box.right - box.left) * area) / baseArea(shape);
  const Y = (h: number) => y0 + ((y1 - y0) * h) / top;
  const side = (a: number, b: number) => Array.from({ length: 49 }, (_, i) => { const h = a + ((b - a) * i) / 48; return [X(levelArea(shape, h)), Y(h)] as const; });
  const area = (a: number, b: number) => path([[X(0), Y(a)], ...side(a, b), [X(0), Y(b)]], true);
  return (
    <g pointerEvents="none" data-testid="di-graph">
      <rect x={box.left} y={y1} width={box.right - box.left} height={y0 - y1} style={{ fill: "none", stroke: AXIS, strokeWidth: 1, opacity: 0.6 }} />
      <path d={area(0, top)} style={{ fill: cssVar("area"), opacity: 0.13 }} />
      {z > 0 && <path d={area(0, z)} style={{ fill: cssVar("area"), opacity: 0.28 }} />}
      <path d={path(side(0, top))} style={stroke("area", 2.25)} data-testid="di-curve" />
      <path d={path([[X(0), Y(z)], [X(levelArea(shape, z)), Y(z)]])} style={stroke("area", 4)} />
      {title && (
        <>
          <Txt x={(box.left + box.right) / 2} y={y0 + 12} size={11} color="area">
            area of the slice
          </Txt>
          <Txt x={box.left - 5} y={Y(0)} anchor="end" size={11}>
            0 m
          </Txt>
          <Txt x={box.left - 5} y={Y(top)} anchor="end" size={11}>
            {`${top} m`}
          </Txt>
        </>
      )}
      {label && (
        <Txt x={(box.left + box.right) / 2} y={y0 + 13} size={12} bold color="area">
          {label}
        </Txt>
      )}
    </g>
  );
}
/** Upright slices: how large the slice is at every place, filled as far as slices are added. */
function UprightGraph({ state: s, box }: { state: DoubleState; box: Area }) {
  const [lo, hi] = extent(s.shape, s.axis);
  const step = s.shape === "land" ? 3 : 20;
  // Both directions on the same scale.
  const peak = Math.max(...(["x", "y"] as const).map((a) => sliceArea(s.shape, a, s.shape === "land" ? LAND[a] : 0)));
  const X = (v: number) => box.left + ((box.right - box.left) * (v - lo)) / (hi - lo);
  const Y = (a: number) => box.bottom - ((box.bottom - box.top) * a) / (peak * 1.04);
  const curve = (b: number) => Array.from({ length: 65 }, (_, i) => { const v = lo + ((b - lo) * i) / 64; return [X(v), Y(sliceArea(s.shape, s.axis, v))] as const; });
  const c = Math.min(hi, Math.max(lo, s.cut));
  return (
    <g pointerEvents="none" data-testid="di-graph">
      {multiples(step, 0, peak).map((v) => (
        <g key={v}>
          <line x1={box.left} x2={box.right} y1={Y(v)} y2={Y(v)} style={{ stroke: AXIS, strokeWidth: 0.75, opacity: v === 0 ? 0.7 : 0.25 }} />
          <Txt x={box.left - 5} y={Y(v)} anchor="end" size={11}>
            {v}
          </Txt>
        </g>
      ))}
      <path d={path([[X(lo), Y(0)], ...curve(c), [X(c), Y(0)]], true)} style={{ fill: cssVar("area"), opacity: 0.28 }} />
      <path d={path(curve(hi))} style={stroke("area", 2.25)} data-testid="di-curve" />
      <path d={path([[X(c), Y(0)], [X(c), Y(sliceArea(s.shape, s.axis, c))]])} style={stroke("area", 4)} />
      <Txt x={(box.left + box.right) / 2} y={box.top - 14} size={11} color="area">
        tiles in the slice
      </Txt>
      <Txt x={box.left} y={box.bottom + 12} anchor="start" size={11}>
        {s.axis === "x" ? "W" : "S"}
      </Txt>
      <Txt x={box.right} y={box.bottom + 12} anchor="end" size={11}>
        {s.axis === "x" ? "E" : "N"}
      </Txt>
      <Txt x={(box.left + box.right) / 2} y={box.bottom + 27} size={12} bold color="area" testId="di-so-far">
        {amount(volumeUpTo(s.shape, s.axis, s.cut), "block")}
      </Txt>
    </g>
  );
}

// ---------- the pictures ----------

const REACH: Record<"can" | "land", readonly [Point, Point, Point, Point]> = {
  can: [[RX * 1.13, 0], [0, RY * 1.18], [-RX * 1.13, 0], [0, -RY * 1.18]],
  land: [[2.2, 1.5], [1, 3.25], [-0.2, 1.5], [1, -0.25]],
};
const cornersOf = (shape: ShapeId): Vec3[] => baseOf(shape).flatMap(([x, y]) => [[x, y, 0], [x, y, TOP[shape]]] as const);

/** One solid with its cut, painted from the back to the front. */
function Solid({ state: s, at, camera, layers }: { state: DoubleState; at: Place; camera: Camera; layers?: number }) {
  const { shape, mode, axis, cut, z, sink, flat } = s;
  const upright = mode === "upright";
  const level = mode === "level";
  const surface = useMemo(() => solidOf(shape, upright ? { axis, cut } : level ? { top: z, layers } : { sink }), [shape, upright, level, axis, cut, z, sink, layers]);
  const base = baseOf(shape);
  const flatAt = (pts: readonly Point[], h: number, close = false) => path(pts.map(([x, y]) => at(x, y, h)), close);
  // The level slice: an oval, or where xy is z or more.
  const slice: readonly Point[] = shape === "land" ? (z >= 6 ? [] : z <= 0 ? RECT : [...Array.from({ length: 33 }, (_, i): Point => { const x = z / 3 + ((2 - z / 3) * i) / 32; return [x, z / x]; }), [2, 3]]) : oval(shareAt(shape, z));
  let sheet: { h: number; node: ReactNode } | undefined;
  if (level && slice.length) sheet = { h: z, node: <path d={flatAt(slice, z, true)} style={FACE} data-testid="di-slice" /> };
  if (mode === "flat") sheet = { h: flat, node: <path d={flatAt(base, flat, true)} style={{ ...FACE, fill: cssVar("area"), fillOpacity: 0.3 }} data-testid="di-flat" /> };
  const face = upright && facing(axis === "x" ? "e" : "n", camera) ? faceOf(shape, axis, cut) : [];
  return (
    <>
      <path d={flatAt(base, 0, true)} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "3 4", opacity: 0.7 }} />
      {surface && <Surface3D surface={surface} at={at} camera={camera} base={shape === "land" ? 0 : undefined} sheet={sheet} testId="di-solid" />}
      {face.length > 0 && <path d={path(face.map(([x, y, h]) => at(x, y, h)), true)} style={FACE} data-testid="di-face" />}
      {/* What a level cut takes away: its contour lines stay as thin lines. */}
      {level && shape !== "land" && multiples(2, 0, 10).filter((v) => v > z + 1e-9).map((v) => <path key={v} d={flatAt(oval(shareAt(shape, v)), v)} style={{ fill: "none", stroke: AXIS, strokeWidth: 0.9, opacity: 0.4 }} />)}
      {mode === "flat" && (shape === "land" ? [1, 2, 3].filter((i) => (i === 1 ? facing("e", camera) || facing("s", camera) : i === 2 ? facing("e", camera) || facing("n", camera) : facing("n", camera) || facing("w", camera))).map((i) => <path key={i} d={path([at(RECT[i][0], RECT[i][1], 0), at(RECT[i][0], RECT[i][1], flat)])} style={stroke("area", 1.75)} />) : <Can at={at} height={flat} color />)}
      {shape !== "land" && !upright && mode !== "flat" && <Can at={at} testId="di-can" />}
    </>
  );
}

function One({ state: s, update, isEnabled, f }: Props & { f: PixelFrame }) {
  const camera = { yaw: s.yaw, pitch: s.pitch };
  const { shape, mode } = s;
  const graph = mode === "upright" || mode === "level";
  // The graph takes the right part of the frame.
  const split = graph ? f.left + f.width * (f.width < 480 ? 0.6 : 0.62) : f.right;
  const area = { left: f.left + 20, right: split - 14, top: f.top + 36, bottom: f.bottom - 26 };
  const { at } = fit(boxOf(cornersOf(shape), SCALE, camera), area, SCALE, camera);
  const [y0, y1] = [at(0, 0, 0)[1], at(0, 0, TOP[shape])[1]];
  const box: Area = { left: split + (mode === "level" ? 30 : 22), right: f.right - 16, top: f.top + 60, bottom: f.bottom - 50 };
  const place: Place = at;
  return (
    <>
      <g pointerEvents="none">
        <Compass at={place} camera={camera} z={0} clampX={[f.left + 10, split - 4]} reach={shape === "land" ? REACH.land : REACH.can} />
        {mode === "boxes" ? (
          <>
            <path d={path(baseOf(shape).map(([x, y]) => at(x, y, 0)), true)} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "3 4", opacity: 0.7 }} />
            <Boxes shape={shape} grid={s.grid} at={at} camera={camera} />
            {shape !== "land" && <Can at={at} testId="di-can" />}
          </>
        ) : (
          <Solid state={s} at={at} camera={camera} />
        )}
        <Txt x={(f.left + split) / 2} y={f.bottom - 11} size={11}>
          {mode === "boxes" ? `boxes ${GRID_TEXT[s.grid]}${s.grid === 1 ? " square" : " of a square"} wide` : shape === "land" ? "base 2 × 3 squares" : "base ≈ 26.66 squares"}
        </Txt>
      </g>
      {mode === "level" && <LevelGraph shape={shape} z={s.z} box={box} y0={y0} y1={y1} />}
      {mode === "upright" && <UprightGraph state={s} box={box} />}
      {isEnabled("spin") && <TurnArea frame={{ left: f.left, top: f.top, width: split - f.left, height: f.height }} camera={camera} onTurn={(c) => update(c)} label="Turn the picture with the arrow keys" />}
    </>
  );
}

/** Cone, hill and dome in the same can, cut at the same height, with the graphs of their slices below. */
function Three({ state: s, f }: { state: DoubleState; f: PixelFrame }) {
  const camera = { yaw: s.yaw, pitch: s.pitch };
  const w = f.width / 3;
  const middle = f.top + 34 + (f.height - 34) * 0.5;
  return (
    <g pointerEvents="none">
      {OVALS.map((shape, i) => {
        const left = f.left + i * w;
        const { at } = fit(boxOf(cornersOf(shape), SCALE, camera), { left: left + 10, right: left + w - 10, top: f.top + 48, bottom: middle }, SCALE, camera);
        const wide = Math.min(w - 32, 170);
        const box: Area = { left: left + (w - wide) / 2, right: left + (w + wide) / 2, top: 0, bottom: 0 };
        return (
          <g key={shape} data-testid={`di-three-${shape}`}>
            <Txt x={left + w / 2} y={f.top + 36} size={12} bold>
              {`${shape === "hill" ? "Hill" : SHAPE_NAME[shape]}: ${FRACTION[shape]}`}
            </Txt>
            <Solid state={{ ...s, shape, mode: "level" }} at={at} camera={camera} layers={20} />
            <LevelGraph shape={shape} z={s.z} box={box} y0={f.bottom - 24} y1={middle + 10} title={false} label={`${num(100 * shareAt(shape, s.z))}%`} />
          </g>
        );
      })}
    </g>
  );
}

function Picture(props: Props) {
  const f = usePixelFrame();
  return (
    <>
      {props.state.mode === "three" ? <Three state={props.state} f={f} /> : <One {...props} f={f} />}
      <Caption x={(f.left + f.right) / 2} y={f.top + 16} testId="di-caption">
        {captionOf(props.state)}
      </Caption>
    </>
  );
}

function labelFor(s: DoubleState): string {
  const { shape, mode } = s;
  const name = `${SHAPE_NAME[shape]} on a base of ${num(baseArea(shape))} squares, ${TOP[shape]} meters high`;
  if (mode === "boxes") return `${name}, filled with boxes ${GRID_TEXT[s.grid]}${s.grid === 1 ? " square" : " of a square"} wide. ${captionOf(s)}`;
  if (mode === "upright") return `${name}, made of upright slices from the ${s.axis === "x" ? "west" : "south"}. ${captionOf(s)}. So far ${amount(volumeUpTo(shape, s.axis, s.cut), "block")}`;
  if (mode === "level") return `${name}, cut level. ${captionOf(s)}, ${num((100 * levelArea(shape, s.z)) / baseArea(shape))}% of the base`;
  if (mode === "flat") return `${name}, with a flat block on the same base, ${num(s.flat)} meters high. ${captionOf(s)}. ${THE[shape].replace("the", "The")}: ${amount(volumeOf(shape), "block")}`;
  if (mode === "three") return `Cone, hill and dome in cans of the same size, cut level at ${num(s.z)} meters. The slices are ${OVALS.map((o) => `${num(100 * shareAt(o, s.z))}%`).join(", ")} of the base`;
  return `${name}, inside a can with the same base and height. ${captionOf(s)}`;
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.8} minHeight={280} maxHeight={540} label={labelFor(props.state)} testId="di-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
