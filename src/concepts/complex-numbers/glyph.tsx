import { Arrow, Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** 3 + i, and its first and second quarter turns: −1 + 3i and −3 − i. */
const F = frame(-5.8, 5.8, -1.7, 3.4, { pad: 6 });
const O = [F.X(0), F.Y(0)] as const;
const R = Math.sqrt(10);
const START = Math.atan2(1, 3);

export function Glyph({ className }: { className?: string }) {
  const arc = F.poly(Array.from({ length: 61 }, (_, i) => {
    const a = START + (Math.PI * i) / 60;
    return [R * Math.cos(a), R * Math.sin(a)] as const;
  }));
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-5.6)} y1={F.Y(0)} x2={F.X(5.6)} y2={F.Y(0)} />
      <Axis x1={F.X(0)} y1={F.Y(-1.6)} x2={F.X(0)} y2={F.Y(3.4)} />
      <path d={arc} fill="none" stroke={cssVar("area")} strokeWidth={2} strokeDasharray="4 4" />
      <Arrow x1={O[0]} y1={O[1]} x2={F.X(-3)} y2={F.Y(-1)} color="point" opacity={0.45} />
      <Arrow x1={O[0]} y1={O[1]} x2={F.X(-1)} y2={F.Y(3)} color="point" />
      <Arrow x1={O[0]} y1={O[1]} x2={F.X(3)} y2={F.Y(1)} color="input" />
    </GlyphSvg>
  );
}
