import { Arrow, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The stream 1 − y² between its banks, and a paddle wheel north of the middle that has begun to turn. */
const F = frame(-2.2, 2.2, -1.2, 1.2, { pad: 4 });
const [cx, cy, r] = [F.X(0.35), F.Y(0.45), 17];
const arm = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `M${(cx + 5 * Math.cos(a)).toFixed(1)} ${(cy - 5 * Math.sin(a)).toFixed(1)}L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy - r * Math.sin(a)).toFixed(1)}`;
};

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={`M${F.X(-2.2)} ${F.Y(1)}H${F.X(2.2)}M${F.X(-2.2)} ${F.Y(-1)}H${F.X(2.2)}`} stroke={cssVar("grid")} strokeWidth={2} fill="none" />
      {[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((y) => (
        <Arrow key={y} x1={F.X(-1.9)} y1={F.Y(y)} x2={F.X(-1.9 + 1.3 * (1 - y * y))} y2={F.Y(y)} color="vector" width={2} head={6} />
      ))}
      <path d={arm(125) + arm(215) + arm(305)} stroke={cssVar("point")} strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d={arm(35)} stroke={cssVar("output")} strokeWidth={5} strokeLinecap="round" fill="none" />
      <circle cx={cx} cy={cy} r={5} fill="none" stroke={cssVar("point")} strokeWidth={2} />
    </GlyphSvg>
  );
}
