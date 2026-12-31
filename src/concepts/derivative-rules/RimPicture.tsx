import { cssVar } from "@/lib/palette";

/** A disk with a thin rim, and the rim unrolled into a strip. A still picture, drawn on the server. */
export function RimPicture() {
  const [r, h] = [58, 7];
  const [cx, cy] = [78, 78];
  const text = { fontSize: 13, textAnchor: "middle" as const, style: { fill: "var(--el-muted)" } };
  // The strip is 2πr long, drawn to the same scale and cut to fit with a break in the middle.
  const [x0, x1] = [176, 344];
  return (
    <svg viewBox="0 0 360 170" className="el-stage w-full max-w-md border border-border bg-surface" role="img" aria-label="A disk of radius r with a thin rim of width h around it. Unrolled, the rim is a strip about 2πr long and h wide." data-testid="rim-picture">
      <circle cx={cx} cy={cy} r={r + h / 2} fill="none" stroke={cssVar("input")} strokeWidth={h} />
      <circle cx={cx} cy={cy} r={r} fill={`color-mix(in srgb, ${cssVar("curve")} 12%, var(--el-surface))`} stroke={cssVar("curve")} strokeWidth={1.5} />
      <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke={cssVar("point")} strokeWidth={1.75} />
      <text x={cx + r / 2} y={cy - 7} {...text}>
        r
      </text>
      <text x={cx} y={cy + r + h + 18} {...text}>
        rim, h wide
      </text>
      <rect x={x0} y={cy - h / 2} width={x1 - x0} height={h} fill={cssVar("input")} />
      <path d={`M${(x0 + x1) / 2 - 7} ${cy + 9}l6 -18h8l-6 18z`} fill="var(--el-surface)" />
      <path d={`M${(x0 + x1) / 2 - 7} ${cy + 9}l6 -18m8 0l-6 18`} fill="none" stroke="var(--el-muted)" strokeWidth={1.25} />
      <text x={(x0 + x1) / 2} y={cy - 18} {...text}>
        unrolled: about 2πr long
      </text>
      <text x={(x0 + x1) / 2} y={cy + 25} {...text}>
        area about 2πr · h
      </text>
    </svg>
  );
}
