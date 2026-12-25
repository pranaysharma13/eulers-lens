import { Arrow, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** u = (3, 1) and v = (1, 2) at exactly 45°, with the shadow of u on v's line, which ends at v's tip. */
const F = frame(-0.4, 3.6, -0.4, 2.6);

export function Glyph({ className }: { className?: string }) {
  const [ox, oy] = [F.X(0), F.Y(0)];
  return (
    <GlyphSvg className={className}>
      <path d={F.poly([[-0.2, -0.4], [1.3, 2.6]])} stroke={cssVar("basisJ")} strokeWidth={1.5} strokeDasharray="4 4" opacity={0.5} fill="none" />
      <path d={F.poly([[3, 1], [1, 2]])} stroke={cssVar("vector")} strokeWidth={2} strokeDasharray="4 3" fill="none" />
      <Arrow x1={ox} y1={oy} x2={F.X(1)} y2={F.Y(2)} color="vector" width={7} opacity={0.5} />
      <Arrow x1={ox} y1={oy} x2={F.X(1)} y2={F.Y(2)} color="basisJ" width={3.5} />
      <Arrow x1={ox} y1={oy} x2={F.X(3)} y2={F.Y(1)} color="basisI" width={3.5} />
    </GlyphSvg>
  );
}
