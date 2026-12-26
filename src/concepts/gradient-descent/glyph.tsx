import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** Contour lines of x² + 4y² and eight steps of gradient descent from (4, 1.6) with step size 0.22. */
const F = frame(-4.6, 4.6, -2.7, 2.7, { pad: 4 });
const RINGS = [4, 8, 12, 16, 20].map((h) =>
  F.poly(
    Array.from({ length: 73 }, (_, i) => [Math.sqrt(h) * Math.cos((i * Math.PI) / 36), (Math.sqrt(h) / 2) * Math.sin((i * Math.PI) / 36)] as const),
    true,
  ),
);
const WALK = Array.from({ length: 9 }, (_, k) => [4 * 0.56 ** k, 1.6 * (-0.76) ** k] as const);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={RINGS.join("")} fill="none" stroke={cssVar("curve")} strokeWidth={1.8} opacity={0.7} />
      <path d={F.poly(WALK)} fill="none" stroke={cssVar("vector")} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      {WALK.slice(1, 6).map(([x, y]) => (
        <circle key={x} cx={F.X(x)} cy={F.Y(y)} r={3.2} fill={cssVar("vector")} />
      ))}
      <circle cx={F.X(4)} cy={F.Y(1.6)} r={5} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
