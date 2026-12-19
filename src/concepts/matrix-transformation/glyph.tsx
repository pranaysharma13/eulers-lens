import { Arrow, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The grid after A = [[1, 0.5], [0.25, 1]]: columns are where î and ĵ land, (1, 0.25) and (0.5, 1). */
const A = [
  [1, 0.5],
  [0.25, 1],
] as const;
const map = (x: number, y: number) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y] as const;
const F = frame(-3.6, 3.6, -2.2, 2.2);
const K = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];

export function Glyph({ className }: { className?: string }) {
  const [ix, iy] = map(1, 0);
  const [jx, jy] = map(0, 1);
  return (
    <GlyphSvg className={className}>
      <g stroke={cssVar("grid")} strokeWidth={1.2} opacity={0.6} fill="none">
        {K.map((k) => (
          <path key={`v${k}`} d={F.poly([map(k, -6), map(k, 6)])} />
        ))}
        {K.map((k) => (
          <path key={`h${k}`} d={F.poly([map(-6, k), map(6, k)])} />
        ))}
      </g>
      <Arrow x1={F.X(0)} y1={F.Y(0)} x2={F.X(ix)} y2={F.Y(iy)} color="basisI" width={3.5} />
      <Arrow x1={F.X(0)} y1={F.Y(0)} x2={F.X(jx)} y2={F.Y(jy)} color="basisJ" width={3.5} />
    </GlyphSvg>
  );
}
