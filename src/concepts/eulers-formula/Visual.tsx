"use client";

import { Coordinates, Line, Plot, Point, Polygon, Vector, useTransformContext, vec } from "mafs";
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { drawHelix } from "@/components/HelixScene";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, tipAttach, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { complexText, type Complex } from "@/lib/math/complex";
import { cssVar } from "@/lib/palette";
import { TRIANGLES_MAX, growth, rad, reach, thetaText, unit, unitText, walk, eqUnit, type EulerControl, type EulerState } from "./math";

type Props = ConceptViewProps<EulerState, EulerControl>;
type Pt = [number, number];
const O: Complex = [0, 0];
const real = (n: number) => String(n).replace("-", "−");
const imaginary = (n: number) => (n === 1 ? "i" : n === -1 ? "−i" : `${real(n)}i`);
const steps = (n: number) => `${n} ${n === 1 ? "step" : "steps"}`;
/** A label that reads "= …" or "≈ …" only when it needs the sign. */
const bare = (deg: number) => {
  const t = unitText(deg);
  return t.exact ? t.text : `≈ ${t.text}`;
};

/** Plane coordinates to pixels. */
function usePx() {
  const { viewTransform } = useTransformContext();
  return (p: readonly [number, number]): Pt => vec.transform([p[0], p[1]], viewTransform) as Pt;
}
const pathOf = (pts: readonly Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");

// ---------- 1. growth on the real axis ----------

function Growth({ n }: { n: number }) {
  const px = usePx();
  const pts = growth(n);
  const end = pts[n];
  const y0 = px(O)[1];
  const hop = (a: number, b: number) => {
    const [xa] = px([a, 0]);
    const [xb] = px([b, 0]);
    const r = (xb - xa) / 2;
    return `M${xa.toFixed(2)} ${y0}A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${xb.toFixed(2)} ${y0}`;
  };
  const e = px([Math.E, 0])[0];
  return (
    <>
      <line x1={e} x2={e} y1={px([0, 0.95])[1]} y2={px([0, -0.45])[1]} stroke={cssVar("point")} strokeWidth={2} strokeDasharray="5 4" />
      <line x1={px(O)[0]} x2={px([end, 0])[0]} y1={y0} y2={y0} style={{ stroke: cssVar("vector"), strokeWidth: 4 }} />
      <path d={pts.slice(1).map((b, k) => hop(pts[k], b)).join("")} fill="none" style={{ stroke: cssVar("vector"), strokeWidth: n > 200 ? 1 : 2 }} data-testid="hops" />
      {n <= 40 && pts.slice(0, -1).map((p, k) => <circle key={k} cx={px([p, 0])[0]} cy={y0} r={n > 12 ? 2.5 : 4} fill={cssVar("vector")} />)}
      <circle cx={px([end, 0])[0]} cy={y0} r={6} fill={cssVar("vector")} />
    </>
  );
}

function GrowView({ state }: Props) {
  const { n } = state;
  const view = { x: [-0.35, 3.35] as Pt, y: [-1.3, 1.7] as Pt };
  const end = fmt(growth(n)[n]);
  const labels: PlaneLabel[] = [
    { at: [Math.E, 0.95], text: "e ≈ 2.718", color: "point", attach: "n", gap: 4 },
    { at: [growth(n)[n], -0.45], text: `${steps(n)}: ${end.approx ? "≈ " : ""}${end.text}`, color: "vector", attach: "s", gap: 4 },
    { at: [1, 0], text: "start: 1", color: "vector", attach: "n", gap: 12, optional: true },
  ];
  return (
    <>
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines: 1, labels: (v) => real(v) }} yAxis={false} />
      <Growth n={n} />
      <PlaneLabels items={labels} view={view} />
    </>
  );
}

// ---------- 2. the walk in the plane ----------

/** The walk as a chain of thin triangles, drawn in one go so 1000 steps stay cheap. */
function Chain({ pts, walked }: { pts: readonly Complex[]; walked: number }) {
  const px = usePx();
  const n = pts.length - 1;
  const s = walked * n;
  const whole = Math.min(n, Math.floor(s + 1e-9));
  const shown: Complex[] = pts.slice(0, whole + 1);
  if (whole < n && s > whole) {
    const [p, q] = [pts[whole], pts[whole + 1]];
    const k = s - whole;
    shown.push([p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])]);
  }
  const screen = shown.map(px);
  const o = px(O);
  const spokes = n <= TRIANGLES_MAX;
  return (
    <g data-testid="chain" data-steps={whole}>
      {spokes && <path d={pathOf([o, ...screen]) + "Z"} style={{ fill: cssVar("vector"), fillOpacity: 0.1, stroke: "none" }} />}
      {spokes && <path d={screen.map((p) => pathOf([o, p])).join("")} style={{ stroke: cssVar("vector"), strokeWidth: n > 40 ? 0.6 : 1 }} opacity={n > 40 ? 0.45 : 0.6} />}
      <path d={pathOf(screen)} fill="none" style={{ stroke: cssVar("vector"), strokeWidth: 3 }} strokeLinejoin="round" strokeLinecap="round" />
      {n <= 24 && screen.slice(0, -1).map(([x, y], k) => <circle key={k} cx={x} cy={y} r={3.5} fill={cssVar("vector")} />)}
    </g>
  );
}

function PlaneView({ state }: Props) {
  const { n, deg, walked, chain, target, legs, plusOne } = state;
  const px = usePx();
  const half = reach(state);
  const view = { x: [-half, half] as Pt, y: [-half, half] as Pt };
  const every = half < 4 ? 1 : half < 8 ? 2 : 5;
  const pts = chain ? walk(n, deg) : [];
  const end = pts[n];
  const u = unit(deg);
  const theta = rad(deg);
  // The start and the target have labels of their own, so the axis number there would say it twice.
  const taken = (p: Complex) => [[1, 0], ...(target ? [u] : [])].some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-9);
  const labels: PlaneLabel[] = [];
  const segments: [Complex, Complex][] = [];
  const points: Complex[] = [[1, 0]];
  if (target) {
    labels.push({ at: u, text: bare(deg), color: "point", attach: tipAttach(u), gap: 11, size: 15 });
    segments.push([O, u]);
    points.push(u);
    if (deg >= 30) labels.push({ at: [Math.cos(theta / 2), Math.sin(theta / 2)], text: `θ = ${thetaText(deg)}`, color: "area", attach: tipAttach([Math.cos(theta / 2), Math.sin(theta / 2)]), gap: 9, size: 13, optional: true });
  }
  if (chain && walked === 1) points.push(end);
  if (deg !== 0 || !target) labels.push({ at: [1, 0], text: "start: 1", color: "curve", attach: "se", gap: 8, size: 13, optional: true });
  if (legs && target) {
    if (Math.abs(u[0]) > 0.25) labels.push({ at: [u[0] / 2, 0], text: "cos θ", color: "basisI", attach: u[1] >= 0 ? "s" : "n", gap: 6, size: 13, optional: true });
    if (Math.abs(u[1]) > 0.2) labels.push({ at: [u[0], u[1] / 2], text: "sin θ", color: "basisJ", attach: u[0] >= 0 ? "w" : "e", gap: 6, size: 13, optional: true });
  }
  if (plusOne && target) labels.push({ at: [u[0] + 0.5, u[1]], text: "+ 1", color: "input", attach: u[1] >= -1e-9 ? "n" : "s", gap: 7 });
  return (
    <>
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines: every, labels: (v) => (v === 0 || taken([v, 0]) ? "" : real(v)) }} yAxis={{ lines: every, labels: (v) => (v === 0 || taken([0, v]) ? "" : imaginary(v)) }} />
      <Plot.Parametric xy={(t) => [Math.cos(t), Math.sin(t)]} domain={[0, 2 * Math.PI]} color={cssVar("curve")} weight={1.5} opacity={0.8} />
      {chain && <Chain pts={pts} walked={walked} />}
      {legs && target && (
        <>
          <Line.Segment point1={O} point2={[u[0], 0]} color={cssVar("basisI")} weight={4} />
          <Line.Segment point1={[u[0], 0]} point2={u} color={cssVar("basisJ")} weight={4} />
        </>
      )}
      {target && (
        <>
          {deg > 0 && <Plot.Parametric xy={(s) => [Math.cos(s * theta), Math.sin(s * theta)]} domain={[0, 1]} color={cssVar("area")} weight={4} />}
          <Vector tip={u} color={cssVar("point")} weight={3} />
          {plusOne && <Vector tail={u} tip={[u[0] + 1, u[1]]} color={cssVar("input")} weight={3} />}
        </>
      )}
      <Point x={1} y={0} color={cssVar("curve")} />
      {chain && walked === 1 && <Point x={end[0]} y={end[1]} color={cssVar("vector")} />}
      {target && <Point x={u[0]} y={u[1]} color={cssVar("point")} />}
      <PlaneLabels items={labels} view={view} ticks={{ x: every, y: every }} points={points} segments={segments} />
      {chain && walked === 1 && (
        <text x={px([0, 0])[0]} y={px([0, -half])[1] - 14} fontSize={14} fontWeight={600} textAnchor="middle" dominantBaseline="central" className="mafs-shadow" style={{ fill: cssVar("vector") }} data-testid="walk-caption">
          {steps(n)}: ≈ {complexText(end).text}
        </text>
      )}
    </>
  );
}

// ---------- 3. the helix ----------

function HelixView({ state, update, isEnabled }: Props) {
  const { yaw, pitch, deg } = state;
  const live = isEnabled("turn");
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const scene = drawHelix({ yaw, pitch }, rad(deg), { tMax: 2 * Math.PI, symbol: "θ" });
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, yaw, pitch };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    // A finger turns the picture sideways only: moving it up or down scrolls the page.
    update({ yaw: d.yaw - (e.clientX - d.x) * 0.4, pitch: e.pointerType === "touch" ? d.pitch : d.pitch + (e.clientY - d.y) * 0.4 });
  };
  const stop = () => {
    drag.current = null;
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const by = ({ ArrowLeft: [5, 0], ArrowRight: [-5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] } as Record<string, Pt>)[e.key];
    if (!by || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    update((s) => ({ ...s, yaw: s.yaw + by[0], pitch: s.pitch + by[1] }));
  };
  const turning = live
    ? {
        tabIndex: 0,
        role: "application",
        "aria-label": "Turn the helix with the arrow keys, or use the view buttons",
        onPointerDown: down,
        onPointerMove: move,
        onPointerUp: stop,
        onPointerCancel: stop,
        onKeyDown: key,
      }
    : {};
  return (
    <div className="size-full touch-pan-y rounded-[inherit] p-[5%] select-none focus-visible:-outline-offset-4" style={{ cursor: live ? "grab" : undefined }} {...turning} data-testid="turn-area">
      <svg viewBox={scene.viewBox} aria-hidden="true" className="block size-full overflow-visible" data-testid="helix" data-yaw={yaw.toFixed(2)} data-pitch={pitch.toFixed(2)}>
        {scene.body}
      </svg>
    </div>
  );
}

// ---------- 4. roots of 1 ----------

function RootsView({ state, update, isEnabled }: Props) {
  const px = usePx();
  const [current, setCurrent] = useState(0);
  const { corners, picked, pick } = state;
  const view = { x: [-1.5, 1.5] as Pt, y: [-1.5, 1.5] as Pt };
  const degs = pick ? picked.map((k) => 30 * k) : Array.from({ length: corners }, (_, k) => (360 * k) / corners);
  const at = (d: number): Complex => (Number.isInteger(d) ? unit(d) : [Math.cos(rad(d)), Math.sin(rad(d))]);
  const chosen = degs.map(at);
  const labels: PlaneLabel[] = pick
    ? picked.map((k) => ({ at: unit(30 * k), text: unitText(30 * k).text, color: "point", attach: tipAttach(unit(30 * k)), gap: 12, size: 13, optional: true }))
    : degs.flatMap((d, k): PlaneLabel[] => {
        const z = at(d);
        const exact = Number.isInteger(d) && unitText(d).exact;
        return exact && corners <= 8 ? [{ at: z, text: unitText(d).text, color: "point", attach: tipAttach(z), gap: 10, size: 13, optional: k > 0 }] : [];
      });
  const live = pick && isEnabled("pick");
  const cell = (k: number): ReactNode => {
    const on = picked.includes(k);
    const [x, y] = px(unit(30 * k));
    const act = () => update((s) => ({ ...s, picked: s.picked.includes(k) ? s.picked.filter((j) => j !== k) : [...s.picked, k] }));
    const size = Math.min(44, Math.max(36, 0.5 * (px([1, 0])[0] - px(O)[0])));
    return (
      <g
        key={k}
        role="checkbox"
        aria-checked={on}
        aria-label={`The point ${unitText(30 * k).text}, at ${30 * k}°`}
        aria-disabled={!live}
        tabIndex={live && k === current ? 0 : -1}
        className="el-cell"
        style={{ cursor: live ? "pointer" : undefined }}
        data-root={k}
        onClick={
          live
            ? () => {
                setCurrent(k);
                act();
              }
            : undefined
        }
        onKeyDown={(e) => {
          if (!live || e.altKey || e.ctrlKey || e.metaKey) return;
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            act();
            return;
          }
          // Counterclockwise is forward, as for angles.
          const by = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? 11 : 0;
          if (!by) return;
          e.preventDefault();
          const next = (k + by) % 12;
          setCurrent(next);
          e.currentTarget.parentElement?.querySelector<SVGGElement>(`[data-root="${next}"]`)?.focus({ preventScroll: true });
        }}
      >
        <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={size / 2} fill="transparent" stroke="none" />
        <circle cx={x} cy={y} r={on ? 9 : 7} style={{ fill: on ? cssVar("point") : "var(--el-surface)", stroke: on ? cssVar("point") : cssVar("curve"), strokeWidth: 2 }} />
        {on && <path d={`M${x - 4} ${y}l3 3 5 -6`} fill="none" style={{ stroke: "var(--el-surface)", strokeWidth: 2 }} />}
      </g>
    );
  };
  return (
    <>
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines: 1, labels: false }} yAxis={{ lines: 1, labels: false }} />
      <Plot.Parametric xy={(t) => [Math.cos(t), Math.sin(t)]} domain={[0, 2 * Math.PI]} color={cssVar("curve")} weight={1.5} />
      {chosen.length > 2 && <Polygon points={chosen} color={cssVar("area")} fillOpacity={0.14} weight={2.5} />}
      {chosen.length === 2 && <Line.Segment point1={chosen[0]} point2={chosen[1]} color={cssVar("area")} weight={2.5} />}
      {!pick && chosen.map((p, k) => <Point key={k} x={p[0]} y={p[1]} color={cssVar("point")} />)}
      <PlaneLabels items={labels} view={view} points={pick ? Array.from({ length: 12 }, (_, k) => unit(30 * k)) : chosen} />
      {pick && <g>{Array.from({ length: 12 }, (_, k) => cell(k))}</g>}
    </>
  );
}

// ---------- the frame ----------

export function Visual(props: Props) {
  const { state } = props;
  const half = reach(state);
  const box: Record<EulerState["view"], { x: Pt; y: Pt }> = {
    grow: { x: [-0.35, 3.35], y: [-1.3, 1.7] },
    walk: { x: [-half, half], y: [-half, half] },
    helix: { x: [0, 1], y: [0, 1] },
    roots: { x: [-1.5, 1.5], y: [-1.5, 1.5] },
  };
  return (
    <MafsFrame viewBox={box[state.view]} ratio={1} maxHeight={560} preserveAspectRatio="contain" plain={state.view === "helix"} label={labelFor(state)} testId="eu-main">
      {state.view === "grow" && <GrowView {...props} />}
      {state.view === "walk" && <PlaneView {...props} />}
      {state.view === "helix" && <HelixView {...props} />}
      {state.view === "roots" && <RootsView {...props} />}
    </MafsFrame>
  );
}

function labelFor(s: EulerState): string {
  if (s.view === "grow") {
    const f = fmt(growth(s.n)[s.n]);
    return `A number line. Growing by 100% in ${steps(s.n)} takes 1 to ${f.approx ? "about " : ""}${f.text}. A dashed line marks e, about 2.718`;
  }
  if (s.view === "helix") return `A helix: the walk around the circle, drawn over the angle θ, with its shadows, the unit circle, the cosine wave and the sine wave. The point is at θ = ${thetaText(s.deg)}`;
  if (s.view === "roots") {
    if (!s.pick) return `The unit circle with ${s.corners} evenly spaced points, starting at 1`;
    return `The unit circle with twelve points, 30° apart. Selected: ${s.picked.length ? s.picked.map((k) => unitText(30 * k).text).join(", ") : "none"}`;
  }
  const parts = ["The complex plane with the unit circle."];
  if (s.chain) parts.push(s.walked === 1 ? `A walk of ${steps(s.n)} from 1 ends at about ${complexText(walk(s.n, s.deg)[s.n]).text}.` : `A walk of ${steps(s.n)} starts at 1.`);
  if (s.target) parts.push(`At angle θ = ${thetaText(s.deg)} the point on the circle is ${eqUnit(s.deg)}.`);
  return parts.join(" ");
}
