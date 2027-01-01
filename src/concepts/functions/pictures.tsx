// Still pictures for the Theory of the functions page, drawn on the server.

import { cssVar } from "@/lib/palette";

const label = { fontSize: 13, textAnchor: "middle" as const };
const muted = { fill: "var(--el-muted)" };
const STAGE = "el-stage w-full max-w-md border border-border bg-surface";
const line = (pts: readonly (readonly [number, number])[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** x² from 0 on, and √x: mirror images in the line y = x. */
export function MirrorPicture() {
  const S = 44;
  const X = (x: number) => 76 + S * x;
  const Y = (y: number) => 216 - S * y;
  const half = Array.from({ length: 41 }, (_, i) => (i / 40) * 2.1);
  return (
    <svg viewBox="0 0 360 236" className={STAGE} role="img" aria-label="The graph of x squared for x from 0 on, and the graph of the square root of x. Each is the mirror image of the other in the dashed line y = x. The point (2, 4) lands on (4, 2)." data-testid="mirror-picture">
      <line x1={X(0) - 10} x2={X(5.4)} y1={Y(0)} y2={Y(0)} stroke="var(--el-muted)" strokeWidth={1.5} />
      <line x1={X(0)} x2={X(0)} y1={Y(0) + 10} y2={Y(4.6)} stroke="var(--el-muted)" strokeWidth={1.5} />
      <line x1={X(0)} y1={Y(0)} x2={X(4.4)} y2={Y(4.4)} stroke="var(--el-muted)" strokeWidth={1.5} strokeDasharray="5 4" />
      <line x1={X(2)} y1={Y(4)} x2={X(4)} y2={Y(2)} stroke={cssVar("curve")} strokeWidth={1.25} strokeDasharray="3 4" />
      <path d={line(half.map((t) => [X(t), Y(t * t)]))} fill="none" stroke={cssVar("input")} strokeWidth={3} strokeLinecap="round" />
      <path d={line(half.map((t) => [X(t * t), Y(t)]))} fill="none" stroke={cssVar("output")} strokeWidth={3} strokeLinecap="round" />
      <circle cx={X(2)} cy={Y(4)} r={5} fill={cssVar("input")} />
      <circle cx={X(4)} cy={Y(2)} r={5} fill={cssVar("output")} />
      <text x={X(2) - 11} y={Y(4) + 5} {...label} textAnchor="end" style={{ fill: cssVar("input") }}>
        (2, 4)
      </text>
      <text x={X(4)} y={Y(2) + 21} {...label} style={{ fill: cssVar("output") }}>
        (4, 2)
      </text>
      <text x={X(1.3) - 12} y={Y(1.9)} {...label} textAnchor="end" style={{ fill: cssVar("input") }}>
        x²
      </text>
      <text x={X(2.6)} y={Y(1.6) + 22} {...label} style={{ fill: cssVar("output") }}>
        √x
      </text>
      <text x={X(4.4) + 8} y={Y(4.4) + 8} {...label} textAnchor="start" style={muted}>
        y = x
      </text>
    </svg>
  );
}

/** What you pay for an order, delivery included: $5 more below $50, and nothing extra from $50 on. */
export function PayPicture() {
  const X = (x: number) => 56 + 9.2 * (x - 30);
  const Y = (y: number) => 176 - 4.6 * (y - 30);
  return (
    <svg viewBox="0 0 360 204" className={STAGE} role="img" aria-label="What you pay against the price of the order, from $30 to $60. Up to $50 the line lies $5 higher. At $50 it drops from an open dot at $55 to a filled dot at $50. Orders of $45 and of $50 both cost $50." data-testid="pay-picture">
      <line x1={X(30)} x2={X(61)} y1={Y(30)} y2={Y(30)} stroke="var(--el-muted)" strokeWidth={1.5} />
      <line x1={X(30)} x2={X(30)} y1={Y(30)} y2={Y(64)} stroke="var(--el-muted)" strokeWidth={1.5} />
      <line x1={X(30)} x2={X(50)} y1={Y(50)} y2={Y(50)} stroke={cssVar("slope")} strokeWidth={2} strokeDasharray="5 4" />
      <line x1={X(30)} y1={Y(35)} x2={X(50)} y2={Y(55)} stroke={cssVar("curve")} strokeWidth={3} />
      <line x1={X(50)} y1={Y(50)} x2={X(60)} y2={Y(60)} stroke={cssVar("curve")} strokeWidth={3} strokeLinecap="round" />
      <circle cx={X(50)} cy={Y(55)} r={5} fill="var(--el-surface)" stroke={cssVar("curve")} strokeWidth={2.5} />
      <circle cx={X(45)} cy={Y(50)} r={5} fill={cssVar("slope")} />
      <circle cx={X(50)} cy={Y(50)} r={5} fill={cssVar("slope")} />
      <text x={X(38)} y={Y(58)} {...label} style={{ fill: cssVar("slope") }}>
        order $45 or $50,
      </text>
      <text x={X(38)} y={Y(58) + 17} {...label} style={{ fill: cssVar("slope") }}>
        pay $50
      </text>
      <text x={X(30) - 7} y={Y(50) + 5} {...label} textAnchor="end" style={muted}>
        $50
      </text>
      {[30, 40, 50, 60].map((v) => (
        <text key={v} x={X(v)} y={Y(30) + 19} {...label} style={muted}>
          ${v}
        </text>
      ))}
    </svg>
  );
}

/** −1/(x + 1) three times: 1 → −1/2 → −2 → 1. */
export function RoundPicture() {
  const X = (x: number) => 236 + 82 * x;
  const y0 = 92;
  /** A hop from a to b, `h` pixels high, with an arrowhead in the middle. Both hops to the left go over the line, the way back under it. */
  const hop = (a: number, b: number, h: number) => {
    const [p, q] = [X(a), X(b)];
    const [m, top, s] = [(p + q) / 2, y0 - h, Math.sign(q - p)];
    return (
      <g key={`${a}`}>
        <path d={`M${p} ${y0}Q${m} ${y0 - 2 * h} ${q} ${y0}`} fill="none" stroke={cssVar("input")} strokeWidth={2.5} />
        <path d={`M${m + 7 * s} ${top}l${-12 * s} -6v12Z`} fill={cssVar("input")} />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 360 172" className={STAGE} role="img" aria-label="A number line with three hops: from 1 to −1/2, from there to −2, and from −2 back to 1." data-testid="round-picture">
      <line x1={14} x2={346} y1={y0} y2={y0} stroke="var(--el-muted)" strokeWidth={1.5} />
      {hop(1, -0.5, 46)}
      {hop(-0.5, -2, 46)}
      {hop(-2, 1, -46)}
      {[-2, -1, 0, 1].map((v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={y0 - 5} y2={y0 + 5} stroke="var(--el-muted)" strokeWidth={1.5} />
          <text x={X(v) + (v === -2 ? -12 : v === 1 ? 10 : 0)} y={y0 + 21} {...label} style={muted}>
            {String(v).replace("-", "−")}
          </text>
        </g>
      ))}
      {[1, -0.5, -2].map((v) => (
        <circle key={v} cx={X(v)} cy={y0} r={5.5} fill={cssVar("input")} />
      ))}
      <text x={X(-0.5)} y={y0 + 21} {...label} style={{ fill: cssVar("input") }}>
        −1/2
      </text>
    </svg>
  );
}
