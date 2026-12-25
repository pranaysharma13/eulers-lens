import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The die game: five faces at −1, one at +4, balanced at −1/6. */
const F = frame(-2, 5, -2, 5, { square: false });

export function Glyph({ className }: { className?: string }) {
  const y = F.Y(-0.6);
  const m = F.X(-1 / 6);
  return (
    <GlyphSvg className={className}>
      <line x1={F.X(-2)} x2={F.X(5)} y1={y} y2={y} stroke="var(--el-muted)" strokeWidth={2} />
      <polygon points={`${m},${y + 1} ${m - 9},${y + 17} ${m + 9},${y + 17}`} fill={cssVar("output")} />
      {[0, 1, 2, 3, 4].map((k) => (
        <circle key={k} cx={F.X(-1)} cy={y - 8 - k * 14} r={6.2} fill={cssVar("point")} />
      ))}
      <circle cx={F.X(4)} cy={y - 8} r={6.2} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
