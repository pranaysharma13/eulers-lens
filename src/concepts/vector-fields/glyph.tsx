import { Arrow, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The whirlpool (−y, x) and two routes from (1, 0) to (−1, 0), around the north and around the south. */
const F = frame(-2.3, 2.3, -1.25, 1.25, { pad: 4 });
const spots = [-2, -1.33, -0.67, 0, 0.67, 1.33, 2].flatMap((x) => [-0.9, -0.3, 0.3, 0.9].map((y) => [x, y] as const));
const half = (s: 1 | -1) => F.poly(Array.from({ length: 37 }, (_, i) => [Math.cos((i * Math.PI) / 36), s * Math.sin((i * Math.PI) / 36)] as const));

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      {spots.map(([x, y]) => (
        <Arrow key={`${x} ${y}`} x1={F.X(x + 0.11 * y)} y1={F.Y(y - 0.11 * x)} x2={F.X(x - 0.11 * y)} y2={F.Y(y + 0.11 * x)} color="vector" width={1.6} head={5} opacity={0.6} />
      ))}
      <path d={half(1)} fill="none" stroke={cssVar("input")} strokeWidth={3.5} />
      <path d={half(-1)} fill="none" stroke={cssVar("input")} strokeWidth={3.5} strokeDasharray="7 6" />
      <circle cx={F.X(1)} cy={F.Y(0)} r={5} fill={cssVar("point")} />
      <circle cx={F.X(-1)} cy={F.Y(0)} r={5} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
