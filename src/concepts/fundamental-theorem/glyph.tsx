import { Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/**
 * f(x) = 1 + 0.5 sin(1.2x) and its area function A(x) = ∫₀ˣ f = x + (1 − cos 1.2x)/2.4, drawn on the same axes.
 * The shaded area from 0 to x = 3 equals the height of A at x = 3.
 */
const f = (x: number) => 1 + 0.5 * Math.sin(1.2 * x);
const A = (x: number) => x + (1 - Math.cos(1.2 * x)) / 2.4;
const F = frame(-0.3, 5.3, -0.3, 5.3, { square: false });
const X0 = 3;

export function Glyph({ className }: { className?: string }) {
  const n = 40;
  const top = Array.from({ length: n + 1 }, (_, i) => {
    const x = (X0 * i) / n;
    return [x, f(x)] as const;
  });
  return (
    <GlyphSvg className={className}>
      <path d={F.poly([[0, 0], ...top, [X0, 0]], true)} fill={cssVar("area")} fillOpacity={0.25} />
      <path d={F.plot(f, 0, 5.2)} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      <path d={F.plot(A, 0, 5.2)} fill="none" stroke={cssVar("output")} strokeWidth={2.5} strokeDasharray="6 4" />
      <line x1={F.X(X0)} y1={F.Y(0)} x2={F.X(X0)} y2={F.Y(A(X0))} stroke={cssVar("input")} strokeWidth={2.5} />
      <circle cx={F.X(X0)} cy={F.Y(A(X0))} r={4.5} fill={cssVar("output")} />
      <Axis x1={F.X(-0.3)} y1={F.Y(0)} x2={F.X(5.3)} y2={F.Y(0)} />
    </GlyphSvg>
  );
}
