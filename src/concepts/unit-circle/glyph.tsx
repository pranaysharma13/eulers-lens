import { GlyphSvg, frame, Axis } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/**
 * The unit circle with the point at θ = 30° = (√3/2, 1/2): cos θ along x, sin θ up, the walked arc,
 * and the same height on the unrolled sine wave y = sin t, drawn at x = 1.75 + t/2 for t in [0, 2π] (as on the page).
 */
const F = frame(-1.2, 5.0, -1.2, 1.2);
const TH = Math.PI / 6;
const P = [Math.cos(TH), Math.sin(TH)] as const;
const waveX = (t: number) => 1.75 + t / 2;

export function Glyph({ className }: { className?: string }) {
  const r = F.X(1) - F.X(0);
  const wave = F.poly(Array.from({ length: 65 }, (_, i) => {
    const t = (2 * Math.PI * i) / 64;
    return [waveX(t), Math.sin(t)] as const;
  }));
  const arc = F.poly(Array.from({ length: 17 }, (_, i) => {
    const t = (TH * i) / 16;
    return [Math.cos(t), Math.sin(t)] as const;
  }));
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-1.2)} y1={F.Y(0)} x2={F.X(5)} y2={F.Y(0)} />
      <Axis x1={F.X(0)} y1={F.Y(-1.2)} x2={F.X(0)} y2={F.Y(1.2)} />
      <circle cx={F.X(0)} cy={F.Y(0)} r={r} fill="none" stroke={cssVar("curve")} strokeWidth={2.5} />
      <path d={wave} fill="none" stroke={cssVar("output")} strokeWidth={2} opacity={0.8} />
      <path d={arc} fill="none" stroke={cssVar("area")} strokeWidth={4.5} strokeLinecap="round" />
      <line x1={F.X(P[0])} y1={F.Y(P[1])} x2={F.X(waveX(TH))} y2={F.Y(P[1])} stroke="var(--el-muted)" strokeWidth={1.2} strokeDasharray="3 3" />
      <line x1={F.X(0)} y1={F.Y(0)} x2={F.X(P[0])} y2={F.Y(0)} stroke={cssVar("input")} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={F.X(P[0])} y1={F.Y(0)} x2={F.X(P[0])} y2={F.Y(P[1])} stroke={cssVar("output")} strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={F.X(P[0])} cy={F.Y(P[1])} r={5} fill={cssVar("point")} />
      <circle cx={F.X(waveX(TH))} cy={F.Y(P[1])} r={4} fill={cssVar("output")} />
    </GlyphSvg>
  );
}
