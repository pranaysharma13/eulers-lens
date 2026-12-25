"use client";

import type { MouseEvent, ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { choose } from "@/lib/math/exact";
import { cssVar, type PaletteName } from "@/lib/palette";
import { dotsPath, type Pt } from "@/lib/svg";
import { bandOf, chanceBetween, chanceOf, exactShare, expectedText, flipAt, flipsText, headsText, heightsOf, landed, meanText, percentText, runOf, sdOf, sdText, seqText, type BinControl, type BinState } from "./math";

type Props = ConceptViewProps<BinState, BinControl>;

const AXIS = "var(--mafs-origin-color)";

function Caption({ f, line = 0, color, children }: { f: PixelFrame; line?: number; color?: PaletteName; children: ReactNode }) {
  return (
    <text x={(f.left + f.right) / 2} y={f.top + 16 + line * 18} fontSize={14} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: color ? cssVar(color) : "var(--el-fg)" }} data-testid={`bin-caption-${line}`}>
      {children}
    </text>
  );
}

/** Turns a click into the nearest of the slots 0 … n, for pictures that only use the horizontal place. The slider does the same for the keyboard. */
function slotAt(e: MouseEvent<SVGGElement>, x0: number, dx: number, n: number): number | null {
  const m = e.currentTarget.ownerSVGElement?.getScreenCTM();
  if (!m) return null;
  const x = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x;
  return Math.min(n, Math.max(0, Math.round((x - x0) / dx)));
}

/** Every peg shows how many paths lead to it. */
function Paths({ state, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const { n, k, seq } = state;
  const top = f.top + 50;
  const foot = 62;
  const dy = Math.min((f.bottom - foot - top) / n, 96);
  const dx = Math.min((f.width - 70) / (n + 0.6), 96, dy * 1.5);
  const y0 = top + (f.bottom - foot - top - dy * n) / 2;
  const cx = (f.left + f.right) / 2;
  const at = (row: number, heads: number): Pt => [cx + (heads - row / 2) * dx, y0 + row * dy];
  const r = Math.min(20, dy * 0.4, dx * 0.38);
  const live = isEnabled("slot");
  const rows = Array.from({ length: n + 1 }, (_, row) => row);
  const edges = rows.slice(0, n).flatMap((row) => Array.from({ length: row + 1 }, (_, h) => [at(row, h), at(row + 1, h), at(row + 1, h + 1)] as const));
  const way = rows.map((row) => at(row, Array.from({ length: row }, (_, i) => flipAt(seq, n, i)).reduce<number>((a, b) => a + b, 0)));
  const total = 2 ** n;
  const count = Number(choose(n, k));
  return (
    <g>
      <Caption f={f}>
        {count} of {total} paths {count === 1 ? "ends" : "end"} at {headsText(k)}
      </Caption>
      <g pointerEvents="none">
        <text x={f.left + 12} y={f.top + 48} fontSize={13} dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
          ← tails
        </text>
        <text x={f.right - 12} y={f.top + 48} fontSize={13} textAnchor="end" dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
          heads →
        </text>
        <path d={edges.map(([a, b, c]) => `M${b[0]} ${b[1]}L${a[0]} ${a[1]}L${c[0]} ${c[1]}`).join("")} style={{ fill: "none", stroke: "var(--el-border)", strokeWidth: 2 }} />
        <path d={way.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")} style={{ fill: "none", stroke: cssVar("area"), strokeWidth: 4.5, strokeLinejoin: "round" }} data-testid="bin-way" data-seq={seqText(seq, n)} />
      </g>
      {rows.map((row) =>
        Array.from({ length: row + 1 }, (_, h) => {
          const [x, y] = at(row, h);
          const slot = row === n;
          const chosen = slot && h === k;
          return (
            <g key={`${row}-${h}`} data-peg={`${row}-${h}`} style={slot && live ? { cursor: "pointer" } : undefined} pointerEvents={slot && live ? undefined : "none"} onClick={slot && live ? () => update({ k: h }) : undefined}>
              {slot && live && <rect x={x - dx / 2} y={y - dy / 2} width={dx} height={dy / 2 + 40} fill="transparent" />}
              <circle cx={x} cy={y} r={r} style={{ fill: "var(--el-surface)", stroke: chosen ? cssVar("area") : "var(--el-muted)", strokeWidth: chosen ? 3 : 1.25 }} />
              {chosen && <circle cx={x} cy={y} r={r} style={{ fill: cssVar("area"), fillOpacity: 0.2 }} />}
              <text x={x} y={y + 0.5} fontSize={Math.min(17, r * 1.15)} fontWeight={chosen ? 700 : 400} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }}>
                {String(choose(row, h))}
              </text>
              {slot && (
                <text x={x} y={y + r + 14} fontSize={14} fontWeight={chosen ? 700 : 400} textAnchor="middle" dominantBaseline="central" style={{ fill: chosen ? cssVar("area") : AXIS }}>
                  {h}
                </text>
              )}
            </g>
          );
        }),
      )}
      <text x={cx} y={at(n, 0)[1] + r + 31} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-muted)" }} pointerEvents="none">
        number of heads
      </text>
    </g>
  );
}

/** Pegs on top; under them a slot for each number of heads, filling up like a bar chart. */
function Balls({ state, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const { n, k, p20, seed, balls } = state;
  const dx = Math.min((f.width - 12) / (n + 1), 64);
  const cx = (f.left + f.right) / 2;
  const slotX = (h: number) => cx + (h - n / 2) * dx;
  const pegTop = f.top + 38;
  const pegBottom = f.top + f.height * 0.5;
  const dy = (pegBottom - pegTop) / Math.max(1, n - 1);
  const base = f.bottom - 38;
  const top = pegBottom + 20;
  const counts = landed(state);
  const expect = heightsOf(n, p20).map((v) => v * balls);
  const max = Math.max(4, 1.05 * Math.max(...counts, ...(state.expected ? expect : [])));
  const H = (v: number) => (v / max) * (base - top);
  const pegs = Array.from({ length: n }, (_, row) => Array.from({ length: row + 1 }, (_, h): Pt => [cx + (h - row / 2) * dx, pegTop + row * dy])).flat();
  const last = state.trace && balls > 0 ? runOf(seed, n, p20)[balls - 1] : null;
  const lastWay: Pt[] = [];
  if (last !== null) {
    let h = 0;
    for (let row = 0; row < n; row++) {
      lastWay.push([cx + (h - row / 2) * dx, pegTop + row * dy - 5]);
      h += flipAt(last, n, row);
    }
    lastWay.push([slotX(h), base - H(counts[h]) - 7]);
  }
  const live = isEnabled("slot");
  const pick = (e: MouseEvent<SVGGElement>) => {
    const slot = slotAt(e, slotX(0), dx, n);
    if (slot !== null) update({ k: slot });
  };
  return (
    <g onClick={live ? pick : undefined} style={live ? { cursor: "pointer" } : undefined} pointerEvents={live ? undefined : "none"}>
      {live && <rect x={f.left} y={f.top} width={f.width} height={f.height} fill="transparent" />}
      <Caption f={f}>
        {balls === 0 ? `${flipsText(n)}, ${n} rows of pegs` : last !== null ? `Ball ${balls}: ${seqText(last, n)}` : `${balls} balls: ${counts[k]} in slot ${k}`}
      </Caption>
      <path d={dotsPath(pegs, 2.6)} style={{ fill: "var(--el-muted)" }} data-testid="bin-pegs" />
      {counts.map((c, h) => {
        const chosen = h === k;
        const w = dx * 0.76;
        return (
          <g key={h} data-slot={h} data-count={c}>
            <rect x={slotX(h) - w / 2} width={w} y={base - H(c)} height={H(c)} rx={2} style={{ fill: cssVar("area"), fillOpacity: chosen ? 0.7 : 0.35, stroke: cssVar("area"), strokeWidth: chosen ? 2.5 : 1.25 }} />
            {state.expected && balls > 0 && <rect x={slotX(h) - w / 2 - 2} width={w + 4} y={base - H(expect[h])} height={H(expect[h])} style={{ fill: "none", stroke: cssVar("point"), strokeWidth: 1.5, strokeDasharray: "4 3" }} />}
            <text x={slotX(h)} y={base + 13} fontSize={14} fontWeight={chosen ? 700 : 400} textAnchor="middle" dominantBaseline="central" style={{ fill: chosen ? cssVar("area") : AXIS }}>
              {h}
            </text>
          </g>
        );
      })}
      <line x1={slotX(-0.5)} x2={slotX(n + 0.5)} y1={base} y2={base} style={{ stroke: AXIS, strokeWidth: 2 }} />
      {lastWay.length > 0 && (
        <>
          <path d={lastWay.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")} style={{ fill: "none", stroke: cssVar("area"), strokeWidth: 2.5, strokeLinejoin: "round" }} data-testid="bin-trace" />
          <circle cx={lastWay[n][0]} cy={lastWay[n][1]} r={6} style={{ fill: cssVar("area"), stroke: "var(--el-surface)", strokeWidth: 1.5 }} />
        </>
      )}
      <text x={cx} y={base + 29} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
        number of heads{state.expected && balls > 0 ? " (dashed: expected)" : ""}
      </text>
    </g>
  );
}

/** Ticks far enough apart to read. */
const tickStep = (n: number) => (n <= 11 ? 1 : n <= 22 ? 2 : n <= 55 ? 5 : 10);

function ChanceBars({ state, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const { n, p20, k, band, marks } = state;
  const heights = heightsOf(n, p20);
  const zone = bandOf(n);
  const inBand = (h: number) => band && h >= zone.from && h <= zone.to;
  const ways = n <= 10 && p20 === 10;
  const top = f.top + (band ? 56 : ways ? 50 : 38);
  const base = f.bottom - (marks ? 70 : 38);
  const pad = n > 50 ? 13 : 8;
  const dx = Math.min((f.width - 2 * pad) / (n + 1), 90);
  const x0 = (f.left + f.right) / 2 - (n / 2) * dx;
  const X = (h: number) => x0 + h * dx;
  // The 40% to 60% picture keeps one scale, so the middle bar visibly shrinks as n grows.
  const max = band && p20 === 10 && n >= 10 ? 0.25 : Math.max(...heights) * 1.02;
  const H = (v: number) => (v / max) * (base - top);
  const w = dx * (n > 30 ? 0.86 : 0.76);
  const every = tickStep(n);
  const mean = (n * p20) / 20;
  const sd = sdOf(n, p20).value;
  const live = isEnabled("slot");
  const pick = (e: MouseEvent<SVGGElement>) => {
    const slot = slotAt(e, x0, dx, n);
    if (slot !== null) update({ k: slot });
  };
  const row = base + 38;
  return (
    <g onClick={live ? pick : undefined} style={live ? { cursor: "pointer" } : undefined} pointerEvents={live ? undefined : "none"}>
      {live && <rect x={f.left} y={f.top} width={f.width} height={f.height} fill="transparent" />}
      {band && (
        <>
          <Caption f={f} color="area">
            {zone.from > zone.to ? "no whole number from 40% to 60%" : `${zone.from === zone.to ? zone.from : `${zone.from} to ${zone.to}`} heads: ${exactShare(chanceBetween(n, p20, zone.from, zone.to))}`}
          </Caption>
          {zone.from <= zone.to && <rect x={X(zone.from) - dx / 2} width={(zone.to - zone.from + 1) * dx} y={top - 8} height={base - top + 8} style={{ fill: cssVar("area"), fillOpacity: 0.09 }} data-testid="bin-band" />}
        </>
      )}
      <Caption f={f} line={band ? 1 : 0}>
        exactly {headsText(k)}: {exactShare(chanceOf(n, p20, k))}
      </Caption>
      {heights.map((v, h) => {
        const chosen = h === k;
        const strong = chosen || inBand(h) || !band;
        const color = strong ? cssVar("area") : "var(--el-muted)";
        return (
          <g key={h} data-bar={h} data-value={v}>
            <rect x={X(h) - w / 2} width={w} y={base - H(v)} height={H(v)} rx={n > 30 ? 0 : 2} style={{ fill: color, fillOpacity: chosen ? 0.95 : 0.4, stroke: color, strokeWidth: n > 30 ? 0.5 : chosen ? 2.5 : 1.25 }} />
            {ways && !band && (
              <text x={X(h)} y={base - H(v) - 10} fontSize={Math.min(13, dx * 0.42)} fontWeight={chosen ? 700 : 400} textAnchor="middle" dominantBaseline="central" className="mafs-shadow" style={{ fill: "var(--el-fg)" }}>
                {String(choose(n, h))}
              </text>
            )}
            {h % every === 0 && (
              <text x={X(h)} y={base + 13} fontSize={14} fontWeight={chosen ? 700 : 400} textAnchor="middle" dominantBaseline="central" style={{ fill: chosen ? cssVar("area") : AXIS }}>
                {h}
              </text>
            )}
          </g>
        );
      })}
      <line x1={X(-0.5)} x2={X(n + 0.5)} y1={base} y2={base} style={{ stroke: AXIS, strokeWidth: 2 }} />
      {marks ? (
        <g data-testid="bin-marks">
          <line x1={X(mean - sd)} x2={X(mean + sd)} y1={row} y2={row} style={{ stroke: cssVar("vector"), strokeWidth: 4 }} />
          {[mean - sd, mean + sd].map((x) => (
            <line key={x} x1={X(x)} x2={X(x)} y1={row - 6} y2={row + 6} style={{ stroke: cssVar("vector"), strokeWidth: 2.5 }} />
          ))}
          <polygon points={`${X(mean)},${row - 11} ${X(mean) - 9},${row + 6} ${X(mean) + 9},${row + 6}`} style={{ fill: cssVar("output"), stroke: "var(--el-surface)", strokeWidth: 1.5 }} />
          <text x={(f.left + f.right) / 2} y={row + 21} fontSize={13} fontWeight={600} textAnchor="middle" dominantBaseline="central">
            <tspan style={{ fill: cssVar("output") }}>mean = {meanText(n, p20)}</tspan>
            <tspan dx={14} style={{ fill: cssVar("vector") }}>
              SD = {sdText(n, p20)}
            </tspan>
          </text>
        </g>
      ) : (
        <text x={(f.left + f.right) / 2} y={base + 29} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
          number of heads in {flipsText(n)}
        </text>
      )}
    </g>
  );
}

function labelFor(s: BinState): string {
  const { n, k, p20 } = s;
  const coin = p20 === 10 ? "a fair coin" : `a coin that shows heads ${percentText(p20)} of the time`;
  if (s.view === "paths") return `A board of pegs for ${flipsText(n)}, with the number of paths at each peg. ${choose(n, k)} of ${2 ** n} paths lead to ${headsText(k)}. The highlighted path is ${seqText(s.seq, n)}`;
  if (s.view === "balls")
    return s.balls === 0
      ? `A board with ${n} rows of pegs and ${n + 1} empty slots, for ${flipsText(n)} of ${coin}`
      : `Run ${s.seed}: ${s.balls} ${s.balls === 1 ? "ball" : "balls"} through ${n} rows of pegs, for ${coin}. Balls in slots 0 to ${n}: ${landed(s).join(", ")}. Slot ${k} expects ${expectedText(s, k)}`;
  const zone = bandOf(n);
  const wide = s.band && zone.from <= zone.to ? `, ${zone.from} to ${zone.to} heads: ${exactShare(chanceBetween(n, p20, zone.from, zone.to))}` : "";
  return `The chance of each number of heads in ${flipsText(n)} of ${coin}. Exactly ${headsText(k)}: ${exactShare(chanceOf(n, p20, k))}${wide}${s.marks ? `. Mean ${meanText(n, p20)}, standard deviation ${sdText(n, p20)}` : ""}`;
}

export function Visual(props: Props) {
  const { view } = props.state;
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.75} minHeight={260} maxHeight={540} label={labelFor(props.state)} testId="bin-main">
      {view === "paths" ? <Paths {...props} /> : view === "balls" ? <Balls {...props} /> : <ChanceBars {...props} />}
    </MafsFrame>
  );
}
