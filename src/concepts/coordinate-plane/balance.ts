// The balance point of a cardboard triangle, and the average of four corners. No React, so Node can check it.

import { tidy } from "@/lib/math/terms";

export type Pt = readonly [number, number];
export type Triangle = readonly [Pt, Pt, Pt];

/** Off the axes, so that the corners don't cover the axis numbers. */
export const START: Triangle = [[1, 1], [7, 1], [1, 7]];
export const SIZE = 7;

export const average = (pts: readonly Pt[]): Pt => [tidy(pts.reduce((a, p) => a + p[0], 0) / pts.length), tidy(pts.reduce((a, p) => a + p[1], 0) / pts.length)];
/** The fourth corner: the middle of the side between the second and the third one. */
export const fourth = ([, b, c]: Triangle): Pt => average([b, c]);
export const areaOf = ([a, b, c]: Triangle) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;

/** Moves a corner to the nearest whole place, unless the triangle would become too thin to see. */
export function moveCorner(t: Triangle, i: number, [x, y]: Pt): Triangle {
  const snap = (v: number) => Math.min(SIZE, Math.max(0, Math.round(v))) + 0;
  const next = t.map((p, j) => (j === i ? ([snap(x), snap(y)] as const) : p)) as unknown as Triangle;
  return areaOf(next) < 3 ? t : next;
}
