import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** A garden of 10 by 5, two strips of 2 and 1.5, and the corner that the strips leave out. */
const F = frame(0, 12.6, 0, 7.1, { pad: 8 });
const box = (x: number, y: number, w: number, h: number) => ({ x: F.X(x), y: F.Y(y + h), width: F.X(x + w) - F.X(x), height: F.Y(y) - F.Y(y + h) });

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <rect {...box(0, 0, 10, 5)} fill={cssVar("curve")} fillOpacity={0.12} stroke={cssVar("curve")} strokeWidth={2} />
      <rect {...box(10.3, 0, 2, 5)} fill={cssVar("basisI")} />
      <rect {...box(0, 5.3, 10, 1.5)} fill={cssVar("basisJ")} />
      <rect {...box(10.3, 5.3, 2, 1.5)} fill={cssVar("highlight")} />
    </GlyphSvg>
  );
}
