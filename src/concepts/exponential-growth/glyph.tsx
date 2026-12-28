import { Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** 1, 2, 4, 8, 16, 32: bars that double, and the line that adds the same amount each time. */
export function Glyph({ className }: { className?: string }) {
  const f = frame(-0.6, 5.6, 0, 33, { pad: 10, square: false });
  const w = f.X(0.33) - f.X(-0.33);
  return (
    <GlyphSvg className={className}>
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <rect key={n} x={f.X(n - 0.33)} y={f.Y(2 ** n)} width={w} height={f.Y(0) - f.Y(2 ** n)} rx={1.5} fill={cssVar("output")} fillOpacity={0.35} stroke={cssVar("output")} strokeWidth={1.8} />
      ))}
      <path d={f.poly([[0, 0], [5.5, 22]])} fill="none" stroke={cssVar("area")} strokeWidth={2.5} strokeLinecap="round" />
      <Axis x1={f.X(-0.6)} y1={f.Y(0)} x2={f.X(5.6)} y2={f.Y(0)} />
    </GlyphSvg>
  );
}
