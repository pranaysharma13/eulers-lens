import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The café's rectangle: wider by a third (price $3 to $4), lower by a fifth (200 cups to 160). Sides drawn as 6 by 5. */
const F = frame(-1, 9, 0, 5.2, { pad: 8 });
const box = (x: number, y: number, w: number, h: number) => ({ x: F.X(x), y: F.Y(y + h), width: F.X(x + w) - F.X(x), height: F.Y(y) - F.Y(y + h) });

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <rect {...box(0, 0, 6, 5)} fill={cssVar("curve")} fillOpacity={0.12} />
      <rect {...box(0, 4, 6, 1)} fill={cssVar("output")} fillOpacity={0.4} />
      <rect {...box(6, 0, 2, 4)} fill={cssVar("input")} fillOpacity={0.75} />
      <rect {...box(6, 4, 2, 1)} fill={cssVar("highlight")} stroke="var(--el-fg)" strokeWidth={1.2} strokeDasharray="4 3" />
      <rect {...box(0, 0, 6, 5)} fill="none" stroke={cssVar("curve")} strokeWidth={2.4} />
    </GlyphSvg>
  );
}
