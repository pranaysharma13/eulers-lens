import { GlyphSvg, Axis, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** eˣ with its tangent at (0, 1), which climbs at 45°. Both axes have the same scale. */
const F = frame(-2.7, 2.7, -0.3, 2.94, { pad: 0 });
const ARC = Array.from({ length: 13 }, (_, i) => [0.7 * Math.cos((i / 12) * (Math.PI / 4)), 1 + 0.7 * Math.sin((i / 12) * (Math.PI / 4))] as const);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-2.7)} y1={F.Y(0)} x2={F.X(2.7)} y2={F.Y(0)} />
      <Axis x1={F.X(0)} y1={F.Y(-0.3)} x2={F.X(0)} y2={F.Y(2.94)} />
      <path d={F.plot(Math.exp, -2.7, 1.05)} fill="none" stroke={cssVar("curve")} strokeWidth={3.5} strokeLinecap="round" />
      <path d={F.poly([[0, 1], [1.2, 1]])} fill="none" stroke="var(--el-muted)" strokeWidth={1.4} strokeDasharray="4 3" />
      <path d={F.poly([[-1.2, -0.2], [1.75, 2.75]])} fill="none" stroke={cssVar("slope")} strokeWidth={2.6} strokeLinecap="round" />
      <path d={F.poly(ARC)} fill="none" stroke={cssVar("slope")} strokeWidth={1.8} />
      <circle cx={F.X(0)} cy={F.Y(1)} r={5} fill={cssVar("point")} stroke="var(--el-surface)" strokeWidth={1.5} />
    </GlyphSvg>
  );
}
