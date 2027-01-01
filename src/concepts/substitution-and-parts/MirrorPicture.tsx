import { cssVar } from "@/lib/palette";

const X = (x: number) => 40 + 46 * x;
const Y = (y: number) => 150 - 110 * y;
const f = (x: number) => 1 / (1 + 2 ** (3 - x));
const line = (g: (x: number) => number) => Array.from({ length: 61 }, (_, i) => `${i ? "L" : "M"}${X(i / 10).toFixed(1)} ${Y(g(i / 10)).toFixed(1)}`).join("");

/** 1/(1 + 2^(3 − x)) and its mirror image in a 6-by-1 box. A still picture, drawn on the server. */
export function MirrorPicture() {
  const text = { fontSize: 13, textAnchor: "middle" as const, style: { fill: "var(--el-muted)" } };
  return (
    <svg viewBox="0 0 360 184" className="el-stage w-full max-w-md border border-border bg-surface" role="img" aria-label="An S-shaped curve rises through a box 6 wide and 1 tall. Its mirror image falls. The part under the first curve and the part above it have the same size, so each is half of the box." data-testid="mirror-picture">
      <path d={`${line(f)}L${X(6)} ${Y(0)}L${X(0)} ${Y(0)}Z`} fill={cssVar("area")} opacity={0.25} />
      <rect x={X(0)} y={Y(1)} width={X(6) - X(0)} height={Y(0) - Y(1)} fill="none" stroke="var(--el-muted)" strokeWidth={1.5} strokeDasharray="5 4" />
      <path d={line(f)} fill="none" stroke={cssVar("area")} strokeWidth={3} />
      <path d={line((x) => f(6 - x))} fill="none" stroke={cssVar("output")} strokeWidth={2} strokeDasharray="6 5" />
      <circle cx={X(3)} cy={Y(0.5)} r={4.5} fill={cssVar("point")} />
      <text x={X(3)} y={Y(0.14)} {...text}>
        half the box
      </text>
      <text x={X(0) - 14} y={Y(1) + 5} {...text}>
        1
      </text>
      {[0, 3, 6].map((v) => (
        <text key={v} x={X(v)} y={Y(0) + 19} {...text}>
          {v}
        </text>
      ))}
    </svg>
  );
}
