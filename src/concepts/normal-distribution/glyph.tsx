import { GlyphSvg, frame } from "@/components/glyph/kit";
import { normalPdf } from "@/lib/math/normal";
import { cssVar } from "@/lib/palette";

/** The standard normal curve, with the area beyond z = 1 shaded. */
const F = frame(-3.4, 3.4, 0, 0.42, { square: false });

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={`${F.plot(normalPdf, 1, 3.4)}L${F.X(3.4)} ${F.Y(0)}L${F.X(1)} ${F.Y(0)}Z`} fill={cssVar("area")} fillOpacity={0.4} />
      <path d={F.plot(normalPdf, -3.4, 3.4)} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      <line x1={F.X(-3.4)} x2={F.X(3.4)} y1={F.Y(0)} y2={F.Y(0)} stroke="var(--el-muted)" strokeWidth={2} />
    </GlyphSvg>
  );
}
