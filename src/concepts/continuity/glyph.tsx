import { Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The story's morning: 10 °C at 6 a.m. to 24 °C at noon, joined without a break, so it crosses 17 °C (at 9 + 2/3.5 h). */
const DAY = [
  [6, 10],
  [7, 11],
  [8, 12.5],
  [9, 15],
  [10, 18.5],
  [11, 21.5],
  [12, 24],
] as const;
const F = frame(5.4, 12.6, 7, 26.5, { square: false });
const CROSS = 9 + 2 / 3.5;

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(5.4)} y1={F.Y(7)} x2={F.X(12.6)} y2={F.Y(7)} />
      <line x1={F.X(5.6)} y1={F.Y(17)} x2={F.X(12.4)} y2={F.Y(17)} stroke={cssVar("highlight")} strokeWidth={2} strokeDasharray="5 4" />
      <path d={F.poly(DAY)} fill="none" stroke={cssVar("curve")} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={F.X(6)} cy={F.Y(10)} r={4.5} fill={cssVar("output")} />
      <circle cx={F.X(12)} cy={F.Y(24)} r={4.5} fill={cssVar("output")} />
      <circle cx={F.X(CROSS)} cy={F.Y(17)} r={5} fill={cssVar("highlight")} stroke="var(--el-bg)" strokeWidth={1.5} />
    </GlyphSvg>
  );
}
