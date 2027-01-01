import { cssVar } from "@/lib/palette";

const S = 32;
const X = (x: number) => 180 + S * x;
const Y = (y: number) => 164 - S * y;

/** The line from −4 to 4 and above it the graph of |x|, a V with its tip at 0. A still picture, drawn on the server. */
export function FoldPicture() {
  const text = { fontSize: 13, textAnchor: "middle" as const };
  return (
    <svg viewBox="0 0 360 192" className="el-stage w-full max-w-md border border-border bg-surface" role="img" aria-label="The number line from −4 to 4. Above it is the graph of the absolute value, a V with its tip at 0. At −3 and at 3 it has the same height, 3." data-testid="fold-picture">
      {[-1, 1].map((s) => (
        <g key={s} stroke={cssVar(s < 0 ? "output" : "input")} strokeLinecap="round">
          <line x1={X(0)} y1={Y(0)} x2={X(4.4 * s)} y2={Y(4.4)} strokeWidth={3.5} />
          <line x1={X(0)} y1={Y(0)} x2={X(4.6 * s)} y2={Y(0)} strokeWidth={3.5} />
          <line x1={X(3 * s)} y1={Y(0)} x2={X(3 * s)} y2={Y(3)} stroke="var(--el-muted)" strokeWidth={1.5} strokeDasharray="5 4" />
        </g>
      ))}
      <line x1={X(-3)} y1={Y(3)} x2={X(3)} y2={Y(3)} stroke="var(--el-muted)" strokeWidth={1.5} strokeDasharray="5 4" />
      <circle cx={X(-3)} cy={Y(3)} r={5} fill={cssVar("output")} />
      <circle cx={X(3)} cy={Y(3)} r={5} fill={cssVar("input")} />
      <text x={X(0)} y={Y(3) - 9} {...text} style={{ fill: "var(--el-fg)" }}>
        both are 3 away from 0
      </text>
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => (
        <text key={v} x={X(v)} y={Y(0) + 19} {...text} style={{ fill: "var(--el-muted)" }}>
          {String(v).replace("-", "−")}
        </text>
      ))}
    </svg>
  );
}
