import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** Dots at 1, 2, 2, 3, 3, 3 and 14: the mean, 28/7 = 4, is the balance point; the median is 3 (dashed). */
const F = frame(0, 15, -2, 5, { square: false });
const DOTS = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2], [14, 0]] as const;

export function Glyph({ className }: { className?: string }) {
  const y = F.Y(0);
  const m = F.X(4);
  return (
    <GlyphSvg className={className}>
      <line x1={F.X(3)} x2={F.X(3)} y1={F.Y(4.8)} y2={y} stroke={cssVar("input")} strokeWidth={2} strokeDasharray="5 4" />
      <line x1={F.X(0)} x2={F.X(15)} y1={y} y2={y} stroke="var(--el-muted)" strokeWidth={2} />
      <polygon points={`${m},${y + 1} ${m - 9},${y + 17} ${m + 9},${y + 17}`} fill={cssVar("output")} />
      {DOTS.map(([x, k]) => (
        <circle key={`${x}-${k}`} cx={F.X(x)} cy={y - 8 - k * 15} r={6.5} fill={cssVar("point")} />
      ))}
    </GlyphSvg>
  );
}
