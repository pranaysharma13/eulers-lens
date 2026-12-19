import { GlyphSvg, frame, Axis } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** y = ¼(x − 1)² − 1: vertex (1, −1), axis of symmetry x = 1, roots −1 and 3. */
const f = (x: number) => 0.25 * (x - 1) ** 2 - 1;
const F = frame(-3.4, 5.4, -1.4, 3.2);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <Axis x1={F.X(-3.4)} y1={F.Y(0)} x2={F.X(5.4)} y2={F.Y(0)} />
      <line
        x1={F.X(1)}
        y1={F.Y(-1.4)}
        x2={F.X(1)}
        y2={F.Y(3.2)}
        stroke="var(--el-muted)"
        strokeWidth={1.5}
        strokeDasharray="4 4"
      />
      <path d={F.plot(f, -3, 5)} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      <circle cx={F.X(-1)} cy={F.Y(0)} r={5} fill={cssVar("limit")} />
      <circle cx={F.X(3)} cy={F.Y(0)} r={5} fill={cssVar("limit")} />
      <circle cx={F.X(1)} cy={F.Y(-1)} r={5.5} fill={cssVar("point")} />
    </GlyphSvg>
  );
}
