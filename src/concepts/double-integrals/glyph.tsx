import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The hill 12 − x² in its can, cut into level slices. */
const F = frame(-4, 4, -1, 13, { pad: 8, square: false });
const R = Math.sqrt(12);
const heights = [0, 2, 4, 6, 8, 10];

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={F.poly([[-R, 0], [-R, 12], [R, 12], [R, 0]], true)} fill="none" stroke={cssVar("curve")} strokeWidth={1.6} opacity={0.6} />
      {heights.map((h) => (
        <path key={h} d={F.poly([[-Math.sqrt(12 - h - 1), h + 0.15], [-Math.sqrt(12 - h - 1), h + 1.85], [Math.sqrt(12 - h - 1), h + 1.85], [Math.sqrt(12 - h - 1), h + 0.15]], true)} fill={cssVar("area")} opacity={0.75} />
      ))}
      <path d={F.poly(Array.from({ length: 49 }, (_, i) => { const x = -R + (2 * R * i) / 48; return [x, 12 - x * x] as const; }))} fill="none" stroke={cssVar("output")} strokeWidth={3} strokeLinecap="round" />
    </GlyphSvg>
  );
}
