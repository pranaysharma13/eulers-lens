import { cssVar } from "@/lib/palette";

const X = (x: number) => 40 + 280 * x;
/** One unit of height is 32,000 pixels: the curve is never higher than 1/256. */
const Y = (y: number) => 150 - 32000 * y;
const f = (x: number) => (x * (1 - x)) ** 4 / (1 + x * x);

/** The area under x⁴(1 − x)⁴/(1 + x²), stretched in height so that it can be seen at all. A still picture, drawn on the server. */
export function PiPicture() {
  const pts = Array.from({ length: 81 }, (_, i) => `L${X(i / 80).toFixed(1)} ${Y(f(i / 80)).toFixed(1)}`).join("");
  const text = { fontSize: 13, textAnchor: "middle" as const, style: { fill: "var(--el-muted)" } };
  return (
    <svg viewBox="0 0 360 180" className="el-stage w-full max-w-md border border-border bg-surface" role="img" aria-label="A low hump above the axis from 0 to 1. Its area is 22/7 minus π. A dashed line at the height 1/256 lies above it. The heights are drawn much larger than the widths." data-testid="pi-picture">
      <path d={`M${X(0)} ${Y(0)}${pts}Z`} fill={cssVar("area")} opacity={0.25} />
      <path d={pts.replace("L", "M")} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      <line x1={X(0)} x2={X(1)} y1={Y(1 / 256)} y2={Y(1 / 256)} stroke={cssVar("slope")} strokeWidth={2} strokeDasharray="5 4" />
      <line x1={X(0) - 8} x2={X(1) + 8} y1={Y(0)} y2={Y(0)} stroke="var(--el-muted)" strokeWidth={1.5} />
      <text x={X(0.5)} y={Y(1 / 256) - 10} {...text}>
        height 1/256
      </text>
      <text x={X(0.48)} y={Y(0) - 28} {...text}>
        22/7 − π
      </text>
      <text x={X(0)} y={Y(0) + 18} {...text}>
        0
      </text>
      <text x={X(1)} y={Y(0) + 18} {...text}>
        1
      </text>
    </svg>
  );
}
