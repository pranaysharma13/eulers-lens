import { GlyphSvg, Axis, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** 1/x² with its spike and its tail. The tail from 1 on has the area 1, like the square beside it. */
const F = frame(-0.15, 5.2, -0.1, 3.1, { square: false });
const f = (x: number) => 1 / (x * x);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={`${F.plot(f, 1, 5.2)}L${F.X(5.2)} ${F.Y(0)}L${F.X(1)} ${F.Y(0)}Z`} fill={cssVar("area")} opacity={0.35} />
      <path d={F.poly([[0, 0], [1, 0], [1, 1], [0, 1]], true)} fill="none" stroke={cssVar("output")} strokeWidth={2.2} strokeDasharray="5 4" />
      <path d={F.plot(f, 0.57, 5.2)} fill="none" stroke={cssVar("curve")} strokeWidth={3.5} strokeLinecap="round" />
      <Axis x1={F.X(-0.15)} y1={F.Y(0)} x2={F.X(5.2)} y2={F.Y(0)} />
    </GlyphSvg>
  );
}
