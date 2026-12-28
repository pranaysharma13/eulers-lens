import { Arrow, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** Contour lines of 12 − x² − 2y², a circle of radius 2 around the summit, and at northwest the gradient (a quarter) and the way you walk. */
const F = frame(-3.5, 3.5, -2.45, 2.45, { pad: 6 });
const oval = (a: number, b: number) =>
  F.poly(
    Array.from({ length: 73 }, (_, i) => [a * Math.cos((i * Math.PI) / 36), b * Math.sin((i * Math.PI) / 36)] as const),
    true,
  );
const RINGS = [0, 2, 4, 6, 8, 10].map((h) => oval(Math.sqrt(12 - h), Math.sqrt((12 - h) / 2)));
const Q = Math.SQRT2;

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={RINGS.join("")} fill="none" stroke={cssVar("curve")} strokeWidth={1.4} opacity={0.6} />
      <path d={oval(2, 2)} fill="none" stroke={cssVar("input")} strokeWidth={3.5} />
      <Arrow x1={F.X(-Q)} y1={F.Y(Q)} x2={F.X(-Q + Q / 2)} y2={F.Y(Q - Q)} color="vector" width={3} />
      <circle cx={F.X(-Q)} cy={F.Y(Q)} r={5} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
