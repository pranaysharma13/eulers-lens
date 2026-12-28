import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The field with five corners, cut along the grid, and the walk around it with its direction. */
const F = frame(-1.6, 6.6, -0.3, 5.3, { pad: 5 });
const corners = [[0, 0], [4, 0], [5, 3], [2, 5], [0, 3]] as const;
const outline = `${F.poly(corners)}Z`;
/** The grid lines inside: from the south or west edge to the north or east edge. */
const inner = [
  [[1, 0], [1, 4]], [[2, 0], [2, 5]], [[3, 0], [3, 13 / 3]], [[4, 0], [4, 11 / 3]],
  [[0, 1], [13 / 3, 1]], [[0, 2], [14 / 3, 2]], [[0, 3], [5, 3]], [[1, 4], [3.5, 4]],
] as const;
const mark = ([a, b]: readonly [readonly [number, number], readonly [number, number]]) => {
  const [x1, y1, x2, y2] = [F.X(a[0]), F.Y(a[1]), F.X(b[0]), F.Y(b[1])];
  const len = Math.hypot(x2 - x1, y2 - y1);
  const [u, v, mx, my] = [(x2 - x1) / len, (y2 - y1) / len, (x1 + x2) / 2, (y1 + y2) / 2];
  const p = (d: number, e: number) => `${(mx + d * u - e * v).toFixed(1)} ${(my + d * v + e * u).toFixed(1)}`;
  return `M${p(-5, 6)}L${p(5, 0)}L${p(-5, -6)}`;
};

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={outline} fill={cssVar("area")} fillOpacity={0.18} />
      <path d={inner.map((l) => F.poly(l)).join("")} fill="none" stroke={cssVar("area")} strokeWidth={1.5} strokeOpacity={0.55} />
      <path d={outline} fill="none" stroke={cssVar("input")} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={corners.map((a, i) => mark([a, corners[(i + 1) % 5]])).join("")} fill="none" stroke={cssVar("input")} strokeWidth={3} strokeLinecap="round" />
    </GlyphSvg>
  );
}
