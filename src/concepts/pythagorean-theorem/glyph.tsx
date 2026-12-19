import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/**
 * The 3-4-5 triangle with the right angle at the origin, legs a = 3 (along x) and b = 4 (along y),
 * and the squares a² = 9, b² = 16 and c² = 25 drawn outward on its sides.
 */
const F = frame(-4.3, 7.3, -3.3, 7.3);
const sq = (pts: readonly (readonly [number, number])[]) => F.poly(pts, true);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={sq([[0, 0], [3, 0], [3, -3], [0, -3]])} fill={cssVar("input")} fillOpacity={0.22} stroke={cssVar("input")} strokeWidth={2} />
      <path d={sq([[0, 0], [0, 4], [-4, 4], [-4, 0]])} fill={cssVar("output")} fillOpacity={0.22} stroke={cssVar("output")} strokeWidth={2} />
      <path d={sq([[3, 0], [0, 4], [4, 7], [7, 3]])} fill={cssVar("area")} fillOpacity={0.22} stroke={cssVar("area")} strokeWidth={2} />
      <path d={sq([[0, 0], [3, 0], [0, 4]])} fill={cssVar("curve")} fillOpacity={0.25} stroke={cssVar("curve")} strokeWidth={2.5} />
    </GlyphSvg>
  );
}
