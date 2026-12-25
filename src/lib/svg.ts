// Path strings for pictures with hundreds of small marks: one <path> instead of one element per mark.

const r2 = (v: number) => Math.round(v * 100) / 100;

export type Pt = readonly [number, number];

/** A circle of radius r around every point. */
export function dotsPath(points: readonly Pt[], r: number): string {
  const [R, D] = [r2(r), r2(2 * r)];
  return points.map(([x, y]) => `M${r2(x - r)} ${r2(y)}a${R} ${R} 0 1 0 ${D} 0a${R} ${R} 0 1 0 ${-D} 0`).join("");
}

/** A square with half side r around every point. */
export function squaresPath(points: readonly Pt[], r: number): string {
  const D = r2(2 * r);
  return points.map(([x, y]) => `M${r2(x - r)} ${r2(y - r)}h${D}v${D}h${-D}z`).join("");
}
