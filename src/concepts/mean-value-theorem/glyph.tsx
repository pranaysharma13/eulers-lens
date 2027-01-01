import { GlyphSvg, Axis, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** A trip 3x² − 2x³ from (0, 0) to (1, 1), its average line, and the two places where the tangent is parallel to it: x = 1/2 ± 1/√12. */
const F = frame(-0.05, 1.05, -0.08, 1.08, { square: false });
const trip = (x: number) => 3 * x * x - 2 * x ** 3;
const MOMENTS = [0.5 - 1 / Math.sqrt(12), 0.5 + 1 / Math.sqrt(12)];

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-0.05)} y1={F.Y(0)} x2={F.X(1.05)} y2={F.Y(0)} />
      <path d={F.poly([[0, 0], [1, 1]])} fill="none" stroke={cssVar("secant")} strokeWidth={2} strokeDasharray="5 4" />
      <path d={F.plot(trip, 0, 1)} fill="none" stroke={cssVar("curve")} strokeWidth={3.5} strokeLinecap="round" />
      {MOMENTS.map((m) => (
        <g key={m}>
          <path d={F.poly([[m - 0.17, trip(m) - 0.17], [m + 0.17, trip(m) + 0.17]])} fill="none" stroke={cssVar("slope")} strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={F.X(m)} cy={F.Y(trip(m))} r={4.5} fill={cssVar("slope")} stroke="var(--el-surface)" strokeWidth={1.5} />
        </g>
      ))}
      <circle cx={F.X(0)} cy={F.Y(0)} r={4.5} fill={cssVar("point")} stroke="var(--el-surface)" strokeWidth={1.5} />
      <circle cx={F.X(1)} cy={F.Y(1)} r={4.5} fill={cssVar("point")} stroke="var(--el-surface)" strokeWidth={1.5} />
    </GlyphSvg>
  );
}
