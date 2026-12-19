import { Arrow, Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** f(x) = 0.5 + 0.15x² with a hole at x = 2.5: x closes in from both sides, f(x) heads for 1.4375. */
const f = (x: number) => 0.5 + 0.15 * x * x;
const F = frame(-0.4, 5.2, -0.5, 4.4, { square: false });
const A = 2.5;

export function Glyph({ className }: { className?: string }) {
  const hx = F.X(A);
  const hy = F.Y(f(A));
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-0.4)} y1={F.Y(0)} x2={F.X(5.2)} y2={F.Y(0)} />
      <Axis x1={F.X(0)} y1={F.Y(-0.5)} x2={F.X(0)} y2={F.Y(4.4)} />
      <line x1={F.X(0)} y1={hy} x2={hx - 6} y2={hy} stroke={cssVar("limit")} strokeWidth={2} strokeDasharray="4 4" />
      <path d={F.plot(f, 0, 5.1)} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      <circle cx={hx} cy={hy} r={5.5} fill="var(--el-bg)" stroke={cssVar("limit")} strokeWidth={2.5} />
      <Arrow x1={F.X(0.6)} y1={F.Y(0)} x2={hx - 7} y2={F.Y(0)} color="input" width={2.5} />
      <Arrow x1={F.X(4.4)} y1={F.Y(0)} x2={hx + 7} y2={F.Y(0)} color="input" width={2.5} />
    </GlyphSvg>
  );
}
