import { Arrow, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/**
 * A = [[2, 1], [1, 2]] has eigen-lines y = x (λ = 3) and y = −x (λ = 1).
 * e = (0.6, 0.6) lands on its own line at Ae = (1.8, 1.8); v at 160° is turned (faint).
 */
const A = (p: readonly [number, number]) => [2 * p[0] + p[1], p[0] + 2 * p[1]] as const;
const F = frame(-3.2, 3.2, -2.3, 2.3);
const e = [0.6, 0.6] as const;
const th = (160 * Math.PI) / 180;
const v = [Math.cos(th), Math.sin(th)] as const;

export function Glyph({ className }: { className?: string }) {
  const O = [F.X(0), F.Y(0)] as const;
  const Ae = A(e);
  const Av = A(v);
  return (
    <GlyphSvg className={className}>
      <path d={F.poly([[-3, -3], [3, 3]])} stroke={cssVar("eigen")} strokeWidth={2} opacity={0.85} />
      <path d={F.poly([[-3, 3], [3, -3]])} stroke={cssVar("eigen")} strokeWidth={2} opacity={0.85} />
      <circle cx={O[0]} cy={O[1]} r={F.X(1) - F.X(0)} fill="none" stroke={cssVar("grid")} strokeWidth={1.2} strokeDasharray="3 4" />
      <g opacity={0.55}>
        <Arrow x1={O[0]} y1={O[1]} x2={F.X(Av[0])} y2={F.Y(Av[1])} color="output" width={2.5} />
        <Arrow x1={O[0]} y1={O[1]} x2={F.X(v[0])} y2={F.Y(v[1])} color="vector" width={2.5} />
      </g>
      <Arrow x1={O[0]} y1={O[1]} x2={F.X(Ae[0])} y2={F.Y(Ae[1])} color="output" width={3.5} />
      <Arrow x1={O[0]} y1={O[1]} x2={F.X(e[0])} y2={F.Y(e[1])} color="vector" width={3.5} />
    </GlyphSvg>
  );
}
