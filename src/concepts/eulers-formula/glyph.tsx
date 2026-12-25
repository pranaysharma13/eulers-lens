import { Arrow, Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The walk (1 + iπ/10)^k for k = 0 to 10, around the unit circle and out to about −1.593 + 0.1561i. */
const F = frame(-2.5, 2.1, -0.35, 1.6, { pad: 6 });
const N = 10;
const WALK = Array.from({ length: N + 1 }, (_, k) => {
  const r = Math.hypot(1, Math.PI / N) ** k;
  const a = k * Math.atan(Math.PI / N);
  return [r * Math.cos(a), r * Math.sin(a)] as const;
});

export function Glyph({ className }: { className?: string }) {
  const half = F.poly(Array.from({ length: 49 }, (_, i) => [Math.cos((Math.PI * i) / 48), Math.sin((Math.PI * i) / 48)] as const));
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-2.3)} y1={F.Y(0)} x2={F.X(2)} y2={F.Y(0)} />
      <Axis x1={F.X(0)} y1={F.Y(-0.3)} x2={F.X(0)} y2={F.Y(1.6)} />
      <path d={half} fill="none" stroke={cssVar("area")} strokeWidth={3} />
      {WALK.map(([x, y], k) => (
        <line key={k} x1={F.X(0)} y1={F.Y(0)} x2={F.X(x)} y2={F.Y(y)} stroke={cssVar("vector")} strokeWidth={0.8} opacity={0.6} />
      ))}
      <path d={F.poly(WALK)} fill="none" stroke={cssVar("vector")} strokeWidth={3} strokeLinejoin="round" />
      <Arrow x1={F.X(0)} y1={F.Y(0)} x2={F.X(-1)} y2={F.Y(0)} color="point" />
      <circle cx={F.X(1)} cy={F.Y(0)} r={4.5} fill={cssVar("curve")} />
    </GlyphSvg>
  );
}
