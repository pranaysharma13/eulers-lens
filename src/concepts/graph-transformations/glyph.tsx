import { Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** A zigzag and its copy, 2 to the right and 1 up. */
const F = frame(-0.3, 6.6, -1.3, 3.3, { square: false });
const ZIG = [[0, 0], [1, 2], [2, 0], [3, -1], [4, 0]] as const;

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-0.3)} y1={F.Y(0)} x2={F.X(6.6)} y2={F.Y(0)} />
      <path d={F.poly(ZIG)} fill="none" stroke={cssVar("curve")} strokeWidth={2.4} strokeDasharray="6 5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={F.poly(ZIG.map(([x, y]) => [x + 2, y + 1] as const))} fill="none" stroke={cssVar("output")} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={F.X(1)} cy={F.Y(2)} r={4.5} fill={cssVar("curve")} stroke="var(--el-surface)" strokeWidth={1.5} />
      <circle cx={F.X(3)} cy={F.Y(3)} r={5} fill={cssVar("output")} stroke="var(--el-surface)" strokeWidth={1.5} />
    </GlyphSvg>
  );
}
