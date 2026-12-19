import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** f(x) = x²: tangent at a = 1 (y = 2x − 1, slope 2) and the secant to a + h = 1.8 (slope 2.8). */
const f = (x: number) => x * x;
const F = frame(-1.4, 2.4, -0.7, 4.6, { square: false });

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={F.plot(f, -1.4, 2.12)} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      <path d={F.plot((x) => 1 + 2.8 * (x - 1), 0.25, 2.3, 1)} fill="none" stroke={cssVar("secant")} strokeWidth={2} strokeDasharray="5 4" />
      <path d={F.plot((x) => 2 * x - 1, 0.05, 2.4, 1)} fill="none" stroke={cssVar("slope")} strokeWidth={3} />
      <circle cx={F.X(1.8)} cy={F.Y(f(1.8))} r={4.5} fill="var(--el-bg)" stroke={cssVar("secant")} strokeWidth={2.5} />
      <circle cx={F.X(1)} cy={F.Y(1)} r={5} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
