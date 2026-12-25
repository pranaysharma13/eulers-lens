import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The chances of 0 to 10 heads in 10 fair flips: C(10, k) out of 1024. */
const WAYS = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1];
const F = frame(-0.7, 10.7, 0, 260, { square: false });

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      {WAYS.map((w, k) => (
        <rect key={k} x={F.X(k - 0.38)} width={F.X(k + 0.38) - F.X(k - 0.38)} y={F.Y(w)} height={F.Y(0) - F.Y(w)} rx={1.5} fill={cssVar("area")} fillOpacity={k === 5 ? 0.95 : 0.4} />
      ))}
      <line x1={F.X(-0.7)} x2={F.X(10.7)} y1={F.Y(0)} y2={F.Y(0)} stroke="var(--el-muted)" strokeWidth={2} />
    </GlyphSvg>
  );
}
