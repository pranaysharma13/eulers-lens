// A still picture for the aside of the page on sequences, drawn on the server.

import { cssVar, type PaletteName } from "@/lib/palette";

const U = 20;
const [LEFT, BASE] = [64, 222];
/** Border k runs from 1 + 2 + … + (k − 1) to 1 + 2 + … + k. */
const RINGS: readonly { from: number; to: number; color: PaletteName }[] = [
  { from: 0, to: 1, color: "curve" },
  { from: 1, to: 3, color: "input" },
  { from: 3, to: 6, color: "output" },
  { from: 6, to: 10, color: "area" },
];
const ringOf = (v: number) => RINGS.find((r) => v < r.to)!;

export function CubesPicture() {
  const cells = Array.from({ length: 100 }, (_, i) => [i % 10, Math.floor(i / 10)] as const);
  return (
    <svg
      viewBox="0 0 360 252"
      className="el-stage w-full max-w-md border border-border bg-surface"
      role="img"
      aria-label="A square of 10 by 10 blocks, split into a corner of 1 block and three borders of 8, 27 and 64 blocks. The borders are 2, 3 and 4 blocks thick."
      data-testid="cubes-picture"
    >
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={LEFT + x * U + 0.75} y={BASE - (y + 1) * U + 0.75} width={U - 1.5} height={U - 1.5} rx={2} fill={cssVar(ringOf(Math.max(x, y)).color)} fillOpacity={0.5} />
      ))}
      {RINGS.map((r, i) => {
        const mid = ((r.from + r.to) / 2) * U;
        return (
          <text key={r.to} x={LEFT + mid} y={BASE - mid + 5} fontSize={15} fontWeight={700} textAnchor="middle" paintOrder="stroke" stroke="var(--el-surface)" strokeWidth={4} strokeLinejoin="round" style={{ fill: "var(--el-fg)" }}>
            {(i + 1) ** 3}
          </text>
        );
      })}
      {RINGS.map((r, i) => (
        <text key={r.to} x={LEFT + ((r.from + r.to) / 2) * U} y={BASE + 18} fontSize={13} textAnchor="middle" style={{ fill: "var(--el-muted)" }}>
          {i + 1}
        </text>
      ))}
      <text x={LEFT + 10 * U + 10} y={BASE - 5 * U + 5} fontSize={13} style={{ fill: "var(--el-muted)" }}>
        10 × 10
      </text>
    </svg>
  );
}
