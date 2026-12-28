import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** Contour lines of 12 − x² − 2y², the trail x + y = 3 from foot to foot, and the 6 m line that it touches at (2, 1). */
const F = frame(-3.5, 3.5, -2.45, 2.45, { pad: 6 });
const oval = (h: number) => F.poly(Array.from({ length: 73 }, (_, i) => [Math.sqrt(12 - h) * Math.cos((i * Math.PI) / 36), Math.sqrt((12 - h) / 2) * Math.sin((i * Math.PI) / 36)] as const), true);
const S = Math.SQRT2;

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={[0, 2, 4, 8, 10].map(oval).join("")} fill="none" stroke={cssVar("curve")} strokeWidth={1.4} opacity={0.6} />
      <path d={oval(6)} fill="none" stroke={cssVar("output")} strokeWidth={3} />
      <path d={F.poly([[2 - S, 1 + S], [2 + S, 1 - S]])} fill="none" stroke={cssVar("input")} strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={F.X(2)} cy={F.Y(1)} r={5} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
