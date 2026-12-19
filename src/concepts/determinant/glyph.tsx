import { Arrow, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** The unit square and its image under A = [[2, 0.8], [0.5, 1.6]]: a parallelogram of area det A = 2.8. */
const ai = [2, 0.5] as const;
const aj = [0.8, 1.6] as const;
const F = frame(-0.3, 3.1, -0.25, 2.3);

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d={F.poly([[0, 0], [1, 0], [1, 1], [0, 1]], true)} fill="none" stroke="var(--el-muted)" strokeWidth={1.5} strokeDasharray="4 4" />
      <path
        d={F.poly([[0, 0], ai, [ai[0] + aj[0], ai[1] + aj[1]], aj], true)}
        fill={cssVar("area")}
        fillOpacity={0.25}
        stroke={cssVar("area")}
        strokeWidth={2}
      />
      <Arrow x1={F.X(0)} y1={F.Y(0)} x2={F.X(ai[0])} y2={F.Y(ai[1])} color="basisI" width={3.5} />
      <Arrow x1={F.X(0)} y1={F.Y(0)} x2={F.X(aj[0])} y2={F.Y(aj[1])} color="basisJ" width={3.5} />
    </GlyphSvg>
  );
}
