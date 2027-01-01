import { cssVar } from "@/lib/palette";

const S = 24;
const [X0, Y0] = [34, 158];
const X = (x: number) => X0 + S * x;
const Y = (y: number) => Y0 - S * y;
/** The jet from height h with slope t = tan θ at the start, until it lands at x = end. */
function jet(h: number, t: number, end: number): string {
  return Array.from({ length: 61 }, (_, i) => {
    const x = (end * i) / 60;
    return `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(h + t * x - (x * x * (1 + t * t)) / 20).toFixed(1)}`;
  }).join("");
}

/** Two best jets: from the ground (45°, 10 m) and from a wall 2.2 m high (tan θ = 10/12, 12 m). A still picture, drawn on the server. */
export function WallPicture() {
  const text = { fontSize: 13, textAnchor: "middle" as const, style: { fill: "var(--el-muted)" } };
  return (
    <svg viewBox="0 0 360 190" className="el-stage w-full max-w-md border border-border bg-surface" role="img" aria-label="Two jets at the same speed. From the ground the best one starts at 45 degrees and lands 10 meters away. From a wall 2.2 meters high the best one starts at about 39.8 degrees and lands 12 meters away." data-testid="wall-picture">
      <line x1={10} x2={350} y1={Y0} y2={Y0} stroke="var(--el-muted)" strokeWidth={1.5} />
      <rect x={X0 - 9} y={Y(2.2)} width={9} height={2.2 * S} fill="var(--el-muted)" opacity={0.45} />
      <path d={jet(0, 1, 10)} fill="none" stroke={cssVar("curve")} strokeWidth={2} strokeDasharray="5 4" />
      <path d={jet(2.2, 10 / 12, 12)} fill="none" stroke={cssVar("input")} strokeWidth={3} />
      <circle cx={X(10)} cy={Y0} r={4.5} fill={cssVar("curve")} />
      <circle cx={X(12)} cy={Y0} r={5} fill={cssVar("output")} />
      <text x={X(10)} y={Y0 + 19} {...text}>
        10 m
      </text>
      <text x={X(12)} y={Y0 + 19} {...text}>
        12 m
      </text>
      <text x={X(5.4)} y={Y(4.75)} {...text}>
        from the wall: ≈ 39.8°
      </text>
      <text x={X(5)} y={Y(0.7)} {...text}>
        from the ground: 45°
      </text>
    </svg>
  );
}
