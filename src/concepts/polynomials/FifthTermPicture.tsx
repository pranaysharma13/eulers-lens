// A still picture for the aside of the page on polynomials, drawn on the server.

import { cssVar, type PaletteName } from "@/lib/palette";

const X = (x: number) => 34 + 58 * (x - 0.2);
const Y = (y: number) => 222 - 11.6 * y;
const line = (f: (x: number) => number, to: number) =>
  Array.from({ length: 61 }, (_, i) => 0.4 + ((to - 0.4) * i) / 60)
    .map((x, i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`)
    .join("");
const doubling = (x: number) => 2 ** (x - 1);
const cubic = (x: number) => (x * x * x - 3 * x * x + 8 * x) / 6;
const text = { fontSize: 14 };

function Dot({ x, y, color }: { x: number; y: number; color?: PaletteName }) {
  return <circle cx={X(x)} cy={Y(y)} r={5} stroke="var(--el-surface)" strokeWidth={1.5} style={{ fill: color ? cssVar(color) : "var(--el-fg)" }} />;
}

export function FifthTermPicture() {
  return (
    <svg
      viewBox="0 0 360 252"
      className="el-stage w-full max-w-md border border-border bg-surface"
      role="img"
      aria-label="Two curves through the points 1, 2, 4 and 8. They part after the fourth point: the doubling curve goes to 16, the cubic goes to 15."
      data-testid="fifth-term-picture"
    >
      <line x1={X(0.3)} x2={X(5.5)} y1={Y(0)} y2={Y(0)} stroke="var(--el-muted)" strokeWidth={1.25} />
      {[1, 2, 3, 4, 5].map((n) => (
        <text key={n} x={X(n)} y={Y(0) + 19} {...text} fontSize={12} textAnchor="middle" style={{ fill: "var(--el-muted)" }}>
          {n}
        </text>
      ))}
      <path d={line(doubling, 5.12)} fill="none" stroke={cssVar("input")} strokeWidth={2.25} strokeDasharray="6 5" />
      <path d={line(cubic, 5.15)} fill="none" stroke={cssVar("output")} strokeWidth={3} strokeLinecap="round" />
      {[1, 2, 4, 8].map((v, i) => (
        <g key={v}>
          <Dot x={i + 1} y={v} />
          <text x={X(i + 1) - 8} y={Y(v) - 10} {...text} textAnchor="middle" style={{ fill: "var(--el-fg)" }}>
            {v}
          </text>
        </g>
      ))}
      <Dot x={5} y={16} color="input" />
      <Dot x={5} y={15} color="output" />
      <text x={X(5) - 12} y={Y(16) + 1} {...text} fontWeight={600} textAnchor="end" style={{ fill: cssVar("input") }}>
        16
      </text>
      <text x={X(5) + 11} y={Y(15) + 9} {...text} fontWeight={600} style={{ fill: cssVar("output") }}>
        15
      </text>
      <line x1={46} x2={68} y1={38} y2={38} stroke={cssVar("input")} strokeWidth={2.25} strokeDasharray="6 5" />
      <text x={76} y={43} {...text} style={{ fill: cssVar("input") }}>
        doubling
      </text>
      <line x1={46} x2={68} y1={62} y2={62} stroke={cssVar("output")} strokeWidth={3} />
      <text x={76} y={67} {...text} style={{ fill: cssVar("output") }}>
        x³/6 − x²/2 + 4x/3
      </text>
    </svg>
  );
}
