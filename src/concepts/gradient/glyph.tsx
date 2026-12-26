import { Arrow, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** Contour lines of 12 − x² − 2y², the point (2, 1), its gradient at a quarter of its length, and the steepest path y = x²/4. */
const F = frame(-3.5, 3.5, -2.45, 2.45, { pad: 6 });
const RINGS = [0, 2, 4, 6, 8, 10].map((h) =>
  F.poly(
    Array.from({ length: 73 }, (_, i) => {
      const r = Math.sqrt(12 - h);
      return [r * Math.cos((i * Math.PI) / 36), (r / Math.SQRT2) * Math.sin((i * Math.PI) / 36)] as const;
    }),
    true,
  ),
);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={RINGS.join("")} fill="none" stroke={cssVar("curve")} strokeWidth={1.8} opacity={0.8} />
      <path d={F.plot((x) => (x * x) / 4, 0, 2)} fill="none" stroke={cssVar("vector")} strokeWidth={2.5} strokeDasharray="4 4" strokeLinecap="round" />
      <Arrow x1={F.X(2)} y1={F.Y(1)} x2={F.X(1)} y2={F.Y(0)} color="vector" width={3.5} />
      <circle cx={F.X(2)} cy={F.Y(1)} r={5} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
