import { GLYPH_H, GLYPH_W, GlyphSvg } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";
import { dotsPath, squaresPath, type Pt } from "@/lib/svg";

/** The 108 flagged people: 9 sick (squares, one column) and 99 healthy. */
const COLS = 12;
const ROWS = 9;
const S = 12;

export function Glyph({ className }: { className?: string }) {
  const x0 = (GLYPH_W - COLS * S) / 2;
  const y0 = (GLYPH_H - ROWS * S) / 2;
  const at = (i: number): Pt => [x0 + (Math.floor(i / ROWS) + 0.5) * S, y0 + ((i % ROWS) + 0.5) * S];
  const all = Array.from({ length: COLS * ROWS }, (_, i) => at(i));
  return (
    <GlyphSvg className={className}>
      <path d={squaresPath(all.slice(0, ROWS), 4.6)} fill={cssVar("output")} />
      <path d={dotsPath(all.slice(ROWS), 4)} fill={cssVar("area")} fillOpacity={0.55} />
    </GlyphSvg>
  );
}
