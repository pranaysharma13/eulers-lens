import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** Bus B, distances in units of 5 minutes: −2, −1, 0, 1, 2, a square on each, and the square with the average area (side √2). */
const F = frame(-2.4, 2.4, -0.3, 2.1);
const DOTS = [-2, -1, 0, 1, 2] as const;
const sq = (d: number) => F.poly([[0, 0], [d, 0], [d, Math.abs(d)], [0, Math.abs(d)]], true);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      {DOTS.filter((d) => d !== 0).map((d) => (
        <path key={d} d={sq(d)} fill={cssVar("area")} fillOpacity={0.16} stroke={cssVar("area")} strokeWidth={1.5} />
      ))}
      <path d={sq(Math.SQRT2)} fill="none" stroke={cssVar("vector")} strokeWidth={3} />
      <line x1={F.X(-2.4)} x2={F.X(2.4)} y1={F.Y(0)} y2={F.Y(0)} stroke="var(--el-muted)" strokeWidth={2} />
      {DOTS.map((d) => (
        <circle key={d} cx={F.X(d)} cy={F.Y(0)} r={5.5} fill={cssVar("point")} />
      ))}
    </GlyphSvg>
  );
}
