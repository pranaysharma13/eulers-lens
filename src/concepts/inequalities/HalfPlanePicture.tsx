// A still picture for the aside of the page on inequalities, drawn on the server.

import { cssVar } from "@/lib/palette";

const U = 44;
const X = (x: number) => 46 + U * x;
const Y = (y: number) => 196 - U * y;
const pts = (list: readonly (readonly [number, number])[]) => list.map(([x, y]) => `${X(x)},${Y(y).toFixed(1)}`).join(" ");
const text = { fontSize: 13 };

/** x ≥ 0, y ≥ 0, x + 3y ≤ 9 and 2x + y ≤ 8. What is left has the corners (0, 0), (4, 0), (3, 2) and (0, 3). */
export function HalfPlanePicture() {
  return (
    <svg
      viewBox="0 0 360 226"
      className="el-stage w-full max-w-md border border-border bg-surface"
      role="img"
      aria-label="The part of the plane that is left by the four limits. It has the corners (0, 0), (4, 0), (3, 2) and (0, 3). A dashed line, x + y = 5, touches it only at the corner (3, 2)."
      data-testid="half-plane-picture"
    >
      <polygon points={pts([[0, 0], [4, 0], [3, 2], [0, 3]])} style={{ fill: cssVar("area"), fillOpacity: 0.26 }} />
      <line x1={X(0)} x2={X(6.9)} y1={Y(0)} y2={Y(0)} stroke="var(--el-muted)" strokeWidth={1.5} />
      <line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(4.2)} stroke="var(--el-muted)" strokeWidth={1.5} />
      <line x1={X(0)} y1={Y(3)} x2={X(6.6)} y2={Y(0.8)} stroke={cssVar("input")} strokeWidth={3} />
      <line x1={X(1.95)} y1={Y(4.1)} x2={X(4)} y2={Y(0)} stroke={cssVar("output")} strokeWidth={3} />
      <line x1={X(0.9)} y1={Y(4.1)} x2={X(5)} y2={Y(0)} stroke={cssVar("secant")} strokeWidth={1.75} strokeDasharray="6 5" />
      <circle cx={X(3)} cy={Y(2)} r={6} fill={cssVar("secant")} stroke="var(--el-surface)" strokeWidth={1.5} />
      <text x={X(3) + 13} y={Y(2) - 8} {...text} fontWeight={600} style={{ fill: cssVar("secant") }}>
        (3, 2): x + y = 5
      </text>
      <text x={X(2.15) + 6} y={Y(3.8)} {...text} style={{ fill: cssVar("output") }}>
        2x + y = 8
      </text>
      <text x={X(5.05)} y={Y(1.32) + 37} {...text} textAnchor="start" style={{ fill: cssVar("input") }}>
        x + 3y = 9
      </text>
      {[1, 2, 3, 4, 5, 6].map((v) => (
        <text key={v} x={X(v)} y={Y(0) + 18} {...text} textAnchor="middle" style={{ fill: "var(--el-muted)" }}>
          {v}
        </text>
      ))}
      {[1, 2, 3].map((v) => (
        <text key={v} x={X(0) - 9} y={Y(v) + 5} {...text} textAnchor="end" style={{ fill: "var(--el-muted)" }}>
          {v}
        </text>
      ))}
    </svg>
  );
}
