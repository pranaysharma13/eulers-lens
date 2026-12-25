import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** A turning wheel, 45° after its lowest point, and the height of that point drawn over one and a half turns. */
const F = frame(-1.15, 5.3, -1.2, 1.2);
const waveX = (turns: number) => 1.5 + 2.45 * turns;
const height = (turns: number) => -Math.cos(2 * Math.PI * turns);
const P = [Math.SQRT1_2, -Math.SQRT1_2] as const;

export function Glyph({ className }: { className?: string }) {
  const wave = (a: number, b: number) => F.poly(Array.from({ length: 81 }, (_, i) => {
    const u = a + ((b - a) * i) / 80;
    return [waveX(u), height(u)] as const;
  }));
  return (
    <GlyphSvg className={className}>
      <circle cx={F.X(0)} cy={F.Y(0)} r={F.X(1) - F.X(0)} fill="none" stroke={cssVar("curve")} strokeWidth={2.5} />
      <line x1={F.X(0)} y1={F.Y(0)} x2={F.X(P[0])} y2={F.Y(P[1])} stroke={cssVar("vector")} strokeWidth={3} strokeLinecap="round" />
      <line x1={F.X(P[0])} y1={F.Y(P[1])} x2={F.X(waveX(1 / 8))} y2={F.Y(P[1])} stroke="var(--el-muted)" strokeWidth={1.2} strokeDasharray="3 3" />
      <path d={wave(0, 1.5)} fill="none" stroke={cssVar("output")} strokeWidth={2} opacity={0.45} />
      <path d={wave(0, 1 / 8)} fill="none" stroke={cssVar("output")} strokeWidth={4} strokeLinecap="round" />
      <circle cx={F.X(P[0])} cy={F.Y(P[1])} r={5.5} fill={cssVar("output")} />
      <circle cx={F.X(waveX(1 / 8))} cy={F.Y(P[1])} r={4} fill={cssVar("output")} />
    </GlyphSvg>
  );
}
