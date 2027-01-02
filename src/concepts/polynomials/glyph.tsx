import { Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** ½(x + 2)(x − 1)(x − 5) with its three roots. */
const F = frame(-2.9, 6.1, -12, 12, { square: false });
const cubic = (x: number) => 0.5 * (x + 2) * (x - 1) * (x - 5);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-2.9)} y1={F.Y(0)} x2={F.X(6.1)} y2={F.Y(0)} />
      <path d={F.plot(cubic, -2.68, 5.62)} fill="none" stroke={cssVar("curve")} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
      {[-2, 1, 5].map((r) => (
        <circle key={r} cx={F.X(r)} cy={F.Y(0)} r={5} fill={cssVar("input")} stroke="var(--el-surface)" strokeWidth={1.5} />
      ))}
    </GlyphSvg>
  );
}
