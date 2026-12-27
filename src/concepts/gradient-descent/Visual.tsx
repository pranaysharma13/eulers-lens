"use client";

import { MovablePoint } from "mafs";
import { useId, type ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar, type PaletteName } from "@/lib/palette";
import {
  BEST_LINE,
  DATA,
  ETA_MAX,
  coordinate,
  factor,
  heightShown,
  lineAfter,
  lineText,
  num,
  pointText,
  snapStart,
  snapStart1,
  stepsDone,
  walkTo,
  walkTo1,
  type DescentControl,
  type DescentState,
  type Point,
} from "./math";

type Props = ConceptViewProps<DescentState, DescentControl>;
type Px = readonly [number, number];
interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const AXIS = "var(--mafs-origin-color)";
const PAPER = "var(--mafs-bg)";
/** Beyond this many squares from the bottom, a walk is far outside every picture and no longer drawn. */
const FAR = 60;

const path = (pts: readonly Px[], close = false) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + (close ? "Z" : "");
const stroke = (color: PaletteName, width: number, dash?: string) => ({ fill: "none", stroke: cssVar(color), strokeWidth: width, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, strokeDasharray: dash });

function Txt({ x, y, color, anchor = "middle", size = 12, children }: { x: number; y: number; color?: PaletteName; anchor?: "start" | "middle" | "end"; size?: number; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} dominantBaseline="central" className="mafs-shadow" style={{ fill: color ? cssVar(color) : AXIS }}>
      {children}
    </text>
  );
}
function Dot({ at: [x, y], color, r = 3.5 }: { at: Px; color: PaletteName; r?: number }) {
  return <circle cx={x} cy={y} r={r} style={{ fill: cssVar(color), stroke: PAPER, strokeWidth: 1.25 }} />;
}

/** The part of a walk that has been done, corner by corner. The last corner can lie on the way to the next one. */
function corners<T extends readonly number[]>(at: (k: number) => T, n: number, done: number): T[] {
  const out: T[] = [];
  for (let k = 0; k <= done; k++) {
    out.push(at(k));
    if (at(k).some((v) => Math.abs(v) > FAR)) return out;
  }
  const part = n - done;
  if (part > 1e-6) {
    const [p, q] = [at(done), at(done + 1)];
    out.push(p.map((v, i) => v + (q[i] - v) * part) as unknown as T);
  }
  return out;
}

export function captionOf(s: DescentState): string {
  const k = stepsDone(s);
  if (s.view === "factors") return "What one step leaves of x and of y";
  if (s.view === "fit") return `${k === 0 ? "Start" : `Step ${k}`}: ${lineText(lineAfter(s.eta, k))}`;
  return `Step size ${num(s.eta)}, ${k === 0 ? "start" : `step ${k}`}: height ${heightShown(s, k)}`;
}

// ---------- 1. one direction ----------

function OneView({ state, update, isEnabled, f }: Props & { f: PixelFrame }) {
  const id = useId();
  const { wide } = state;
  const mix = (a: number, b: number) => a + (b - a) * wide;
  const [xm, ym] = [mix(2.5, 4.4), mix(5.2, 18)];
  const b: Box = { left: f.left + 14, right: f.right - 14, top: f.top + 32, bottom: f.bottom - 34 };
  const X = (x: number) => (b.left + b.right) / 2 + (x / xm) * ((b.right - b.left) / 2);
  const Y = (y: number) => b.bottom - (y / ym) * (b.bottom - b.top);
  const on = (x: number): Px => [X(x), Y(x * x)];
  const done = stepsDone(state);
  const at = (k: number) => [walkTo1(state, k)] as const;
  const xs = corners(at, state.n, done).map(([x]) => x);
  // Each step goes sideways first, then straight to the ground.
  let line = path([on(xs[0])]);
  for (let i = 1; i < xs.length; i++) line += `H${X(xs[i]).toFixed(1)}${i <= done ? `V${Y(xs[i] ** 2).toFixed(1)}` : ""}`;
  const here = at(done)[0];
  const inside = (x: number) => Math.abs(x) <= xm && x * x <= ym;
  const slope = 2 * here;
  const reach = mix(0.55, 0.9);
  const samples = 90;
  const curve = Array.from({ length: samples + 1 }, (_, i) => on(-xm + (2 * xm * i) / samples));
  const ticks = wide > 0.5 ? [-4, -3, -2, -1, 0, 1, 2, 3, 4] : [-2, -1, 0, 1, 2];
  const toFrame = ([x, y]: Px): [number, number] => [(x - f.left) / f.width, (f.bottom - y) / f.height];
  const labels: PlaneLabel[] = [];
  if (inside(here) && state.n === done) {
    labels.push({ at: toFrame(on(here)), text: `slope ${num(slope)}`, color: "vector", attach: Math.abs(here) < 0.25 * xm ? "n" : here > 0 ? "e" : "w", gap: 12, size: 14 });
  }
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x={b.left} y={b.top} width={b.right - b.left} height={Math.max(0, b.bottom - b.top + 8)} />
        </clipPath>
      </defs>
      <g pointerEvents="none">
        <line x1={b.left} x2={b.right} y1={b.bottom} y2={b.bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        {ticks.map((t) => (
          <Txt key={t} x={X(t)} y={b.bottom + 12}>
            {num(t)}
          </Txt>
        ))}
        <Txt x={b.right} y={b.bottom + 25} anchor="end">
          place x
        </Txt>
        <Txt x={b.left} y={b.bottom + 25} anchor="start">
          {xs.some((x) => !inside(x)) ? "the walk has left the picture" : "height x²"}
        </Txt>
        <g clipPath={`url(#${id})`}>
          <path d={path(curve)} style={stroke("curve", 3)} />
          <path d={line} style={stroke("vector", 2.25)} data-testid="gd-walk" />
          {inside(here) && state.n === done && <path d={path([-reach, reach].map((d) => [X(here + d), Y(here * here + d * slope)] as const))} style={stroke("vector", 2.25, "6 5")} />}
          {xs.map((x, i) => i > 0 && i <= done && inside(x) && <Dot key={i} at={on(x)} color="vector" r={i === done ? 5 : 3.5} />)}
          {state.n > done && <Dot at={[X(xs[xs.length - 1]), Y(here * here)]} color="vector" r={5} />}
        </g>
        {!isEnabled("start") && <Dot at={on(xs[0])} color="point" r={6} />}
      </g>
      {f.height > 0 && <PlaneLabels items={labels} view={{ x: [0, 1], y: [0, 1] }} points={xs.filter(inside).map((x) => toFrame(on(x)))} />}
      {isEnabled("start") && (
        <MovablePoint
          point={toFrame(on(state.start1))}
          color={cssVar("point")}
          constrain={([x]) => toFrame(on(snapStart1(((f.left + x * f.width - (b.left + b.right) / 2) / ((b.right - b.left) / 2)) * xm)))}
          onMove={([x]) => update({ start1: snapStart1(((f.left + x * f.width - (b.left + b.right) / 2) / ((b.right - b.left) / 2)) * xm) })}
        />
      )}
    </>
  );
}

// ---------- 2. a valley from above ----------

/** Contour lines of x² + a·y² around c, one every `every`. */
function Contours({ c, u, a, every, max }: { c: Px; u: number; a: number; every: number; max: number }) {
  const levels = Array.from({ length: Math.floor(max / every) }, (_, i) => (i + 1) * every);
  return (
    <>
      {levels.map((h) => (
        <ellipse key={h} cx={c[0]} cy={c[1]} rx={u * Math.sqrt(h)} ry={u * Math.sqrt(h / a)} style={{ fill: "none", stroke: cssVar("curve"), strokeWidth: 1.1, strokeOpacity: 0.7 }} />
      ))}
    </>
  );
}

function ValleyView({ state, update, isEnabled, f }: Props & { f: PixelFrame }) {
  const id = useId();
  const { a, start, fog } = state;
  const b: Box = { left: f.left + 8, right: f.right - 8, top: f.top + 30, bottom: f.bottom - 24 };
  const u = Math.min((b.right - b.left) / 9.8, (b.bottom - b.top) / 5.6);
  const c: Px = [(b.left + b.right) / 2, (b.top + b.bottom) / 2];
  const at = ([x, y]: Point): Px => [c[0] + u * x, c[1] - u * y];
  const toFrame = ([x, y]: Px): [number, number] => [(x - f.left) / f.width, (f.bottom - y) / f.height];
  const toMap = ([x, y]: readonly [number, number]): Point => [(f.left + x * f.width - c[0]) / u, (c[1] - (f.bottom - y * f.height)) / u];
  const [xm, ym] = [(b.right - b.left) / 2 / u, (b.bottom - b.top) / 2 / u];
  const every = a === 9 ? 8 : 4;
  const done = stepsDone(state);
  const pts = corners((k) => walkTo(state, k), state.n, done);
  const last = pts[pts.length - 1];
  const inside = ([x, y]: Point) => Math.abs(x) <= xm && Math.abs(y) <= ym;
  const labels: PlaneLabel[] = [];
  if (inside(start)) labels.push({ at: toFrame(at(start)), text: pointText(start), color: "point", attach: start[0] >= 0 ? "ne" : "nw", gap: 11, size: 13, solid: true });
  if (done > 0 && state.n === done && inside(last) && Math.hypot(last[0], last[1]) * u > 34) {
    labels.push({ at: toFrame(at(last)), text: pointText(last), color: "vector", attach: last[1] < 0 ? "s" : "n", gap: 10, size: 13, optional: true, solid: true });
  }
  const segments = pts.slice(1).flatMap((p, i) => (inside(p) && inside(pts[i]) ? [[toFrame(at(pts[i])), toFrame(at(p))] as const] : []));
  const [wx, wy] = at(inside(last) ? last : start);
  return (
    <>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x={b.left} y={b.top} width={b.right - b.left} height={Math.max(0, b.bottom - b.top)} />
        </clipPath>
        {fog > 0 && (
          <>
            <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={wx} cy={wy} r={u * 1.15}>
              <stop offset="0.45" stopColor="black" />
              <stop offset="1" stopColor="white" />
            </radialGradient>
            <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={b.left} y={b.top} width={b.right - b.left} height={Math.max(0, b.bottom - b.top)}>
              <rect x={b.left} y={b.top} width={b.right - b.left} height={Math.max(0, b.bottom - b.top)} fill={`url(#${id}g)`} />
            </mask>
          </>
        )}
      </defs>
      <g pointerEvents="none">
        <g clipPath={`url(#${id}c)`}>
          <Contours c={c} u={u} a={a} every={every} max={xm * xm + a * ym * ym} />
          <Dot at={c} color="curve" />
          {fog > 0 && <rect x={b.left} y={b.top} width={b.right - b.left} height={Math.max(0, b.bottom - b.top)} mask={`url(#${id}m)`} style={{ fill: "color-mix(in srgb, var(--el-muted) 14%, var(--el-surface))", stroke: "none", opacity: fog }} data-testid="gd-fog" />}
          <path d={path(pts.map(at))} style={stroke("vector", 2.75)} data-testid="gd-walk" />
          {pts.slice(1).map((p, i) => (
            <Dot key={i} at={at(p)} color="vector" r={i === pts.length - 2 ? 5 : 3.25} />
          ))}
        </g>
        {!isEnabled("start") && <Dot at={at(start)} color="point" r={6} />}
        <Txt x={(f.left + f.right) / 2} y={f.bottom - 11} size={11}>
          {pts.some((p) => !inside(p)) ? "the walk has left the picture" : `one line for every ${every} of height`}
        </Txt>
      </g>
      {f.height > 0 && <PlaneLabels items={labels} view={{ x: [0, 1], y: [22 / f.height, 1 - 28 / f.height] }} points={pts.filter(inside).slice(0, 8).map((p) => toFrame(at(p)))} segments={segments.slice(0, 8)} />}
      {isEnabled("start") && <MovablePoint point={toFrame(at(start))} color={cssVar("point")} constrain={(q) => toFrame(at(snapStart(toMap(q))))} onMove={(q) => update({ start: snapStart(toMap(q)) })} />}
    </>
  );
}

// ---------- 3. what one step leaves ----------

function FactorView({ state, f }: { state: DescentState; f: PixelFrame }) {
  const { eta } = state;
  const b: Box = { left: f.left + 38, right: f.right - 18, top: f.top + 34, bottom: f.bottom - 36 };
  const max = ETA_MAX.factors;
  const X = (e: number) => b.left + (e / max) * (b.right - b.left);
  const Y = (v: number) => b.bottom - (v / 1.45) * (b.bottom - b.top);
  const [fx, fy] = [Math.abs(factor(eta, 1)), Math.abs(factor(eta, 4))];
  const toFrame = ([x, y]: Px): [number, number] => [(x - f.left) / f.width, (f.bottom - y) / f.height];
  const both = Math.abs(fx - fy) < 1e-9;
  const labels: PlaneLabel[] = both
    ? [{ at: toFrame([X(eta), Y(fx)]), text: `both ${num(fx)}`, color: "point", attach: "n", gap: 14, size: 14 }]
    : [
        { at: toFrame([X(eta), Y(fx)]), text: num(fx), color: "basisI", attach: "ne", gap: 9, size: 14 },
        { at: toFrame([X(eta), Y(fy)]), text: num(fy), color: "basisJ", attach: eta > 0.125 ? "se" : "sw", gap: 9, size: 14 },
      ];
  const seg = (p: Px, q: Px) => [toFrame(p), toFrame(q)] as const;
  return (
    <>
      <g pointerEvents="none">
        <line x1={b.left} x2={b.right} y1={b.bottom} y2={b.bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        <line x1={b.left} x2={b.left} y1={b.top} y2={b.bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        <line x1={b.left} x2={b.right} y1={Y(1)} y2={Y(1)} style={{ stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "3 5" }} />
        {[0, 0.5, 1].map((v) => (
          <Txt key={v} x={b.left - 6} y={Y(v)} anchor="end">
            {num(v)}
          </Txt>
        ))}
        {[0, 0.1, 0.2, 0.3].map((e) => (
          <Txt key={e} x={X(e)} y={b.bottom + 12}>
            {num(e)}
          </Txt>
        ))}
        <Txt x={(b.left + b.right) / 2} y={b.bottom + 26}>
          step size
        </Txt>
        <Txt x={X(0.02)} y={Y(1) - 11} anchor="start" size={11}>
          above this line it grows
        </Txt>
        <line x1={X(eta)} x2={X(eta)} y1={b.bottom} y2={b.top} style={{ stroke: cssVar("input"), strokeWidth: 1.5, strokeDasharray: "4 4" }} />
        <path d={path([[X(0), Y(1)], [X(max), Y(1 - 2 * max)]])} style={stroke("basisI", 3.25)} />
        <path d={path([[X(0), Y(1)], [X(1 / 8), Y(0)], [X(max), Y(8 * max - 1)]])} style={stroke("basisJ", 3.25)} />
        <Txt x={X(0.055)} y={Y(0.93) - 2} color="basisI" anchor="start" size={13}>
          along the valley, x
        </Txt>
        <Txt x={X(0.012)} y={Y(0.2)} color="basisJ" anchor="start" size={13}>
          across, y
        </Txt>
        <Dot at={[X(eta), Y(fx)]} color={both ? "point" : "basisI"} r={6} />
        {!both && <Dot at={[X(eta), Y(fy)]} color="basisJ" r={6} />}
      </g>
      {f.height > 0 && (
        <PlaneLabels
          items={labels}
          view={{ x: [0, 1], y: [0, 1] }}
          segments={[seg([X(0), Y(1)], [X(max), Y(1 - 2 * max)]), seg([X(0), Y(1)], [X(1 / 8), Y(0)]), seg([X(1 / 8), Y(0)], [X(max), Y(8 * max - 1)])]}
          points={[toFrame([X(eta), Y(fx)]), toFrame([X(eta), Y(fy)])]}
        />
      )}
    </>
  );
}

// ---------- 4. fitting a line ----------

function FitView({ state, f }: { state: DescentState; f: PixelFrame }) {
  const id = useId();
  const mid = f.left + f.width * 0.5;
  const L: Box = { left: f.left + 24, right: mid - 6, top: f.top + 32, bottom: f.bottom - 26 };
  const R: Box = { left: mid + 8, right: f.right - 8, top: f.top + 32, bottom: f.bottom - 26 };
  const X = (x: number) => L.left + ((x + 3.5) / 7) * (L.right - L.left);
  const Y = (y: number) => L.bottom - ((y + 0.9) / 9) * (L.bottom - L.top);
  const done = stepsDone(state);
  const at = (k: number) => lineAfter(state.eta, k);
  const pts = corners(at, state.n, done);
  const now = pts[pts.length - 1];
  const line = ([b, m]: Point) => path([[X(-3.5), Y(b - 3.5 * m)], [X(3.5), Y(b + 3.5 * m)]]);
  const u = (R.right - R.left) / 9.9;
  const c: Px = [(R.left + R.right) / 2, (R.top + R.bottom) / 2];
  const onMap = ([b, m]: Point): Px => [c[0] + u * (b - BEST_LINE[0]), c[1] - u * (m - BEST_LINE[1])];
  return (
    <g pointerEvents="none">
      <defs>
        <clipPath id={id}>
          <rect x={f.left + 4} y={L.top - 4} width={L.right - f.left} height={Math.max(0, L.bottom - L.top + 8)} />
        </clipPath>
      </defs>
      <line x1={X(-3.5)} x2={X(3.5)} y1={Y(0)} y2={Y(0)} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
      <line x1={X(-3.5)} x2={X(-3.5)} y1={L.top} y2={L.bottom} style={{ stroke: "var(--el-border)", strokeWidth: 1.25 }} />
      {[-3, 0, 3].map((x) => (
        <Txt key={x} x={X(x)} y={Y(0) + 13} size={11}>
          {num(x)}
        </Txt>
      ))}
      {[4, 8].map((y) => (
        <Txt key={y} x={X(-3.5) - 5} y={Y(y)} anchor="end" size={11}>
          {num(y)}
        </Txt>
      ))}
      <g clipPath={`url(#${id})`}>
        {pts.slice(0, -1).map((p, i) => (
          <path key={i} d={line(p)} style={{ ...stroke("vector", 1.5), strokeOpacity: 0.3 }} />
        ))}
        {DATA.map(([x, y]) => (
          <line key={x} x1={X(x)} x2={X(x)} y1={Y(y)} y2={Y(now[0] + now[1] * x)} style={{ stroke: cssVar("area"), strokeWidth: 2, strokeOpacity: 0.7 }} />
        ))}
        <path d={line(now)} style={stroke("vector", 3.25)} data-testid="gd-line" />
      </g>
      {DATA.map(([x, y]) => (
        <Dot key={x} at={[X(x), Y(y)]} color="point" r={4.5} />
      ))}
      <Txt x={(L.left + L.right) / 2} y={f.bottom - 11} size={11}>
        data and line
      </Txt>
      <Contours c={c} u={u} a={4} every={4} max={24} />
      <path d={path(pts.map(onMap))} style={stroke("vector", 2.25)} data-testid="gd-walk" />
      {pts.map((p, i) => (
        <Dot key={i} at={onMap(p)} color={i === 0 ? "point" : "vector"} r={i === 0 || i === pts.length - 1 ? 4.5 : 2.75} />
      ))}
      <Txt x={c[0]} y={c[1] - u * 2.9 - 6} size={11}>
        height: the error
      </Txt>
      <Txt x={c[0]} y={f.bottom - 11} size={11}>
        each point is one line
      </Txt>
    </g>
  );
}

// ---------- the frame ----------

function Picture(props: Props) {
  const { state } = props;
  const f = usePixelFrame();
  return (
    <>
      <text x={(f.left + f.right) / 2} y={f.top + 16} fontSize={14} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }} data-testid="gd-caption">
        {captionOf(state)}
      </text>
      {state.view === "one" && <OneView {...props} f={f} />}
      {state.view === "valley" && <ValleyView {...props} f={f} />}
      {state.view === "factors" && <FactorView state={state} f={f} />}
      {state.view === "fit" && <FitView state={state} f={f} />}
    </>
  );
}

function labelFor(s: DescentState): string {
  const k = stepsDone(s);
  if (s.view === "factors") return `Two lines over the step size, showing what one step leaves of x and of y. At step size ${num(s.eta)}: ${num(Math.abs(factor(s.eta, 1)))} of x and ${num(Math.abs(factor(s.eta, 4)))} of y`;
  if (s.view === "fit") return `Seven data points with a line, beside the map of all lines. ${captionOf(s)}`;
  if (s.view === "one") return `The curve x squared with a walk downhill from x = ${num(s.start1)}. ${captionOf(s)}, at x: ${coordinate(walkTo1(s, k))}`;
  return `Contour map of the valley x squared plus ${s.a === 1 ? "" : `${s.a} times `}y squared, with a walk from ${pointText(s.start)}. ${captionOf(s)}, at ${pointText(walkTo(s, k))}`;
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.76} minHeight={270} maxHeight={520} label={labelFor(props.state)} testId="gd-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
