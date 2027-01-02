// A still picture for the aside of the page on exponential growth, drawn on the server.

import { cssVar } from "@/lib/palette";

const X = (x: number) => 104 + 52 * x;
const Y = (y: number) => 216 - 10.4 * y;
const line = (f: (x: number) => number, from: number, to: number) =>
  Array.from({ length: 81 }, (_, i) => from + ((to - from) * i) / 80)
    .map((x, i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`)
    .join("");
const text = { fontSize: 14, fontWeight: 600 };
/** Where the two curves meet to the left of 0, rounded. */
const THIRD = -0.7667;

export function ThirdAnswerPicture() {
  return (
    <svg
      viewBox="0 0 360 248"
      className="el-stage w-full max-w-md border border-border bg-surface"
      role="img"
      aria-label="The curves of 2 to the power x and x squared. They meet at 2 and at 4, and once more to the left of 0, at about −0.7667."
      data-testid="third-answer-picture"
    >
      <line x1={X(-1.8)} x2={X(4.7)} y1={Y(0)} y2={Y(0)} stroke="var(--el-muted)" strokeWidth={1.25} />
      <line x1={X(0)} x2={X(0)} y1={Y(18.6)} y2={Y(0) + 5} stroke="var(--el-muted)" strokeWidth={1.25} />
      <path d={line((x) => x * x, -1.75, 4.3)} fill="none" stroke={cssVar("input")} strokeWidth={2.75} strokeLinecap="round" />
      <path d={line((x) => 2 ** x, -1.75, 4.2)} fill="none" stroke={cssVar("output")} strokeWidth={2.75} strokeLinecap="round" />
      {[2, 4].map((v) => (
        <g key={v}>
          <circle cx={X(v)} cy={Y(v * v)} r={5} stroke="var(--el-surface)" strokeWidth={1.5} style={{ fill: "var(--el-fg)" }} />
          <line x1={X(v)} x2={X(v)} y1={Y(v * v) + 7} y2={Y(0)} stroke="var(--el-muted)" strokeWidth={1.25} strokeDasharray="3 4" />
          <text x={X(v)} y={Y(0) + 20} {...text} textAnchor="middle" style={{ fill: "var(--el-fg)" }}>
            {v}
          </text>
        </g>
      ))}
      <circle cx={X(THIRD)} cy={Y(THIRD * THIRD)} r={5.5} stroke="var(--el-surface)" strokeWidth={1.5} style={{ fill: cssVar("secant") }} />
      <text x={X(THIRD)} y={Y(0) + 20} {...text} textAnchor="middle" style={{ fill: cssVar("secant") }}>
        ≈ −0.7667
      </text>
      <text x={X(-1.62)} y={Y(4.6)} {...text} textAnchor="middle" style={{ fill: cssVar("input") }}>
        x²
      </text>
      <text x={X(1.15)} y={Y(4)} {...text} textAnchor="middle" style={{ fill: cssVar("output") }}>
        2ˣ
      </text>
    </svg>
  );
}
