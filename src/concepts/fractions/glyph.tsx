import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The line from 0 to 1, cut into eighths above (5 counted) and into fifths below (3 counted). */
const F = frame(-0.04, 1.04, 0, 1, { square: false });

function Row({ y, d, n, color }: { y: number; d: number; n: number; color: "input" | "vector" }) {
  const H = 24;
  return (
    <>
      <rect x={F.X(0)} y={y - H / 2} width={F.X(n / d) - F.X(0)} height={H} fill={cssVar(color)} fillOpacity={0.22} />
      {Array.from({ length: d + 1 }, (_, i) => (
        <line key={i} x1={F.X(i / d)} x2={F.X(i / d)} y1={y - H / 2} y2={y + H / 2} stroke={i <= n ? cssVar(color) : "var(--el-muted)"} strokeWidth={i <= n ? 2 : 1.2} />
      ))}
      <line x1={F.X(0)} x2={F.X(1)} y1={y + H / 2} y2={y + H / 2} stroke="var(--el-muted)" strokeWidth={1.5} />
      <circle cx={F.X(n / d)} cy={y + H / 2} r={5} fill={cssVar(color)} />
    </>
  );
}

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <Row y={34} d={8} n={5} color="input" />
      <Row y={82} d={5} n={3} color="vector" />
    </GlyphSvg>
  );
}
