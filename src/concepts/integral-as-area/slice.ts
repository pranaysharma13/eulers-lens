// A slice cut off the parabola y = x² by a straight line. Pure, so Node can check it.

export const SLICE_RANGE = [-2, 2] as const;
/** The ends stay this far apart, so there is always a slice. */
export const SLICE_MIN = 0.5;
const GRID = 0.1;

/** The nearest allowed place for one end, given the other end. */
export function snapEnd(v: number, which: "p" | "q", other: number): number {
  const lo = which === "p" ? SLICE_RANGE[0] : other + SLICE_MIN;
  const hi = which === "p" ? other - SLICE_MIN : SLICE_RANGE[1];
  const r = Math.min(hi, Math.max(lo, Math.round(v / GRID) * GRID));
  return Math.round(r * 10) / 10 + 0;
}

/**
 * The line through (p, p²) and (q, q²) lies above the parabola by (x − p)(q − x), so the slice's area is (q − p)³/6.
 * The triangle's third corner is halfway between p and q, where the curve is farthest from the line (and runs parallel to it).
 */
export function slice(p: number, q: number) {
  const w = q - p;
  return { mid: (p + q) / 2, slice: w ** 3 / 6, triangle: w ** 3 / 8 };
}
