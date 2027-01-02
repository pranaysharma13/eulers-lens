import { GlyphSvg } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** Two staircases of 6 columns make a rectangle of 6 × 7. */
const U = 15;
const [LEFT, BASE] = [55, 113];
const N = 6;

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      {Array.from({ length: N }, (_, i) => i).map((i) => (
        <g key={i}>
          <rect x={LEFT + i * U + 0.75} y={BASE - (i + 1) * U} width={U - 1.5} height={(i + 1) * U} rx={1.5} fill={cssVar("area")} fillOpacity={0.8} />
          <rect x={LEFT + i * U + 0.75} y={BASE - (N + 1) * U} width={U - 1.5} height={(N - i) * U - 1.5} rx={1.5} fill={cssVar("output")} fillOpacity={0.3} />
        </g>
      ))}
    </GlyphSvg>
  );
}
