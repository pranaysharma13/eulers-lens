// A still picture for the aside of the page on parabolas, drawn on the server.

import { cssVar } from "@/lib/palette";

const U = 34;
const X = (x: number) => 180 + U * x;
const Y = (y: number) => 196 - U * y;
const TOP = 5.3;
const RAYS = [-4, -3, -2, 2, 3, 4] as const;

/** The dish y = x²/4. Rays from straight above hit it and go on to (0, 1). */
export function DishPicture() {
  const dish = Array.from({ length: 61 }, (_, i) => -4.35 + (8.7 * i) / 60).map((x, i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y((x * x) / 4).toFixed(1)}`);
  return (
    <svg
      viewBox="0 0 360 214"
      className="el-stage w-full max-w-md border border-border bg-surface"
      role="img"
      aria-label="A dish with the shape y = x²/4. Six rays come straight down, hit the dish and go on to the point (0, 1). All six ways are equally long."
      data-testid="dish-picture"
    >
      {RAYS.map((x) => {
        const y = (x * x) / 4;
        return (
          <g key={x}>
            <line x1={X(x)} x2={X(x)} y1={Y(TOP)} y2={Y(y)} stroke={cssVar("input")} strokeWidth={2} />
            <path d={`M${X(x)} ${Y(y + (TOP - y) / 2) + 5}l-4.5 -9h9Z`} fill={cssVar("input")} />
            <line x1={X(x)} y1={Y(y)} x2={X(0)} y2={Y(1)} stroke={cssVar("output")} strokeWidth={2} />
          </g>
        );
      })}
      <path d={dish.join("")} fill="none" stroke={cssVar("curve")} strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={X(0)} cy={Y(1)} r={6} fill={cssVar("secant")} stroke="var(--el-surface)" strokeWidth={1.5} />
      <text x={X(0)} y={Y(1) - 13} fontSize={13} fontWeight={600} textAnchor="middle" style={{ fill: cssVar("secant") }}>
        (0, 1)
      </text>
    </svg>
  );
}
