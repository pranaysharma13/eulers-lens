import { Arrow, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** u = (3, 0.8), v = (1, 2) and u + v = (4, 2.8), tip to tail both ways. */
const F = frame(-0.4, 4.6, -0.3, 3.2);
const u = [3, 0.8] as const;
const v = [1, 2] as const;
const s = [u[0] + v[0], u[1] + v[1]] as const;

export function Glyph({ className }: { className?: string }) {
  const O = [F.X(0), F.Y(0)] as const;
  const at = (p: readonly [number, number]) => [F.X(p[0]), F.Y(p[1])] as const;
  const [ux, uy] = at(u);
  const [vx, vy] = at(v);
  const [sx, sy] = at(s);
  return (
    <GlyphSvg className={className}>
      <path d={F.poly([[0, 0], u, s, v], true)} fill={cssVar("vector")} fillOpacity={0.1} />
      <Arrow x1={ux} y1={uy} x2={sx} y2={sy} color="basisJ" width={2} dashed />
      <Arrow x1={vx} y1={vy} x2={sx} y2={sy} color="basisI" width={2} dashed />
      <Arrow x1={O[0]} y1={O[1]} x2={sx} y2={sy} color="vector" width={3.5} />
      <Arrow x1={O[0]} y1={O[1]} x2={ux} y2={uy} color="basisI" width={3.5} />
      <Arrow x1={O[0]} y1={O[1]} x2={vx} y2={vy} color="basisJ" width={3.5} />
    </GlyphSvg>
  );
}
