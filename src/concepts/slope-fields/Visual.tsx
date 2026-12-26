"use client";

import { MovablePoint } from "mafs";
import { useId, type ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar, type PaletteName } from "@/lib/palette";
import {
  FIELDS,
  HALF_TIME,
  ROOM,
  curveAt,
  degreesText,
  endTime,
  eulerAt,
  num,
  plainText,
  slopeAt,
  snapPoint,
  stepsDone,
  walkOf,
  windowOf,
  type SlopeControl,
  type SlopeState,
  type Value,
} from "./math";

type Props = ConceptViewProps<SlopeState, SlopeControl>;
type Pt = readonly [number, number];

const AXIS = "var(--mafs-origin-color)";
const TEA_TICKS = {
  x: [[0, 10, 20, 30], [0, 2, 4, 6, 8, 10], [8, 9, 10]],
  y: [[0, 20, 50, 90], [30, 50, 70, 90], [44, 46, 48, 50, 52]],
} as const;
const PLAIN_TICKS = [-3, -2, -1, 0, 1, 2, 3];

const path = (pts: readonly Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
const stroke = (color: PaletteName, width: number, dash?: string) => ({ fill: "none", stroke: cssVar(color), strokeWidth: width, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, strokeDasharray: dash });

function Txt({ x, y, color, anchor = "middle", size = 12, children }: { x: number; y: number; color?: PaletteName; anchor?: "start" | "middle" | "end"; size?: number; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} dominantBaseline="central" className="mafs-shadow" style={{ fill: color ? cssVar(color) : AXIS }}>
      {children}
    </text>
  );
}

/** An arrow of a given length on screen, centered at (x, y), as path text. */
function arrow(x: number, y: number, slopeOnScreen: number, len: number, head: number): string {
  const u = 1 / Math.hypot(1, slopeOnScreen);
  const [ux, uy] = [u, -slopeOnScreen * u];
  const [ex, ey] = [x + (ux * len) / 2, y + (uy * len) / 2];
  const p = (a: number, b: number) => `${a.toFixed(1)} ${b.toFixed(1)}`;
  return `M${p(x - (ux * len) / 2, y - (uy * len) / 2)}L${p(ex, ey)}M${p(ex - ux * head - uy * head * 0.75, ey - uy * head + ux * head * 0.75)}L${p(ex, ey)}L${p(ex - ux * head + uy * head * 0.75, ey - uy * head - ux * head * 0.75)}`;
}

/** "45.75 °C" on the tea picture, "3" on the others. */
const shown = (s: SlopeState, v: Value) => (s.field === "tea" ? degreesText(v) : plainText(v));

export function captionOf(s: SlopeState): string {
  if (s.probe) {
    const slope = plainText(slopeAt(s.field, s.probe));
    return s.field === "tea" ? `At ${num(s.probe[1])} °C: ${slope} °C per minute` : `Slope at (${num(s.probe[0])}, ${num(s.probe[1])}): ${slope}`;
  }
  if (s.euler) return s.n === 1 ? "Euler's method: one big step" : `Euler's method: ${stepsDone(s) < s.n ? `step ${stepsDone(s)} of ${s.n}` : `${s.n} steps`}`;
  if (s.starts.length > 1) return s.field === "tea" ? `${s.starts.length} drinks, one rule` : `${s.starts.length} curves of ${FIELDS[s.field].label}`;
  const v = curveAt(s.field, s.starts[0], s.clock);
  return s.field === "tea" ? `Minute ${num(s.clock)}: ${degreesText(v)}` : `${FIELDS[s.field].label}, at t = ${num(s.clock)}: y ${v.full}`.replace("t = ≈", "t ≈");
}

function Picture({ state, update, isEnabled }: Props) {
  const { field, starts, clock, future, probe, euler } = state;
  const spec = FIELDS[field];
  const tea = field === "tea";
  const f = usePixelFrame();
  const id = useId();
  const w = windowOf(state);
  const [left, right, top, bottom] = [f.left + 34, f.right - 12, f.top + 32, f.bottom - 34];
  const [sx, sy] = [(right - left) / (w.x[1] - w.x[0]), (bottom - top) / (w.y[1] - w.y[0])];
  const X = (t: number) => left + (t - w.x[0]) * sx;
  const Y = (y: number) => bottom - (y - w.y[0]) * sy;
  const T = (px: number) => w.x[0] + (px - left) / sx;
  const V = (py: number) => w.y[0] + (bottom - py) / sy;
  const inside = ([t, y]: Pt) => t >= w.x[0] && t <= w.x[1] && y >= w.y[0] && y <= w.y[1];
  // Mafs works in the frame's own units (0 to 1).
  const toFrame = ([t, y]: Pt): [number, number] => [(X(t) - f.left) / f.width, (f.bottom - Y(y)) / f.height];
  const fromFrame = ([a, b]: Pt): Pt => [T(f.left + a * f.width), V(f.bottom - b * f.height)];

  // ---------- the field: arrows on a fixed grid of the picture ----------
  const [nx, ny] = [Math.round((right - left) / 27), Math.round((bottom - top) / 23)];
  const [gx, gy] = [(right - left) / nx, (bottom - top) / ny];
  const slopePx = (t: number, y: number) => (spec.f(t, y) * sy) / sx;
  let field_ = "";
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const [px, py] = [left + (i + 0.5) * gx, top + (j + 0.5) * gy];
      // The probe's own row takes the place of the arrows around it.
      // Room for the label under the dashed line.
      if (tea && !probe && px > right - 84 && Math.abs(py - Y(ROOM) - 14) < 13) continue;
      if (probe && Math.abs(py - Y(probe[1])) < gy * 0.75 && (tea || field === "y")) continue;
      field_ += arrow(px, py, slopePx(T(px), V(py)), 15, 4);
    }
  const row = probe && (tea || field === "y") ? Array.from({ length: nx }, (_, i) => arrow(left + (i + 0.5) * gx, Y(probe[1]), slopePx(0, probe[1]), 18, 5)).join("") : "";
  const quiet = !probe && (euler || starts.length > 0) && (future || clock > starts[0][0]);

  // ---------- curves ----------
  const samples = Math.max(2, Math.round((right - left) / 3));
  const curve = (solve: (t: number) => number, from: number, to: number): Pt[] =>
    Array.from({ length: samples + 1 }, (_, i) => {
      const t = from + ((to - from) * i) / samples;
      // Far outside the picture the exact height no longer matters.
      return [X(t), Math.min(bottom + 4000, Math.max(top - 4000, Y(solve(t))))] as const;
    });
  const lo = tea ? 0 : w.x[0];
  const hi = tea ? Math.min(30, w.x[1]) : w.x[1];
  const solves = starts.map(([t, y]) => spec.solve(t, y));

  // ---------- Euler's walk ----------
  const walk = euler ? walkOf(state) : [];
  const done = euler ? stepsDone(state) : 0;
  const corners: Pt[] = walk.slice(0, done + 1);
  if (euler && done < state.n) {
    const part = state.walked * state.n - done;
    const [a, b] = [walk[done], walk[done + 1]];
    if (part > 1e-9) corners.push([a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part]);
  }
  const dots = euler && (spec.horizon / state.n) * sx >= 9;

  // ---------- labels ----------
  const labels: PlaneLabel[] = [];
  const points: Pt[] = [];
  const segments: [Pt, Pt][] = [];
  const at = (p: Pt) => toFrame(p);
  solves.forEach((solve) => {
    const end = future ? hi : Math.min(hi, clock);
    for (let i = 0; i < 14; i++) {
      const [a, b] = [lo + ((end - lo) * i) / 14, lo + ((end - lo) * (i + 1)) / 14];
      if (inside([a, solve(a)]) && inside([b, solve(b)])) segments.push([at([a, solve(a)]), at([b, solve(b)])]);
    }
  });
  if (euler) {
    const truth: Pt = [endTime(state), curveAt(field, starts[0], endTime(state)).value];
    if (inside(truth)) {
      labels.push({ at: at(truth) as [number, number], text: shown(state, curveAt(field, starts[0], endTime(state))), color: "curve", attach: "ne", gap: 10, size: 13 });
      points.push(at(truth));
    }
    const here = walk[done];
    if (inside(here) && done > 0) {
      labels.push({ at: at(here) as [number, number], text: shown(state, eulerAt(state, done)), color: "secant", attach: "sw", gap: 10, size: 13 });
      points.push(at(here));
    }
  } else if (!probe && !state.halves && starts.length === 1) {
    const v = curveAt(field, starts[0], clock);
    if (inside([clock, v.value])) labels.push({ at: at([clock, v.value]) as [number, number], text: shown(state, v), color: "output", attach: "ne", gap: 10, size: 13 });
  }
  if (probe) labels.push({ at: at(probe) as [number, number], text: `slope ${plainText(slopeAt(field, probe))}`, color: "slope", attach: "n", gap: 24, size: 14 });
  const halves = state.halves
    ? [0, 1, 2, 3].map((j) => ({ j, t: starts[0][0] + j * HALF_TIME, gap: (starts[0][1] - ROOM) / 2 ** j })).filter(({ t }) => t <= clock + 1e-9 && t <= 30)
    : [];
  // Beside its bar, or on top of a bar too short for a line of text.
  halves.forEach(({ t, gap }) => {
    const short = gap * sy < 24;
    labels.push({ at: at([t, ROOM + (short ? gap : gap / 2)]) as [number, number], text: num(gap), color: "area", attach: short ? "n" : "e", gap: short ? 10 : 6, size: 13, solid: true });
  });
  if (field === "t" && state.pin) labels.push({ at: at([2, 3]) as [number, number], text: "(2, 3)", color: "input", attach: "w", gap: 10, size: 13 });

  const level = Math.round(state.zoom);
  const xs: readonly number[] = tea ? TEA_TICKS.x[level] : PLAIN_TICKS;
  const ys: readonly number[] = tea ? TEA_TICKS.y[level] : PLAIN_TICKS;

  return (
    <>
      <text x={(f.left + f.right) / 2} y={f.top + 16} fontSize={14} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }} data-testid="sf-caption">
        {captionOf(state)}
      </text>
      <g pointerEvents="none">
        <defs>
          <clipPath id={id}>
            <rect x={left} y={top} width={right - left} height={Math.max(0, bottom - top)} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id})`}>
          {!tea && (
            <>
              <line x1={left} x2={right} y1={Y(0)} y2={Y(0)} style={{ stroke: "var(--el-border)", strokeWidth: 1.5 }} />
              <line x1={X(0)} x2={X(0)} y1={top} y2={bottom} style={{ stroke: "var(--el-border)", strokeWidth: 1.5 }} />
            </>
          )}
          <path d={field_} style={{ ...stroke("slope", 1.4), strokeOpacity: quiet || probe ? 0.5 : 0.95 }} data-testid="sf-field" />
          {tea && <line x1={left} x2={right} y1={Y(ROOM)} y2={Y(ROOM)} style={{ stroke: AXIS, strokeWidth: 1.5, strokeDasharray: "6 4" }} />}
          {row && <path d={row} style={stroke("slope", 2.4)} data-testid="sf-row" />}
          {halves.map(({ j, t, gap }) => (
            <line key={j} x1={X(t)} x2={X(t)} y1={Y(ROOM)} y2={Y(ROOM + gap)} style={stroke("area", 3)} data-half={j} />
          ))}
          {!probe &&
            solves.map((solve, i) => (
              <g key={i} data-curve={i}>
                {future && <path d={path(curve(solve, lo, hi))} style={{ ...stroke("curve", 2.75), strokeOpacity: 0.55 }} />}
                {clock > starts[i][0] && <path d={path(curve(solve, starts[i][0], Math.min(clock, hi)))} style={stroke("curve", 3.25)} />}
              </g>
            ))}
          {euler && <path d={path(corners.map(([t, y]) => [X(t), Math.min(bottom + 4000, Math.max(top - 4000, Y(y)))] as const))} style={stroke("secant", 2.75)} data-testid="sf-walk" />}
          {euler && done > 0 && !dots && <circle cx={X(walk[done][0])} cy={Y(walk[done][1])} r={3.5} style={{ fill: cssVar("secant"), stroke: "var(--mafs-bg)", strokeWidth: 1 }} />}
          {dots && walk.slice(0, done + 1).map(([t, y], k) => <circle key={k} cx={X(t)} cy={Y(y)} r={3} style={{ fill: cssVar("secant"), stroke: "var(--mafs-bg)", strokeWidth: 1 }} />)}
          {!probe && !euler && solves.map((solve, i) => clock >= starts[i][0] && <circle key={i} cx={X(clock)} cy={Y(solve(clock))} r={5.5} style={{ fill: cssVar("output"), stroke: "var(--mafs-bg)", strokeWidth: 1.5 }} data-clock={i} />)}
          {euler && <circle cx={X(endTime(state))} cy={Y(solves[0](endTime(state)))} r={4.5} style={{ fill: cssVar("curve"), stroke: "var(--mafs-bg)", strokeWidth: 1.5 }} />}
          {field === "t" && state.pin && <circle cx={X(2)} cy={Y(3)} r={6.5} style={{ fill: "none", stroke: cssVar("input"), strokeWidth: 2.5 }} />}
          {probe && <path d={arrow(X(probe[0]), Y(probe[1]), slopePx(probe[0], probe[1]), 40, 9)} style={stroke("slope", 4)} />}
        </g>
        <line x1={left} x2={right} y1={bottom} y2={bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        <line x1={left} x2={left} y1={top} y2={bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        {xs.filter((t) => t >= w.x[0] && t <= w.x[1]).map((t) => (
          <Txt key={t} x={X(t)} y={bottom + 11}>
            {num(t)}
          </Txt>
        ))}
        {ys.filter((y) => y >= w.y[0] && y <= w.y[1]).map((y) => (
          <Txt key={y} x={left - 6} y={Y(y)} anchor="end">
            {num(y)}
          </Txt>
        ))}
        <Txt x={(left + right) / 2} y={bottom + 25}>
          {tea ? "minutes" : "t"}
        </Txt>
        <Txt x={left - 6} y={top - 9} anchor="end">
          {tea ? "°C" : "y"}
        </Txt>
        {tea && Y(ROOM) < bottom - 16 && !probe && (
          <Txt x={right - 4} y={Y(ROOM) + 14} anchor="end">
            room, 20 °C
          </Txt>
        )}
      </g>
      {f.height > 0 && <PlaneLabels items={labels} view={{ x: [0, 1], y: [0, 1] }} points={points as [number, number][]} segments={segments as [[number, number], [number, number]][]} />}
      {!probe &&
        starts.map((p, i) =>
          !inside(p) ? null : isEnabled("starts") ? (
            <MovablePoint
              key={i}
              point={toFrame(p)}
              color={cssVar("point")}
              constrain={(q) => toFrame(snapPoint(field, fromFrame(q)))}
              onMove={(q) => update((s) => ({ ...s, starts: s.starts.map((v, j) => (j === i ? snapPoint(field, fromFrame(q)) : v)) }))}
            />
          ) : (
            <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={6} style={{ fill: cssVar("point"), stroke: "var(--mafs-bg)", strokeWidth: 1.5 }} />
          ),
        )}
      {probe && isEnabled("probe") && (
        <MovablePoint point={toFrame(probe)} color={cssVar("slope")} constrain={(q) => toFrame(snapPoint(field, fromFrame(q)))} onMove={(q) => update({ probe: snapPoint(field, fromFrame(q)) })} />
      )}
    </>
  );
}

function labelFor(s: SlopeState): string {
  const rule = s.field === "tea" ? "Slope field of the cooling rule, temperature over time" : `Slope field of ${FIELDS[s.field].label}`;
  if (s.probe) return `${rule}. ${captionOf(s)}`;
  const starts = s.starts.map(([t, y]) => `(${num(t)}, ${num(y)})`).join(", ");
  const base = `${rule}, with ${s.starts.length === 1 ? "a curve" : "curves"} starting at ${starts}`;
  if (!s.euler) return `${base}. ${captionOf(s)}`;
  const done = stepsDone(s);
  return `${base}. ${captionOf(s)}, now at ${shown(s, eulerAt(s, done))}. True value at the end: ${shown(s, curveAt(s.field, s.starts[0], endTime(s)))}`;
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.76} minHeight={270} maxHeight={520} label={labelFor(props.state)} testId="sf-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
