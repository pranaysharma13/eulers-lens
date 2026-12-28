// Any surface z = f(x, y) over a rectangle, as a picture seen from above: level layers, painted from the bottom up.
//
// Layer h is the area where the surface is at height h or more, drawn flat at height h. A line of sight only ever goes up on its
// way to a camera above the ground, so a higher layer always hides a lower one and nothing has to be sorted. The layers' edges are
// the contour lines, and seen straight from above the same drawing is the contour map. Pure functions only.

import { project, type Camera, type Vec3 } from "@/lib/project3d";

export type Point = readonly [number, number];
export type Height = (x: number, y: number) => number;
export interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
/** A point of a layer's outline. `rim`: it lies on the edge of the rectangle, not on a contour line. */
export type Outline = readonly (readonly [x: number, y: number, rim: boolean])[];

/** Heights on a grid, with one extra ring of "far below" around it, so that every outline closes along the rectangle's edge. */
export interface Grid {
  size: number;
  xs: number[];
  ys: number[];
  zs: number[];
}
const BELOW = -1e9;

export function sample(f: Height, r: Rect, n: number): Grid {
  const size = n + 3;
  const along = (a: number, b: number) => Array.from({ length: size }, (_, i) => a + ((b - a) * Math.min(n, Math.max(0, i - 1))) / n);
  const [xs, ys] = [along(r.x0, r.x1), along(r.y0, r.y1)];
  const zs: number[] = [];
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) zs.push(i === 0 || j === 0 || i === size - 1 || j === size - 1 ? BELOW : f(xs[i], ys[j]));
  return { size, xs, ys, zs };
}

/** The outlines of the area where the surface is at height h or more (marching squares). Holes run the other way round. */
export function outlines({ size, xs, ys, zs }: Grid, h: number): Outline[] {
  const next = new Map<number, number>();
  const points = new Map<number, readonly [number, number, boolean]>();
  // Where the height passes h between two neighbors of the grid. One key per grid edge, so neighboring cells share the point.
  const cross = (i: number, j: number, i2: number, j2: number): number => {
    const key = (j === j2 ? 0 : 1) + 2 * (Math.min(j, j2) * size + Math.min(i, i2));
    if (!points.has(key)) {
      const [a, b] = [zs[j * size + i], zs[j2 * size + i2]];
      const t = (h - a) / (b - a);
      points.set(key, [xs[i] + t * (xs[i2] - xs[i]), ys[j] + t * (ys[j2] - ys[j]), a === BELOW || b === BELOW]);
    }
    return key;
  };
  for (let j = 0; j < size - 1; j++) {
    for (let i = 0; i < size - 1; i++) {
      const k = j * size + i;
      const [a, b, c, d] = [zs[k], zs[k + 1], zs[k + size + 1], zs[k + size]];
      const count = +(a >= h) + +(b >= h) + +(c >= h) + +(d >= h);
      if (count === 0 || count === 4) continue;
      const corner = [[i, j, a], [i + 1, j, b], [i + 1, j + 1, c], [i, j + 1, d]] as const;
      // Around the cell counterclockwise: where the outline leaves it and where it comes in.
      const enter: [number, number][] = [];
      const leave: [number, number][] = [];
      corner.forEach(([x, y, z], s) => {
        const [x2, y2, z2] = corner[(s + 1) % 4];
        if (z >= h !== z2 >= h) (z >= h ? leave : enter).push([s, cross(x, y, x2, y2)]);
      });
      if (leave.length === 1) next.set(leave[0][1], enter[0][1]);
      else {
        // Two opposite corners are high: the middle decides whether they are joined.
        const joined = (a + b + c + d) / 4 >= h;
        for (const [s, key] of leave) next.set(key, enter.find(([e]) => e === (s + (joined ? 1 : 3)) % 4)![1]);
      }
    }
  }
  const out: Outline[] = [];
  for (const start of next.keys()) {
    const loop: (readonly [number, number, boolean])[] = [];
    let k: number | undefined = start;
    while (k !== undefined && next.has(k)) {
      loop.push(points.get(k)!);
      const to: number = next.get(k)!;
      next.delete(k);
      k = to;
    }
    if (loop.length > 2) out.push(loop);
  }
  return out;
}

export interface Layer {
  h: number;
  /** 0 at the bottom, 1 at the top. */
  k: number;
  outlines: Outline[];
  /** On each side of the rectangle, the strip of land between this layer and the next one: [x, y, z] outlines. */
  strips: Record<Side, Vec3[][]>;
}
export interface Surface {
  f: Height;
  rect: Rect;
  lo: number;
  hi: number;
  layers: Layer[];
  /** Contour lines, in rising order, without the rectangle's edge. */
  lines: { h: number; runs: Point[][] }[];
}

/** South, east, north, west: the four sides of the rectangle. */
export const SIDES = ["s", "e", "n", "w"] as const;
export type Side = (typeof SIDES)[number];
const sideAt = (r: Rect, side: Side, t: number): Point =>
  side === "s" ? [r.x0 + (r.x1 - r.x0) * t, r.y0] : side === "n" ? [r.x0 + (r.x1 - r.x0) * t, r.y1] : side === "e" ? [r.x1, r.y0 + (r.y1 - r.y0) * t] : [r.x0, r.y0 + (r.y1 - r.y0) * t];
/** The surface's edge along one side, as [x, y, z] points. */
export const sideEdge = (s: Pick<Surface, "f" | "rect">, side: Side, n = 32): Vec3[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const [x, y] = sideAt(s.rect, side, i / n);
    return [x, y, s.f(x, y)] as const;
  });
/** Does this side face the camera? Seen straight from above, none does. */
export function facing(side: Side, c: Camera): boolean {
  if (c.pitch >= 90) return false;
  return project(side === "s" ? [0, 0, 1] : side === "n" ? [0, 0, -1] : side === "e" ? [1, 0, 0] : [-1, 0, 0], c)[2] > 1e-9;
}

/** The part of a side's edge between heights h and top, as closed [x, y, z] outlines. */
function strip(edge: readonly Vec3[], h: number, top: number): Vec3[][] {
  const out: Vec3[][] = [];
  let run: Vec3[] = [];
  const close = () => {
    if (run.length > 1) out.push([...run.map(([x, y, z]) => [x, y, Math.min(z, top)] as const), [run[run.length - 1][0], run[run.length - 1][1], h], [run[0][0], run[0][1], h]]);
    run = [];
  };
  const cut = (p: Vec3, q: Vec3, z: number): Vec3 => {
    const t = (z - p[2]) / (q[2] - p[2]);
    return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), z];
  };
  edge.forEach((q, i) => {
    const p = edge[i - 1];
    if (p) {
      const on = [h, top].filter((z) => p[2] < z !== q[2] < z).map((z) => cut(p, q, z));
      if (p[2] > q[2]) on.reverse();
      for (const m of on) {
        const rising = q[2] > p[2];
        if (m[2] === h && !rising) {
          run.push(m);
          close();
        } else run.push(m);
      }
    }
    if (q[2] >= h) run.push(q);
  });
  close();
  return out;
}

export interface SurfaceOptions {
  /** Cells along each side of the rectangle. */
  n?: number;
  /** Layers from the lowest to the highest place. */
  count?: number;
  /** Heights of the contour lines. */
  lines?: readonly number[];
  /** The ground: nothing below this height is drawn. */
  floor?: number;
}
/** Fine at rest. While the shape itself changes, a coarser drawing keeps every frame short. */
export const FINE = { n: 40, count: 48 } as const;
export const COARSE = { n: 24, count: 32 } as const;

export function surfaceOf(f: Height, rect: Rect, { n = FINE.n, count = FINE.count, lines = [], floor = -Infinity }: SurfaceOptions = {}): Surface {
  const grid = sample(f, rect, n);
  let [lo, hi] = [Infinity, -Infinity];
  for (const z of grid.zs) {
    if (z === BELOW) continue;
    lo = Math.min(lo, z);
    hi = Math.max(hi, z);
  }
  lo = Math.max(lo, floor);
  // A hair above the lowest place, so the first layer's outline is found on flat ground too.
  const span = Math.max(hi - lo, 1e-12);
  const edges = Object.fromEntries(SIDES.map((s) => [s, sideEdge({ f, rect }, s, n)])) as Record<Side, Vec3[]>;
  const layers: Layer[] = [];
  for (let i = 0; i < count; i++) {
    const h = lo + (span * i) / count;
    const top = lo + (span * (i + 1)) / count;
    layers.push({
      h,
      k: i / count,
      outlines: outlines(grid, h),
      strips: Object.fromEntries(SIDES.map((s) => [s, strip(edges[s], h, top)])) as Record<Side, Vec3[][]>,
    });
  }
  return { f, rect, lo, hi, layers, lines: lines.filter((h) => h >= lo && h <= hi).map((h) => ({ h, runs: contour(grid, h) })) };
}

/** The contour line at height h: the outline without the parts that run along the rectangle's edge. */
export function contour(grid: Grid, h: number): Point[][] {
  const out: Point[][] = [];
  for (const loop of outlines(grid, h)) {
    // Start at a piece of the rim, so a line isn't split where the outline happens to begin.
    const first = loop.findIndex((p) => p[2]);
    const closed = first < 0;
    let run: Point[] = [];
    for (let k = 0; k < loop.length; k++) {
      const p = loop[(Math.max(0, first) + k) % loop.length];
      if (!p[2]) run.push([p[0], p[1]]);
      else {
        if (run.length > 1) out.push(run);
        run = [];
      }
    }
    if (closed) run.push(run[0]);
    if (run.length > 1) out.push(run);
  }
  return out;
}

/** A round number close to `size`: 1, 2 or 5 times a power of ten. */
export function niceStep(size: number): number {
  const p = 10 ** Math.floor(Math.log10(size));
  const m = size / p;
  const v = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  return Number(v.toPrecision(1));
}
/** Every whole multiple of `step` from lo to hi, without float noise. */
export const multiples = (step: number, lo: number, hi: number): number[] => {
  const [a, b] = [Math.ceil(lo / step - 1e-9), Math.floor(hi / step + 1e-9)];
  return Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => Number(((a + i) * step).toPrecision(12)));
};

/** Is the ground at p turned toward the camera? `g` is the gradient there, `scale` the factor that heights are drawn with. */
export const towardCamera = (g: Point, scale: number, c: Camera) => project([-g[0] * scale, 1, g[1] * scale], c)[2] > -1e-9;
