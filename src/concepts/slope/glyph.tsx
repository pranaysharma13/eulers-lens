import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The line y = x/2 + 1/2 through P₁ = (1, 1) and P₂ = (5, 3): run 4 (input), rise 2 (output), slope 2/4. */
const line = (x: number) => x / 2 + 0.5;
const F = frame(-0.5, 6.5, -0.2, 4);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={F.plot(line, -0.5, 6.5, 1)} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      <line x1={F.X(1)} y1={F.Y(1)} x2={F.X(5)} y2={F.Y(1)} stroke={cssVar("input")} strokeWidth={4} strokeLinecap="round" />
      <line x1={F.X(5)} y1={F.Y(1)} x2={F.X(5)} y2={F.Y(3)} stroke={cssVar("output")} strokeWidth={4} strokeLinecap="round" />
      <circle cx={F.X(1)} cy={F.Y(1)} r={5.5} fill={cssVar("point")} />
      <circle cx={F.X(5)} cy={F.Y(3)} r={5.5} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
