import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The map around the pass of x² − y²: two crossing lines at height 0, and the lines at ±0.5, ±1.5 and ±3 around it. */
const F = frame(-2.8, 2.8, -1.96, 1.96, { pad: 4 });
const branch = (h: number, side: 1 | -1, along: "x" | "y") => {
  const reach = along === "x" ? Math.min(1.96, Math.sqrt(2.8 ** 2 - h)) : Math.min(2.8, Math.sqrt(1.96 ** 2 - h));
  return F.poly(
    Array.from({ length: 41 }, (_, i) => {
      const t = -reach + (2 * reach * i) / 40;
      const r = side * Math.sqrt(h + t * t);
      return along === "x" ? ([r, t] as const) : ([t, r] as const);
    }),
  );
};
const LINES = [0.5, 1.5, 3].flatMap((h) => (["x", "y"] as const).flatMap((k) => [branch(h, 1, k), branch(h, -1, k)]));

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={LINES.join("")} fill="none" stroke={cssVar("curve")} strokeWidth={1.8} opacity={0.75} />
      <path d={F.poly([[-1.96, -1.96], [1.96, 1.96]]) + F.poly([[-1.96, 1.96], [1.96, -1.96]])} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      <circle cx={F.X(0)} cy={F.Y(0)} r={6} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
