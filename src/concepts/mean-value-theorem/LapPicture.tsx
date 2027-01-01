import { Arrow } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** One lap of a circle, with the velocity at four places. A still picture, drawn on the server. */
export function LapPicture() {
  const [cx, cy, r, v] = [110, 92, 56, 40];
  const text = { fontSize: 13, style: { fill: "var(--el-muted)" } };
  const spots = [0, 90, 180, 270].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return { deg, x: cx + r * Math.cos(a), y: cy - r * Math.sin(a), dx: -Math.sin(a) * v, dy: -Math.cos(a) * v };
  });
  return (
    <svg viewBox="0 0 360 184" className="el-stage w-full max-w-md border border-border bg-surface" role="img" aria-label="A runner on a circular track, going counterclockwise. At the right the velocity points north, at the top west, at the left south and at the bottom east. It is never 0, but over a whole lap it averages 0." data-testid="lap-picture">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      {spots.map((s) => (
        <g key={s.deg}>
          <Arrow x1={s.x} y1={s.y} x2={s.x + s.dx} y2={s.y + s.dy} color="input" />
          <circle cx={s.x} cy={s.y} r={4.5} fill={cssVar("point")} />
        </g>
      ))}
      <text x={212} y={62} {...text}>
        north–south stops:
      </text>
      <text x={212} y={80} {...text}>
        top and bottom
      </text>
      <text x={212} y={110} {...text}>
        east–west stops:
      </text>
      <text x={212} y={128} {...text}>
        right and left
      </text>
    </svg>
  );
}
