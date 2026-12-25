import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** A square wave (dashed) and the sum of its first three sine waves. */
const PI = Math.PI;
const F = frame(-0.6, 2 * PI + 0.6, -1.35, 1.35, { square: false });
const sum = (x: number) => [1, 3, 5].reduce((s, k) => s + (4 / (k * PI)) * Math.sin(k * x), 0);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={F.poly([[-0.6, -1], [0, -1], [0, 1], [PI, 1], [PI, -1], [2 * PI, -1], [2 * PI, 1], [2 * PI + 0.6, 1]])} fill="none" stroke={cssVar("curve")} strokeWidth={2} strokeDasharray="5 4" />
      <path d={F.plot(sum, -0.6, 2 * PI + 0.6, 160)} fill="none" stroke={cssVar("output")} strokeWidth={3.5} strokeLinejoin="round" />
    </GlyphSvg>
  );
}
