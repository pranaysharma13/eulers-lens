import { Arrow, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/**
 * The unit square after a shear then a quarter turn (columns (0, 1) and (−1, 1), filled) and after the turn then the
 * shear (columns (1, 1) and (−1, 0), dashed): the same two moves in the two orders land in different places.
 */
const F = frame(-1.4, 1.4, -0.25, 2.2);

export function Glyph({ className }: { className?: string }) {
  const [ox, oy] = [F.X(0), F.Y(0)];
  return (
    <GlyphSvg className={className}>
      <path d={F.poly([[0, 0], [0, 1], [-1, 2], [-1, 1]], true)} fill={cssVar("area")} fillOpacity={0.22} stroke={cssVar("area")} strokeWidth={2} />
      <path d={F.poly([[0, 0], [1, 1], [0, 1], [-1, 0]], true)} fill="none" stroke={cssVar("point")} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.7} />
      <Arrow x1={ox} y1={oy} x2={F.X(1)} y2={F.Y(1)} color="basisI" width={2.5} dashed opacity={0.75} />
      <Arrow x1={ox} y1={oy} x2={F.X(0)} y2={F.Y(1)} color="basisI" width={3.5} />
      <Arrow x1={ox} y1={oy} x2={F.X(-1)} y2={F.Y(1)} color="basisJ" width={3.5} />
    </GlyphSvg>
  );
}
