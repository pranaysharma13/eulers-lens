import { GLYPH_H, GLYPH_W, GlyphSvg } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The 36 outcomes of two dice, stacked by total: 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 squares, with 7 picked out. */
const COUNTS = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1] as const;
const S = 16;

export function Glyph({ className }: { className?: string }) {
  const x0 = (GLYPH_W - COUNTS.length * S) / 2;
  const y0 = (GLYPH_H + 6 * S) / 2;
  return (
    <GlyphSvg className={className}>
      {COUNTS.flatMap((n, k) =>
        Array.from({ length: n }, (_, j) => (
          <rect
            key={`${k}-${j}`}
            x={x0 + k * S + 1}
            y={y0 - (j + 1) * S + 1}
            width={S - 2}
            height={S - 2}
            rx={2.5}
            fill={cssVar(k === 5 ? "area" : "curve")}
            fillOpacity={k === 5 ? 0.45 : 0.15}
            stroke={cssVar(k === 5 ? "area" : "curve")}
            strokeWidth={k === 5 ? 2 : 1}
          />
        )),
      )}
    </GlyphSvg>
  );
}
