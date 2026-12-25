// Euler's method for a differential equation y′ = f(t, y). Pure, no imports, so Node can run it directly.

export type SlopeRule = (t: number, y: number) => number;

/**
 * The corners of Euler's walk from (t0, y0): n straight steps of width h, each with the slope found at its start.
 * Returns n + 1 points, the start included. The times are t0 + k·h, so rounding errors don't pile up in them.
 */
export function eulerWalk(f: SlopeRule, t0: number, y0: number, h: number, n: number): [number, number][] {
  const points: [number, number][] = [[t0, y0]];
  let y = y0;
  for (let k = 0; k < n; k++) {
    y += h * f(t0 + k * h, y);
    points.push([t0 + (k + 1) * h, y]);
  }
  return points;
}
