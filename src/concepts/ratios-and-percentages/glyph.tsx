import { Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** Three rectangles with the sides 4 : 3. Their corners lie on one line. */
const F = frame(-0.3, 8.6, -0.2, 6.3);

export function Glyph({ className }: { className?: string }) {
  const box = (k: number) => F.poly([[0, 0], [4 * k, 0], [4 * k, 3 * k], [0, 3 * k]], true);
  return (
    <GlyphSvg className={className}>
      <path d={box(2)} fill={cssVar("output")} opacity={0.16} />
      <path d={box(1)} fill={cssVar("input")} opacity={0.3} />
      {[2, 1, 0.5].map((k) => (
        <path key={k} d={box(k)} fill="none" stroke={cssVar(k === 2 ? "output" : "input")} strokeWidth={2.4} strokeLinejoin="round" />
      ))}
      <path d={F.poly([[0, 0], [8.4, 6.3]])} fill="none" stroke={cssVar("slope")} strokeWidth={2.2} strokeDasharray="5 4" strokeLinecap="round" />
      {[0.5, 1, 2].map((k) => (
        <circle key={k} cx={F.X(4 * k)} cy={F.Y(3 * k)} r={4} fill={cssVar("slope")} />
      ))}
      <Axis x1={F.X(-0.3)} y1={F.Y(0)} x2={F.X(8.6)} y2={F.Y(0)} />
    </GlyphSvg>
  );
}
