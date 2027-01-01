// A still picture for the aside of the page on moving graphs, drawn on the server.

import { cssVar, type PaletteName } from "@/lib/palette";

const SIDE = 136;
const text = { fontSize: 13, textAnchor: "middle" as const };

/** The curve y = a·x² in a window that is `wide` across and just as high, with the tip near the bottom. */
function Window({ left, a, wide, name, color }: { left: number; a: number; wide: number; name: string; color: PaletteName }) {
  const u = SIDE / wide;
  const [cx, base] = [left + SIDE / 2, 40 + SIDE - 14];
  const reach = Math.sqrt((SIDE - 24) / u / a);
  const d = Array.from({ length: 61 }, (_, i) => -reach + (i / 30) * reach).map((x, i) => `${i ? "L" : "M"}${(cx + u * x).toFixed(1)} ${(base - u * a * x * x).toFixed(1)}`);
  return (
    <g>
      <text x={cx} y={26} {...text} fontWeight={600} style={{ fill: cssVar(color) }}>
        {name}
      </text>
      <rect x={left} y={40} width={SIDE} height={SIDE} rx={6} fill="none" stroke="var(--el-border)" strokeWidth={1.5} />
      <line x1={left + 6} x2={left + SIDE - 6} y1={base} y2={base} stroke="var(--el-muted)" strokeWidth={1.25} />
      <path d={d.join("")} fill="none" stroke={cssVar(color)} strokeWidth={3} strokeLinecap="round" />
      <text x={cx} y={40 + SIDE + 20} {...text} style={{ fill: "var(--el-muted)" }}>
        {`${wide} units wide`}
      </text>
    </g>
  );
}

export function ZoomPicture() {
  return (
    <svg
      viewBox="0 0 360 208"
      className="el-stage w-full max-w-md border border-border bg-surface"
      role="img"
      aria-label="Two windows side by side. On the left is x squared in a window 6 units wide, on the right 4 x squared in a window 1.5 units wide. The two curves look exactly the same."
      data-testid="zoom-picture"
    >
      <Window left={28} a={1} wide={6} name="y = x²" color="input" />
      <Window left={196} a={4} wide={1.5} name="y = 4x²" color="output" />
    </svg>
  );
}
