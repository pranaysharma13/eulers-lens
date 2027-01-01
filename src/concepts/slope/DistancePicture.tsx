// A still picture for the method "How far is a point from a line?", drawn on the server.

import { cssVar } from "@/lib/palette";

const U = 46;
const X = (x: number) => 66 + U * x;
const Y = (y: number) => 166 - U * y;
const text = { fontSize: 13 };

/** The line y = 2x, the point (5, 0), and the shortest way between them, which meets the line at (1, 2). */
export function DistancePicture() {
  // The little square at (1, 2): one side back along y = 2x, one along the shortest way.
  const s = 0.26;
  const [a, b] = [1 / Math.sqrt(5), 2 / Math.sqrt(5)];
  const corner = [
    [1 - a * s, 2 - b * s],
    [1 - a * s + b * s, 2 - b * s - a * s],
    [1 + b * s, 2 - a * s],
  ] as const;
  return (
    <svg
      viewBox="0 0 360 200"
      className="el-stage w-full max-w-md border border-border bg-surface"
      role="img"
      aria-label="The line y = 2x and the point (5, 0). A dashed line with slope −1/2 leads from the point to the line and meets it at a right angle at (1, 2). Its length is 2 times the square root of 5."
      data-testid="distance-picture"
    >
      <line x1={X(-0.9)} x2={X(5.9)} y1={Y(0)} y2={Y(0)} stroke="var(--el-muted)" strokeWidth={1.5} />
      <line x1={X(0)} x2={X(0)} y1={Y(-0.5)} y2={Y(3.3)} stroke="var(--el-muted)" strokeWidth={1.5} />
      <line x1={X(-0.25)} y1={Y(-0.5)} x2={X(1.6)} y2={Y(3.2)} stroke={cssVar("slope")} strokeWidth={3} strokeLinecap="round" />
      <line x1={X(1)} y1={Y(2)} x2={X(5)} y2={Y(0)} stroke={cssVar("secant")} strokeWidth={3} strokeDasharray="6 5" />
      <polyline points={corner.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")} fill="none" stroke="var(--el-muted)" strokeWidth={1.5} />
      <circle cx={X(1)} cy={Y(2)} r={5} fill={cssVar("point")} stroke="var(--el-surface)" strokeWidth={1.5} />
      <circle cx={X(5)} cy={Y(0)} r={5} fill={cssVar("point")} stroke="var(--el-surface)" strokeWidth={1.5} />
      <text x={X(1.6) + 8} y={Y(3.1)} {...text} style={{ fill: cssVar("slope") }}>
        y = 2x, slope 2
      </text>
      <text x={X(1) + 10} y={Y(2) - 7} {...text} style={{ fill: "var(--el-fg)" }}>
        (1, 2)
      </text>
      <text x={X(3) + 10} y={Y(1) - 11} {...text} fontWeight={600} style={{ fill: cssVar("secant") }}>
        2√5
      </text>
      <text x={X(2.1) - 8} y={Y(0.72)} {...text} textAnchor="middle" style={{ fill: cssVar("secant") }}>
        slope −1/2
      </text>
      <text x={X(5)} y={Y(0) + 21} {...text} textAnchor="middle" style={{ fill: "var(--el-fg)" }}>
        (5, 0)
      </text>
    </svg>
  );
}
