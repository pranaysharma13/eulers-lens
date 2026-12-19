import { Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The point (4, 3): walk 4 along x (input), then 3 up (output). */
const F = frame(-1, 6, -0.8, 4);
const P = [4, 3] as const;

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <g stroke="var(--el-border)" strokeWidth={1}>
        {[-1, 1, 2, 3, 4, 5, 6].map((x) => (
          <line key={`x${x}`} x1={F.X(x)} y1={F.Y(-0.8)} x2={F.X(x)} y2={F.Y(4)} />
        ))}
        {[1, 2, 3, 4].map((y) => (
          <line key={`y${y}`} x1={F.X(-1)} y1={F.Y(y)} x2={F.X(6)} y2={F.Y(y)} />
        ))}
      </g>
      <Axis x1={F.X(-1)} y1={F.Y(0)} x2={F.X(6)} y2={F.Y(0)} />
      <Axis x1={F.X(0)} y1={F.Y(-0.8)} x2={F.X(0)} y2={F.Y(4)} />
      <line x1={F.X(0)} y1={F.Y(P[1])} x2={F.X(P[0])} y2={F.Y(P[1])} stroke={cssVar("output")} strokeWidth={1.5} strokeDasharray="4 3" opacity={0.7} />
      <line x1={F.X(0)} y1={F.Y(0)} x2={F.X(P[0])} y2={F.Y(0)} stroke={cssVar("input")} strokeWidth={4} strokeLinecap="round" />
      <line x1={F.X(P[0])} y1={F.Y(0)} x2={F.X(P[0])} y2={F.Y(P[1])} stroke={cssVar("output")} strokeWidth={4} strokeLinecap="round" />
      <circle cx={F.X(P[0])} cy={F.Y(P[1])} r={5.5} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
