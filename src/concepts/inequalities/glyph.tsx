import { Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The line y = x above the parabola y = x² between 0 and 1, and that stretch of the number line. */
const F = frame(-0.75, 1.75, -0.25, 1.9, { square: false });
const xs = Array.from({ length: 25 }, (_, i) => i / 24);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={F.poly([...xs.map((x) => [x, x] as const), ...[...xs].reverse().map((x) => [x, x * x] as const)], true)} fill={cssVar("area")} fillOpacity={0.3} />
      <Axis x1={F.X(-0.75)} y1={F.Y(0)} x2={F.X(1.75)} y2={F.Y(0)} />
      <path d={F.plot((x) => x * x, -0.75, 1.36)} fill="none" stroke={cssVar("output")} strokeWidth={3} strokeLinecap="round" />
      <path d={F.poly([[-0.22, -0.22], [1.7, 1.7]])} fill="none" stroke={cssVar("input")} strokeWidth={3} strokeLinecap="round" />
      <path d={F.poly([[0, 0], [1, 0]])} fill="none" stroke={cssVar("area")} strokeWidth={6} />
      {[0, 1].map((x) => (
        <circle key={x} cx={F.X(x)} cy={F.Y(0)} r={5} fill="var(--el-surface)" stroke={cssVar("area")} strokeWidth={2.5} />
      ))}
    </GlyphSvg>
  );
}
