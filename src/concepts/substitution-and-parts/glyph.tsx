import { GlyphSvg, Axis, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The flow of the tap, and the same water in half the time: ¾u(4 − u) and 1.5x³(4 − x²). */
const F = frame(-0.1, 4.1, -0.3, 9.3, { square: false });
const real = (u: number) => 0.75 * u * (4 - u);
const film = (x: number) => 1.5 * x ** 3 * (4 - x * x);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={F.plot(real, 0, 4)} fill={cssVar("area")} fillOpacity={0.28} stroke={cssVar("area")} strokeWidth={3} strokeLinejoin="round" />
      <path d={F.plot(film, 0, 2)} fill={cssVar("output")} fillOpacity={0.28} stroke={cssVar("output")} strokeWidth={3} strokeLinejoin="round" />
      <Axis x1={F.X(-0.1)} y1={F.Y(0)} x2={F.X(4.1)} y2={F.Y(0)} />
    </GlyphSvg>
  );
}
