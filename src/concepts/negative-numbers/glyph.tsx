import { GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The number line from −3 to 3 partway through its half turn: 3 is on its way to −3. */
const F = frame(-3.6, 3.6, -1.9, 1.9);
const ANGLE = (35 * Math.PI) / 180;

export function Glyph({ className }: { className?: string }) {
  const at = (v: number) => [F.X(v * Math.cos(ANGLE)), F.Y(v * Math.sin(ANGLE))] as const;
  const arc = Array.from({ length: 33 }, (_, i) => [3 * Math.cos((i * Math.PI) / 32), 3 * Math.sin((i * Math.PI) / 32)] as const).filter(([, y]) => y <= 1.85);
  const left = arc.filter(([x]) => x < 0);
  const right = arc.filter(([x]) => x > 0);
  const [a, b] = [at(-3.3), at(3.3)];
  return (
    <GlyphSvg className={className}>
      <line x1={F.X(-3.6)} x2={F.X(3.6)} y1={F.Y(0)} y2={F.Y(0)} stroke="var(--el-muted)" strokeWidth={1.5} />
      {[-3, -2, -1, 1, 2, 3].map((v) => (
        <line key={v} x1={F.X(v)} x2={F.X(v)} y1={F.Y(0) - 4} y2={F.Y(0) + 4} stroke="var(--el-muted)" strokeWidth={1.5} />
      ))}
      {[left, right].map((pts, i) => (
        <path key={i} d={F.poly(pts)} fill="none" stroke={cssVar("vector")} strokeWidth={1.5} strokeDasharray="3 4" />
      ))}
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={cssVar("input")} strokeWidth={3} strokeLinecap="round" />
      {[-3, -2, -1, 1, 2].map((v) => (
        <circle key={v} cx={at(v)[0]} cy={at(v)[1]} r={4.5} fill={cssVar("input")} />
      ))}
      <circle cx={at(3)[0]} cy={at(3)[1]} r={7} fill={cssVar("vector")} />
      <circle cx={F.X(0)} cy={F.Y(0)} r={4} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
