import { GlyphSvg } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The question's scale: three boxes and a weight on the left, one bigger weight on the right, level. */
export function Glyph({ className }: { className?: string }) {
  const beam = 88;
  const pan = 74;
  const ink = "var(--el-muted)";
  return (
    <GlyphSvg className={className}>
      <path d={`M100 ${beam}L90 112H110Z`} fill={ink} />
      <path d={`M48 ${beam}H152M48 ${beam}V${pan}M152 ${beam}V${pan}`} stroke="var(--el-fg)" strokeWidth={3} strokeLinecap="round" />
      <path d={`M10 ${pan}H86`} stroke={cssVar("area")} strokeWidth={3.5} strokeLinecap="round" />
      <path d={`M114 ${pan}H190`} stroke={cssVar("output")} strokeWidth={3.5} strokeLinecap="round" />
      {[13, 32, 51].map((x) => (
        <rect key={x} x={x} y={pan - 19} width={16} height={16} rx={2} fill={cssVar("input")} fillOpacity={0.2} stroke={cssVar("input")} strokeWidth={2} />
      ))}
      <path d={`M72 ${pan - 15}H82L85 ${pan - 2}H69Z`} fill={ink} />
      <path d={`M138 ${pan - 32}H166L174 ${pan - 2}H130Z`} fill={ink} />
    </GlyphSvg>
  );
}
