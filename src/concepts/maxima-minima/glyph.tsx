import { GlyphSvg, Axis, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The trail 2x³ − 21x² + 60x from 0 to 7, with its flat tops and its end. */
const F = frame(-0.2, 7.2, -4, 82, { square: false });
const trail = (x: number) => 2 * x ** 3 - 21 * x * x + 60 * x;

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-0.2)} y1={F.Y(0)} x2={F.X(7.2)} y2={F.Y(0)} />
      <path d={F.plot(trail, 0, 7)} fill="none" stroke={cssVar("curve")} strokeWidth={3.5} strokeLinecap="round" />
      <path d={F.poly([[1, 52], [3, 52]])} fill="none" stroke={cssVar("slope")} strokeWidth={2.6} strokeLinecap="round" />
      <path d={F.poly([[4, 25], [6, 25]])} fill="none" stroke={cssVar("slope")} strokeWidth={2.6} strokeLinecap="round" />
      <circle cx={F.X(2)} cy={F.Y(52)} r={4.5} fill={cssVar("point")} stroke="var(--el-surface)" strokeWidth={1.5} />
      <circle cx={F.X(5)} cy={F.Y(25)} r={4.5} fill={cssVar("point")} stroke="var(--el-surface)" strokeWidth={1.5} />
      <circle cx={F.X(7)} cy={F.Y(77)} r={5} fill={cssVar("output")} stroke="var(--el-surface)" strokeWidth={1.5} />
    </GlyphSvg>
  );
}
