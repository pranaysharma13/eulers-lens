import { Arrow, Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** f(x) = 0.5 + 0.12x²: the input x = 4 goes up to the curve and across to its output f(4) = 2.42. */
const f = (x: number) => 0.5 + 0.12 * x * x;
const F = frame(-0.6, 5.6, -0.4, 4.2, { square: false });
const A = 4;

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-0.6)} y1={F.Y(0)} x2={F.X(5.6)} y2={F.Y(0)} />
      <Axis x1={F.X(0)} y1={F.Y(-0.4)} x2={F.X(0)} y2={F.Y(4.2)} />
      <path d={F.plot(f, 0, 5.3)} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      <Arrow x1={F.X(A)} y1={F.Y(0)} x2={F.X(A)} y2={F.Y(f(A)) + 4} color="input" width={2.5} dashed />
      <Arrow x1={F.X(A) - 4} y1={F.Y(f(A))} x2={F.X(0) + 3} y2={F.Y(f(A))} color="output" width={2.5} dashed />
      <circle cx={F.X(A)} cy={F.Y(0)} r={5} fill={cssVar("input")} />
      <circle cx={F.X(0)} cy={F.Y(f(A))} r={5} fill={cssVar("output")} />
      <circle cx={F.X(A)} cy={F.Y(f(A))} r={4.5} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
