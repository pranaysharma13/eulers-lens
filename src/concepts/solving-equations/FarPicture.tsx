// A still picture for the aside of the page on solving equations, drawn on the server.

import { cssVar } from "@/lib/palette";

const SIDE = 136;
const TOP = 34;
const text = { fontSize: 13, textAnchor: "middle" as const };
const muted = { fill: "var(--el-muted)" };

/** x² and 12x − 11 for x from 0 to `wide`, and heights from 0 to wide². */
function Window({ left, wide, title, marks }: { left: number; wide: number; title: string; marks: readonly number[] }) {
  const X = (x: number) => left + (SIDE * x) / wide;
  const Y = (y: number) => TOP + SIDE - (SIDE * y) / (wide * wide);
  const curve = Array.from({ length: 49 }, (_, i) => (i / 48) * wide).map((x, i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(x * x).toFixed(1)}`);
  // The line from the axis to where it leaves the window, at the top or on the right.
  const start = 11 / 12;
  const end = Math.min(wide, (wide * wide + 11) / 12);
  return (
    <g>
      <text x={left + SIDE / 2} y={21} {...text} style={muted}>
        {title}
      </text>
      <rect x={left} y={TOP} width={SIDE} height={SIDE} rx={4} fill="none" stroke="var(--el-border)" strokeWidth={1.5} />
      <path d={curve.join("")} fill="none" stroke={cssVar("area")} strokeWidth={3} strokeLinecap="round" />
      <line x1={X(start)} y1={Y(0)} x2={X(end)} y2={Y(12 * end - 11)} stroke={cssVar("output")} strokeWidth={3} strokeLinecap="round" />
      {marks.map((v) => (
        <g key={v}>
          <circle cx={X(v)} cy={Y(v * v)} r={5} fill={cssVar("input")} stroke="var(--el-surface)" strokeWidth={1.5} />
          <text x={X(v)} y={TOP + SIDE + 19} {...text} fontWeight={600} style={{ fill: cssVar("input") }}>
            {v}
          </text>
        </g>
      ))}
    </g>
  );
}

export function FarPicture() {
  return (
    <svg
      viewBox="0 0 360 200"
      className="el-stage w-full max-w-md border border-border bg-surface"
      role="img"
      aria-label="Two windows on the same graphs, x squared and 12x − 11. On the left, for x from 0 to 3, they cross once, at 1. On the right, for x from 0 to 12, they also cross at 11."
      data-testid="far-picture"
    >
      <Window left={26} wide={3} title="x from 0 to 3" marks={[1]} />
      <Window left={198} wide={12} title="x from 0 to 12" marks={[1, 11]} />
      <text x={128} y={118} {...text} style={{ fill: cssVar("area") }}>
        x²
      </text>
      <text x={62} y={62} {...text} style={{ fill: cssVar("output") }}>
        12x − 11
      </text>
      <text x={296} y={138} {...text} style={{ fill: cssVar("area") }}>
        x²
      </text>
      <text x={238} y={82} {...text} style={{ fill: cssVar("output") }}>
        12x − 11
      </text>
    </svg>
  );
}
