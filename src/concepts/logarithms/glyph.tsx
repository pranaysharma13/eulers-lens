import { GlyphSvg } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

const DECADE = 84;
const EDGE = 60;
const MARKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Two log rulers. The upper one is moved to the 3, so its 4 is above the 12 of the lower one. */
export function Glyph({ className }: { className?: string }) {
  const X = (v: number) => Math.round((14 + DECADE * Math.log10(v)) * 100) / 100;
  const ink = { stroke: "var(--el-fg)", strokeWidth: 1.4 };
  return (
    <GlyphSvg className={className}>
      <rect x={X(3) - 4} y={EDGE - 28} width={DECADE + 8} height={28} rx={3} fill={cssVar("vector")} fillOpacity={0.15} stroke={cssVar("vector")} strokeWidth={1.6} />
      <rect x={X(1) - 4} y={EDGE} width={2 * DECADE + 8} height={28} rx={3} fill={cssVar("input")} fillOpacity={0.12} stroke={cssVar("input")} strokeWidth={1.6} />
      {MARKS.map((m) => (
        <line key={`u${m}`} x1={X(3 * m)} x2={X(3 * m)} y1={EDGE - (m === 1 || m === 10 ? 15 : 8)} y2={EDGE} {...ink} />
      ))}
      {[...MARKS, ...MARKS.slice(1).map((m) => 10 * m)].map((m) => (
        <line key={`l${m}`} x1={X(m)} x2={X(m)} y1={EDGE} y2={EDGE + (m === 1 || m === 10 || m === 100 ? 15 : 8)} {...ink} />
      ))}
      <line x1={X(12)} x2={X(12)} y1={EDGE - 40} y2={EDGE + 40} stroke={cssVar("output")} strokeWidth={3} strokeLinecap="round" />
    </GlyphSvg>
  );
}
