"use client";

import { Coordinates, Line, Point } from "mafs";
import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Caption, Ink } from "@/components/NumberLine";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar, type PaletteName } from "@/lib/palette";
import { FRAMES, canShare, equation, show, side, solve, verdict, weigh, type EqControl, type EqState } from "./math";

type Props = ConceptViewProps<EqState, EqControl>;
type Vec = [number, number];

const INK = "var(--mafs-origin-color)";
/** The scale is drawn in this box and then fitted to the frame. */
const W = 360;
const H = 236;
const BOX = 27;
const PAN = 66;

function Tag({ x, y, children, color, size = 13 }: { x: number; y: number; children: ReactNode; color?: string; size?: number }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: color ?? "var(--el-fg)" }}>
      {children}
    </text>
  );
}

/** One box with the unknown in it. A box that weighs less than nothing pulls up. */
function Box({ x, y, label, up }: { x: number; y: number; label: string; up: boolean }) {
  return (
    <g data-box="">
      <rect x={x} y={y - BOX} width={BOX} height={BOX} rx={3} style={{ fill: `color-mix(in srgb, ${cssVar("input")} 16%, var(--el-surface))`, stroke: cssVar("input"), strokeWidth: 2, strokeDasharray: up ? "4 3" : undefined }} />
      <Tag x={x + BOX / 2} y={y - BOX / 2 + 0.5} color={cssVar("input")} size={label.length > 4 ? 9 : label.length > 2 ? 11.5 : 15}>
        {label === "x" ? <tspan fontStyle="italic">x</tspan> : label}
      </Tag>
    </g>
  );
}

function Weight({ x, y, kg, width = 34 }: { x: number; y: number; kg: number; width?: number }) {
  return (
    <g data-weight={kg}>
      <path d={`M${x + 5} ${y - 27}H${x + width - 5}L${x + width} ${y}H${x}Z`} style={{ fill: INK }} />
      <Tag x={x + width / 2} y={y - 12.5} color="var(--el-surface)">
        {kg}
      </Tag>
    </g>
  );
}

/** Pulls up with the force of so many kilograms: a negative number on the pan. */
function Balloon({ x, y, kg }: { x: number; y: number; kg: number }) {
  return (
    <g data-balloon={kg}>
      <path d={`M${x} ${y}V${y - 44}`} style={{ stroke: INK, strokeWidth: 1.5 }} />
      <ellipse cx={x} cy={y - 66} rx={18} ry={22} style={{ fill: `color-mix(in srgb, ${cssVar("vector")} 16%, var(--el-surface))`, stroke: cssVar("vector"), strokeWidth: 2 }} />
      <Tag x={x} y={y - 66} color={cssVar("vector")}>
        −{kg}
      </Tag>
    </g>
  );
}

/** What stands on one pan. (0, 0) is the middle of the pan. */
function Load({ boxes, kg, label, up, groups, share }: { boxes: number; kg: number; label: string; up: boolean; groups: number; share: number }) {
  if (groups > 1 && boxes === 0) {
    // The weight, split into equal ones that move apart.
    const each = kg / groups;
    const w = Math.min(30, (2 * PAN - 8) / groups - 3);
    const gap = (w + 1) + share * ((2 * PAN - 4 - groups * w) / Math.max(1, groups - 1) - 1);
    const all = gap * (groups - 1) + w;
    return <>{Array.from({ length: groups }, (_, i) => <Weight key={i} x={-all / 2 + i * gap} y={0} kg={each} width={w} />)}</>;
  }
  // Up to three boxes stand on the pan, the rest on top of them.
  const bottom = groups > 1 ? boxes : Math.min(3, Math.max(boxes > 3 ? Math.ceil(boxes / 2) : boxes, 0));
  const spread = groups > 1 ? share * ((2 * PAN - 4 - boxes * BOX) / Math.max(1, boxes - 1) - 2) : 0;
  const step = BOX + 2 + Math.min(spread, 18);
  const boxesWide = bottom > 0 ? step * (bottom - 1) + BOX : 0;
  const extra = kg === 0 ? 0 : 36;
  const total = boxesWide + (extra && boxesWide ? extra + 5 : extra);
  const x0 = -total / 2;
  return (
    <>
      {Array.from({ length: boxes }, (_, i) => {
        const above = i >= bottom;
        const col = above ? i - bottom : i;
        const shift = above ? ((2 * bottom - boxes) * step) / 2 : 0;
        return <Box key={i} x={x0 + col * step + shift} y={above ? -BOX - 2 : 0} label={label} up={up} />;
      })}
      {kg > 0 && <Weight x={x0 + total - 35} y={0} kg={kg} />}
      {kg < 0 && <Balloon x={x0 + total - 18} y={0} kg={-kg} />}
    </>
  );
}

function Scale({ state }: { state: EqState }) {
  const f = usePixelFrame();
  const { a, b, c, d, trying, share } = state;
  const w = weigh(state);
  // Without a weight for the box, the equation itself says that the two pans weigh the same.
  const lean = trying ? w.heavier : 0;
  const tilt = lean === 0 ? 0 : lean * Math.min(11, 2.5 + 1.1 * w.difference.value);
  const k = Math.min(f.width / W, f.height / H);
  const r = 100;
  const rad = (tilt * Math.PI) / 180;
  const pivot: Vec = [0, 178];
  const tip = (side: 1 | -1): Vec => [pivot[0] + side * r * Math.cos(rad), pivot[1] + side * r * Math.sin(rad)];
  const label = trying ? show(w.x) : "x";
  const up = trying && w.x.num < 0;
  const groups = share > 0 && canShare(state) ? a : 1;
  const pan = (at: Vec, color: PaletteName, load: ReactNode) => (
    <g transform={`translate(${at[0]} ${at[1] - 18})`}>
      <path d="M0 18V2" style={{ stroke: INK, strokeWidth: 2.5 }} />
      <path d={`M${-PAN - 4} 0H${PAN + 4}`} style={{ stroke: cssVar(color), strokeWidth: 4, strokeLinecap: "round" }} />
      <g transform="translate(0 -2)">{load}</g>
    </g>
  );
  const [L, R] = [tip(-1), tip(1)];
  return (
    <g transform={`translate(${f.left + f.width / 2} ${f.top + (f.height - H * k) / 2}) scale(${k})`} pointerEvents="none" data-tilt={tilt}>
      <path d={`M0 ${pivot[1]}L-15 214H15Z`} style={{ fill: INK }} />
      <path d={`M${L[0]} ${L[1]}L${R[0]} ${R[1]}`} style={{ stroke: "var(--el-fg)", strokeWidth: 4, strokeLinecap: "round" }} />
      <circle cx={pivot[0]} cy={pivot[1]} r={5} style={{ fill: "var(--el-fg)" }} />
      {pan(L, "area", <Load boxes={a} kg={b} label={label} up={up} groups={groups} share={share} />)}
      {pan(R, "output", <Load boxes={c} kg={d} label={label} up={up} groups={groups} share={share} />)}
      <Caption x={0} y={18} size={19}>
        <Ink color="area">{side(a, b)}</Ink> {trying && w.heavier !== 0 ? "and" : "="} <Ink color="output">{side(c, d)}</Ink>
      </Caption>
      <text x={0} y={226} fontSize={12.5} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
        {trying ? verdict(state) : "Level: both sides weigh the same."}
      </text>
    </g>
  );
}

function Lines({ state }: { state: EqState }) {
  const view = FRAMES[state.frame];
  const { a, b, c, d } = state;
  const w = weigh(state);
  const x = w.x.value;
  const L = (v: number) => a * v + b;
  const R = (v: number) => c * v + d;
  const inX = x > view.x[0] && x < view.x[1];
  const inY = (v: number) => v > view.y[0] && v < view.y[1];
  const [x0, x1] = view.x;
  const seg = (g: (v: number) => number): [Vec, Vec] => [[x0, g(x0)], [x1, g(x1)]];
  const same = a === c && b === d;
  /** A place on a line, far from the other one, where its name fits. */
  const nameAt = (g: (v: number) => number, other: (v: number) => number, room: [number, number]): Vec | null => {
    let best: Vec | null = null;
    let score = -1;
    for (let i = room[0]; i <= room[1]; i++) {
      const v = x0 + ((x1 - x0) * i) / 20;
      const y = g(v);
      if (Number.isNaN(y) || y < view.y[0] + (view.y[1] - view.y[0]) * 0.12 || y > view.y[1] - (view.y[1] - view.y[0]) * 0.12) continue;
      const far = Math.min(1, Math.abs(y - other(v)) / ((view.y[1] - view.y[0]) * 0.25)) + Math.min(1, Math.abs(v - x) / ((x1 - x0) * 0.2)) * 0.6;
      if (far > score + 1e-9) {
        score = far;
        best = [v, y];
      }
    }
    return best;
  };
  /** Room for the name on the side where it goes. */
  const bestName = (g: (v: number) => number, other: (v: number) => number): Vec | null =>
    nameAt((v) => (g(v) > other(v) ? g(v) : NaN), other, [7, 18]) ?? nameAt((v) => (g(v) < other(v) ? g(v) : NaN), other, [2, 13]) ?? nameAt(g, other, [1, 19]);
  const labels: PlaneLabel[] = [];
  const points: Vec[] = [];
  if (inX && inY(L(x))) points.push([x, L(x)]);
  if (inX && inY(R(x))) points.push([x, R(x)]);
  // The name of the higher line goes to its upper left, that of the lower line to its lower right.
  const [l, r] = same ? [nameAt(L, () => Infinity, [7, 18]), nameAt(R, () => Infinity, [7, 18])] : [bestName(L, R), bestName(R, L)];
  if (same && l) labels.push({ at: l, text: `both sides: ${side(a, b)}`, color: "area", attach: "nw", solid: true });
  if (!same) {
    if (l) labels.push({ at: l, text: `left: ${side(a, b)}`, color: "area", attach: L(l[0]) >= R(l[0]) ? (a >= 0 ? "nw" : "ne") : "se", solid: true });
    if (r) labels.push({ at: r, text: `right: ${side(c, d)}`, color: "output", attach: R(r[0]) > L(r[0]) ? "nw" : "se", solid: true });
  }
  if (inX) labels.push({ at: [x, 0], text: `x = ${show(w.x)}`, color: "input", attach: x > (x0 + x1) / 2 + (x1 - x0) * 0.25 ? "nw" : "ne", solid: true });
  const guideTo = [L(x), R(x), 0].map((v) => Math.min(view.y[1], Math.max(view.y[0], v)));
  const tick = (every: number) => (v: number) => (v === 0 || Math.abs(v / every - Math.round(v / every)) > 1e-9 ? "" : v < 0 ? `−${-v}` : String(v));
  return (
    <>
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines: view.every.x, labels: tick(view.every.x) }} yAxis={{ lines: view.every.y, labels: tick(view.every.y) }} />
      <Line.Segment point1={seg(L)[0]} point2={seg(L)[1]} color={cssVar("area")} weight={same ? 6 : 3.5} opacity={same ? 0.55 : 1} />
      <Line.Segment point1={seg(R)[0]} point2={seg(R)[1]} color={cssVar("output")} weight={3} style={same ? "dashed" : "solid"} />
      {inX && <Line.Segment point1={[x, Math.min(...guideTo)]} point2={[x, Math.max(...guideTo)]} color={cssVar("input")} weight={2} style="dashed" />}
      {inX && w.heavier !== 0 && inY(L(x)) && inY(R(x)) && <Line.Segment point1={[x, L(x)]} point2={[x, R(x)]} color={cssVar("point")} weight={4} />}
      <PlaneLabels items={labels} view={view} ticks={view.every} points={points} segments={[seg(L), seg(R)]} />
      {inX && inY(L(x)) && <Point x={x} y={L(x)} color={cssVar(w.heavier === 0 ? "point" : "area")} />}
      {inX && inY(R(x)) && w.heavier !== 0 && <Point x={x} y={R(x)} color={cssVar("output")} />}
    </>
  );
}

function describe(s: EqState): string {
  if (s.view === "scale") {
    const load = (boxes: number, kg: number) => {
      const parts = [boxes > 0 ? `${boxes} ${boxes === 1 ? "box" : "boxes"}` : "", kg > 0 ? `${kg} kilograms` : kg < 0 ? `a balloon that pulls up with ${-kg} kilograms` : ""].filter(Boolean);
      return parts.length ? parts.join(" and ") : "nothing";
    };
    return `A scale. Left pan: ${load(s.a, s.b)}. Right pan: ${load(s.c, s.d)}. ${s.trying ? `One box weighs ${show(weigh(s).x)} kilograms. ${verdict(s)}` : "It is level"}`;
  }
  const sol = solve(s);
  const how = sol.kind === "every" ? "They are the same line" : sol.kind === "none" ? "They are parallel and never meet" : `They cross at x = ${sol.x.full}`;
  return `Both sides of ${equation(s)} drawn as lines. ${how}. At x = ${show(weigh(s).x)}: ${verdict(s)}`;
}

export function Visual({ state }: Props) {
  if (state.view === "lines") {
    return (
      <MafsFrame viewBox={FRAMES[state.frame]} ratio={0.7} minHeight={240} maxHeight={460} label={describe(state)} testId="eq-lines">
        <Lines state={state} />
      </MafsFrame>
    );
  }
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={H / W} minHeight={230} maxHeight={420} label={describe(state)} testId="eq-scale">
      <Scale state={state} />
    </MafsFrame>
  );
}
