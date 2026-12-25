import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The slope field of y′ = −y, with two solution curves that close in on 0. */
const F = frame(0, 4, -1.3, 1.7, { square: false });
const [SX, SY] = [F.X(1) - F.X(0), F.Y(0) - F.Y(1)];
const COLS = [0.25, 0.75, 1.25, 1.75, 2.25, 2.75, 3.25, 3.75];
const ROWS = [-1, -0.5, 0, 0.5, 1, 1.5];

export function Glyph({ className }: { className?: string }) {
  const dash = (t: number, y: number) => {
    const m = (-y * SY) / SX;
    const u = 6 / Math.hypot(1, m);
    return `M${(F.X(t) - u).toFixed(2)} ${(F.Y(y) + u * m).toFixed(2)}L${(F.X(t) + u).toFixed(2)} ${(F.Y(y) - u * m).toFixed(2)}`;
  };
  return (
    <GlyphSvg className={className}>
      <path d={COLS.flatMap((t) => ROWS.map((y) => dash(t, y))).join("")} fill="none" stroke={cssVar("slope")} strokeWidth={1.8} strokeLinecap="round" opacity={0.75} />
      {[1.6, -1.2].map((y0) => (
        <g key={y0}>
          <path d={F.plot((t) => y0 * Math.exp(-t), 0, 4)} fill="none" stroke={cssVar("curve")} strokeWidth={3.5} strokeLinecap="round" />
          <circle cx={F.X(0)} cy={F.Y(y0)} r={5} fill={cssVar("point")} />
        </g>
      ))}
    </GlyphSvg>
  );
}
