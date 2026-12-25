import { GLYPH_H, GLYPH_W, GlyphSvg } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The first five rows of Pascal's triangle: 1 + 3 above and the 4 they add up to are picked out. */
const ROWS = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]] as const;
const W = 30;
const H = 21;

export function Glyph({ className }: { className?: string }) {
  const y0 = (GLYPH_H - ROWS.length * H) / 2;
  return (
    <GlyphSvg className={className}>
      {ROWS.flatMap((row, n) =>
        row.map((v, k) => {
          const sum = n === 4 && k === 1;
          const above = n === 3 && k < 2;
          const color = cssVar(sum ? "area" : above ? "input" : "curve");
          const x = GLYPH_W / 2 + (k - n / 2) * W;
          return (
            <g key={`${n}-${k}`}>
              <rect x={x - W / 2 + 1.5} y={y0 + n * H + 1.5} width={W - 3} height={H - 3} rx={4} fill={color} fillOpacity={sum ? 0.4 : above ? 0.25 : 0.1} stroke={color} strokeWidth={sum || above ? 2 : 1} />
              <text x={x} y={y0 + (n + 0.5) * H + 0.5} fontSize={12} textAnchor="middle" dominantBaseline="central" fill="var(--el-fg)">
                {v}
              </text>
            </g>
          );
        }),
      )}
    </GlyphSvg>
  );
}
