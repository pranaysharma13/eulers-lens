import { cssVar } from "@/lib/palette";

const S = 160;
const X = (x: number) => 20 + S * x;

/** How often 3/4 fits into 2: two whole pieces, and a half that is 2/3 of a piece. A still picture, drawn on the server. */
export function FitPicture() {
  const text = { fontSize: 14, textAnchor: "middle" as const };
  const box = (from: number, to: number, label: string, rest = false) => (
    <g>
      <rect x={X(from) + 1} y={34} width={S * (to - from) - 2} height={34} fill={cssVar(rest ? "output" : "input")} fillOpacity={0.28} stroke={cssVar(rest ? "output" : "input")} strokeWidth={2} strokeDasharray={rest ? "5 4" : undefined} />
      <text x={X((from + to) / 2)} y={56} {...text} style={{ fill: "var(--el-fg)" }}>
        {label}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 360 116" className="el-stage w-full max-w-md border border-border bg-surface" role="img" aria-label="The line from 0 to 2, filled with pieces of length 3/4. Two whole pieces fit. The 1/2 that is left over is 2/3 of a piece." data-testid="fit-picture">
      {box(0, 0.75, "3/4")}
      {box(0.75, 1.5, "3/4")}
      {box(1.5, 2, "1/2", true)}
      <text x={X(1.75)} y={22} {...text} fontSize={13} style={{ fill: cssVar("output") }}>
        2/3 of a piece
      </text>
      <line x1={X(0)} x2={X(2)} y1={80} y2={80} stroke="var(--el-muted)" strokeWidth={1.5} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={X(i / 4)} x2={X(i / 4)} y1={80 - (i % 4 ? 4 : 7)} y2={80 + (i % 4 ? 4 : 7)} stroke="var(--el-muted)" strokeWidth={1.5} />
      ))}
      {[0, 1, 2].map((v) => (
        <text key={v} x={X(v)} y={104} {...text} fontSize={13} style={{ fill: "var(--el-muted)" }}>
          {v}
        </text>
      ))}
    </svg>
  );
}
