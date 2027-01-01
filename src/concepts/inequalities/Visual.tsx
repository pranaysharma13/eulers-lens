"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Curve, DragDot, NearDots, T, Title, graphIn, textScale, type Area, type Graph } from "@/components/graph/kit";
import { AXIS, Arrow, Dot, PAPER, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { eq, num, tidy } from "@/lib/math/terms";
import { cssVar, type PaletteName } from "@/lib/palette";
import { A_MAX, GRID, PAIRS, ROOT_MAX, R_MAX, R_MIN, X_MAX, X_MIN, X_STEP, between, bothSides, fits, minus, pairOf, product, roots, signWord, snapTo, together, within, xRange, type FitControl, type FitState, type Stretch } from "./math";

type Props = ConceptViewProps<FitState, FitControl>;

// ---------- pieces ----------

function Foot({ children }: { children: ReactNode }) {
  const f = usePixelFrame();
  return (
    <T x={(f.left + f.right) / 2} y={f.bottom - 13 * textScale(f)} size={13} testId="iq-foot">
      {children}
    </T>
  );
}
/** A number line from edge to edge, at a height in the frame. Only its x is used. */
function lineIn(f: PixelFrame, x: readonly [number, number], pad = 14): Graph {
  return graphIn(f, { left: f.left + pad, right: f.right - pad, top: f.top, bottom: f.bottom }, x, [0, 1]);
}
function NumberLine({ g, y, from, to, every = 1, drop = 15 }: { g: Graph; y: number; from: number; to: number; every?: number; drop?: number }) {
  const k = textScale(usePixelFrame());
  const marks = Array.from({ length: Math.floor((to - from) / every + 1e-9) + 1 }, (_, i) => from + i * every);
  return (
    <g>
      <line x1={g.area.left - 6} x2={g.area.right + 6} y1={y} y2={y} style={{ stroke: AXIS, strokeWidth: 1.75 }} />
      {marks.map((v) => (
        <g key={v}>
          <line x1={g.X(v)} x2={g.X(v)} y1={y - 4} y2={y + 4} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
          <T x={g.X(v)} y={y + drop * k} size={11.5}>
            {num(v)}
          </T>
        </g>
      ))}
    </g>
  );
}
const Open = ({ at, color }: { at: Px; color: PaletteName }) => <circle cx={at[0]} cy={at[1]} r={5.5} style={{ fill: PAPER, stroke: cssVar(color), strokeWidth: 2.5 }} />;
/** A stretch of the line. An open dot says that the end itself is not included. Without an end it runs off with an arrow. */
function Band({ g, y, from, to, color, testId }: Stretch & { g: Graph; y: number; color: PaletteName; testId?: string }) {
  const { left, right } = g.area;
  const [a, b] = [Math.max(left - 6, from === -Infinity ? -Infinity : g.X(from)), Math.min(right + 6, to === Infinity ? Infinity : g.X(to))];
  if (b <= a) return null;
  const head = (x: number, way: 1 | -1) => <path d={path([[x + 2 * way, y], [x - 9 * way, y - 6], [x - 9 * way, y + 6]], true)} style={{ fill: cssVar(color), stroke: "none" }} />;
  return (
    <g data-testid={testId}>
      <line x1={a} x2={b} y1={y} y2={y} style={{ stroke: cssVar(color), strokeWidth: 7, strokeOpacity: 0.75 }} />
      {from === -Infinity ? head(a, -1) : g.X(from) >= left - 6 && <Open at={[g.X(from), y]} color={color} />}
      {to === Infinity ? head(b, 1) : g.X(to) <= right + 6 && <Open at={[g.X(to), y]} color={color} />}
    </g>
  );
}

// ---------- one number and its square ----------

function SquareView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const g = lineIn(f, [-3.3, 9.4]);
  const y = f.top + f.height * 0.55;
  const rise = Math.max(30 * k, f.height * 0.13);
  const [x, sq] = [s.x, s.x * s.x];
  const ok = fits(x);
  const at = (v: number): Px => [g.X(v), y - rise];
  const same = Math.abs(x - sq) < 1e-9;
  const snap = (p: Px) => snapTo(g.xOf(p[0]), X_STEP, X_MIN, X_MAX);
  const label = (v: number, name: string) => `${name} ${num(v).startsWith("≈") ? num(v) : `= ${num(v)}`}`;
  // Near the left edge a centered label would be cut off.
  const clampX = (px: number, text: string) => Math.max(f.left + text.length * 3.7 * k + 6, px);
  return (
    <>
      <Title testId="iq-title">{s.look === "answer" ? "Bigger than their own square: 0 < x < 1" : "Is the number bigger than its square?"}</Title>
      <g pointerEvents="none">
        {/* Drawn first, so the axis numbers stay readable on top of it. */}
        <line x1={g.X(sq)} x2={g.X(sq)} y1={y} y2={y + rise + 14 * k} style={{ stroke: cssVar("output"), strokeWidth: 1.5, strokeDasharray: "3 4" }} />
        {s.look === "answer" && <Band g={g} y={y} from={0} to={1} color="area" testId="iq-band" />}
        <NumberLine g={g} y={y} from={-3} to={9} drop={s.look === "answer" ? 18 : 15} />
        {s.look === "answer" && [0, 1].map((v) => <Open key={v} at={[g.X(v), y]} color="area" />)}
        <line x1={g.X(x)} x2={g.X(x)} y1={y - rise} y2={y} style={{ stroke: cssVar("input"), strokeWidth: 1.5, strokeDasharray: "3 4" }} />
        <Dot at={[g.X(sq), y + rise + 14 * k]} color="output" testId="iq-square" />
        <T x={clampX(g.X(x), label(x, "x"))} y={y - rise - 20 * k} size={13.5} color="input" bold testId="iq-x">
          {label(x, "x")}
        </T>
        <T x={Math.min(f.right - 40 * k, clampX(g.X(sq), label(sq, "x²")))} y={y + rise + 33 * k} size={13.5} color="output" bold testId="iq-x2">
          {label(sq, "x²")}
        </T>
      </g>
      <DragDot g={g} at={at(x)} active={isEnabled("x")} snap={(p) => at(snap(p))} onMove={(p) => update({ x: snap(p) })} color="input" testId="iq-dot" />
      <T x={(f.left + f.right) / 2} y={f.top + 41 * k} size={15} bold color={ok ? "area" : "secant"} testId="iq-claim">
        {`${together(`${num(x)} > ${num(sq)}`)} is ${ok ? "true" : "false"}`}
      </T>
      <Foot>{ok ? "x is to the right of x²: it fits" : same ? "x and x² are equal: it doesn’t fit" : "x is to the left of x²: it doesn’t fit"}</Foot>
    </>
  );
}

// ---------- moving and turning ----------

function ShiftView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const g = lineIn(f, [-2.4, 9.4]);
  const y = f.top + f.height * 0.56;
  const start = 5 - s.d;
  const left = minus(s.d - 3);
  return (
    <>
      <Title testId="iq-title">{bothSides(s.d)}</Title>
      <g pointerEvents="none">
        <NumberLine g={g} y={y} from={-2} to={9} drop={18} />
        {s.d > 0 && (
          <>
            <Dot at={[g.X(5), y - 42 * k]} color="curve" r={3.5} />
            <Arrow from={[g.X(5), y - 42 * k]} to={[g.X(start), y - 42 * k]} color="input" width={2.5} head={9} testId="iq-shift" />
            <T x={(g.X(5) + g.X(start)) / 2} y={y - 57 * k} size={13} color="input" bold>
              {num(-s.d)}
            </T>
          </>
        )}
        <Band g={g} y={y} from={start} to={Infinity} color="area" testId="iq-band" />
        <T x={g.X(Math.min(start + 2.2, 7))} y={y - 20 * k} size={13.5} color="area" bold testId="iq-left">
          {together(`here is ${left}`)}
        </T>
      </g>
      <Foot>{s.d === 0 ? "x + 3 can be any number above 5" : "both sides move together, so the order stays"}</Foot>
    </>
  );
}

function TurnView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const g = lineIn(f, [-5.9, 5.9]);
  const u = g.X(1) - g.X(0);
  const y = f.bottom - 62 * k;
  // The half turn goes over the top. On a low picture the half circles are pressed together a little.
  const tall = Math.min(1, (y - f.top - 46 * k) / (5 * u));
  const place = (v: number, t: number): Px => [g.X(v * Math.cos(Math.PI * t)), y - v * u * tall * Math.sin(Math.PI * t)];
  const arc = (v: number, to: number) => path(Array.from({ length: 41 }, (_, i) => place(v, (to * i) / 40)));
  const [start, done] = [s.turn === 0, s.turn === 1];
  return (
    <>
      <Title testId="iq-title">{done ? "Times −1: now −2 > −5" : start ? "2 < 5" : "A half turn around 0"}</Title>
      <g pointerEvents="none">
        <NumberLine g={g} y={y} from={-5} to={5} drop={17} />
        {([[2, "input"], [5, "output"]] as const).map(([v, color]) => (
          <g key={v}>
            <path d={arc(v, 1)} style={stroke(color, 1.25, "3 5")} opacity={0.6} />
            {!start && <path d={arc(v, s.turn)} style={stroke(color, 2.5)} />}
            {!start && <circle cx={g.X(v)} cy={y} r={5} style={{ fill: PAPER, stroke: cssVar(color), strokeWidth: 1.75, strokeDasharray: "2 2" }} />}
            <Dot at={place(v, s.turn)} color={color} r={6.5} testId={`iq-turn-${v}`} />
          </g>
        ))}
      </g>
      <Foot>{done ? "now −5 is on the left of −2" : start ? "5 is on the right of 2" : "left and right change places"}</Foot>
    </>
  );
}

// ---------- distance ----------

function DistanceView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const g = lineIn(f, [-8.3, 8.3]);
  const y = f.top + f.height * 0.58;
  const rise = Math.max(40 * k, f.height * 0.16);
  const [lo, hi] = [tidy(s.a - s.r), tidy(s.a + s.r)];
  const at = (v: number): Px => [g.X(v), y];
  // The ends of the stretch stay open dots, so the dot you drag is at the tip of the arrow above.
  const tip = (v: number): Px => [g.X(v), y - rise];
  const snapA = (p: Px) => snapTo(g.xOf(p[0]), GRID, -A_MAX, A_MAX);
  const snapR = (p: Px) => snapTo(g.xOf(p[0]) - s.a, GRID, R_MIN, R_MAX);
  const ends = [num(lo), num(hi)];
  const roomy = g.X(hi) - g.X(lo) > 74 * k;
  return (
    <>
      <Title testId="iq-title">{within(s)}</Title>
      <g pointerEvents="none">
        <NumberLine g={g} y={y} from={-8} to={8} every={2} drop={20} />
        <Band g={g} y={y} from={lo} to={hi} color="area" testId="iq-band" />
        {[lo, hi].map((v, i) => (
          <g key={i}>
            <Arrow from={[g.X(s.a), y - rise]} to={[g.X(v), y - rise]} color="input" width={2.25} head={8} />
            <T x={(g.X(s.a) + g.X(v)) / 2} y={y - rise - 15 * k} size={13} color="input" bold>
              {roomy || i === 1 ? num(s.r).replace("≈ ", "≈") : ""}
            </T>
            <T x={g.X(v) + (roomy ? 0 : i ? 9 : -9)} y={y + 40 * k} size={13.5} color="area" bold testId={i ? "iq-hi" : "iq-lo"}>
              {ends[i]}
            </T>
          </g>
        ))}
        <line x1={g.X(s.a)} x2={g.X(s.a)} y1={y - rise - 6} y2={y} style={{ stroke: cssVar("point"), strokeWidth: 1.5, strokeDasharray: "3 4" }} />
      </g>
      <NearDots a={tip(hi)} b={at(s.a)}>
        {isEnabled("r") && <DragDot g={g} at={tip(hi)} active snap={(p) => tip(s.a + snapR(p))} onMove={(p) => update({ r: snapR(p) })} color="input" testId="iq-r" />}
        <DragDot g={g} at={at(s.a)} active={isEnabled("a")} snap={(p) => at(snapA(p))} onMove={(p) => update({ a: snapA(p) })} testId="iq-a" />
      </NearDots>
      <Foot>{between(lo, hi)}</Foot>
    </>
  );
}

// ---------- the trap ----------

function TrapView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const g = lineIn(f, [-3.6, 3.6]);
  const guess = s.look === "guess";
  const [y1, y2] = guess ? [f.top + f.height * 0.56, 0] : [f.top + f.height * 0.36, f.top + f.height * 0.65];
  const snap = (p: Px) => snapTo(g.xOf(p[0]), X_STEP, X_MIN, X_MAX);
  const x = s.x;
  const [claimed, real] = [x < 1, fits(x)];
  return (
    <>
      <Title testId="iq-title">{guess ? "Divide x > x² by x, and get 1 > x?" : "Every negative number got in"}</Title>
      <g pointerEvents="none">
        <T x={f.left + 14} y={y1 - 27 * k} anchor="start" size={13.5} color="secant" bold>
          after dividing: x &lt; 1
        </T>
        <NumberLine g={g} y={y1} from={-3} to={3} drop={17} />
        <Band g={g} y={y1} from={-Infinity} to={1} color="secant" testId="iq-claimed" />
        {!guess && (
          <>
            <T x={f.left + 14} y={y2 + 39 * k} anchor="start" size={13.5} color="area" bold>
              really bigger than their square: 0 &lt; x &lt; 1
            </T>
            <NumberLine g={g} y={y2} from={-3} to={3} drop={17} />
            <Band g={g} y={y2} from={0} to={1} color="area" testId="iq-band" />
            <line x1={g.X(x)} x2={g.X(x)} y1={y1} y2={y2} style={{ stroke: cssVar("point"), strokeWidth: 1.5, strokeDasharray: "3 4" }} />
            <Dot at={[g.X(x), y2]} r={5} testId="iq-shadow" />
          </>
        )}
      </g>
      {!guess && <DragDot g={g} at={[g.X(x), y1]} active={isEnabled("x")} snap={(p) => [g.X(snap(p)), y1]} onMove={(p) => update({ x: snap(p) })} testId="iq-dot" />}
      <Foot>{guess ? "exactly right, too many, or too few?" : claimed && !real ? `${together(`${num(x)} > ${num(x * x)}`)} is false` : claimed ? `${together(`${num(x)} > ${num(x * x)}`)} is true` : "1 and above: both lines say no"}</Foot>
    </>
  );
}

// ---------- the sign chart ----------

interface Row {
  label: string;
  /** The sign between the breaks, from left to right. */
  signs: readonly (1 | -1)[];
}
function Chart({ g, rows, breaks, top, height, gap, mark, marker }: { g: Graph; rows: readonly Row[]; breaks: readonly number[]; top: number; height: number; gap: number; mark: 1 | -1; marker?: number }) {
  const f = usePixelFrame();
  const k = textScale(f);
  const edges = [g.area.left, ...breaks.map(g.X), g.area.right];
  const last = rows.length - 1;
  const yOf = (i: number) => top + i * (height + gap) + (i === last ? gap : 0);
  const bottom = yOf(last) + height;
  const cells = rows.flatMap((row, i) => row.signs.map((sign, j) => ({ key: `${i}-${j}`, sign, x: edges[j], w: edges[j + 1] - edges[j], y: yOf(i), strong: i === last && sign === mark, color: (sign > 0 ? "area" : "secant") as PaletteName })));
  return (
    <g pointerEvents="none" data-testid="iq-chart">
      {cells.map((c) => (
        <rect key={c.key} x={c.x + 1} y={c.y} width={Math.max(0, c.w - 2)} height={height} rx={2} style={{ fill: cssVar(c.color), fillOpacity: c.strong ? 0.34 : 0.16, stroke: c.strong ? cssVar(c.color) : "none", strokeWidth: 2.5 }} />
      ))}
      <line x1={f.left + 10} x2={g.area.right} y1={yOf(last) - gap} y2={yOf(last) - gap} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
      {breaks.map((b, i) => (
        <line key={i} x1={g.X(b)} x2={g.X(b)} y1={top - 6} y2={bottom + 4} style={{ stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "5 4" }} />
      ))}
      {marker !== undefined && <line x1={g.X(marker)} x2={g.X(marker)} y1={top - 6} y2={bottom + 4 * k} style={{ stroke: cssVar("point"), strokeWidth: 2 }} />}
      {rows.map((row, i) => (
        <T key={i} x={g.area.left - 8} y={yOf(i) + height / 2} anchor="end" size={12.5} bold={i === last}>
          {row.label}
        </T>
      ))}
      {cells
        .filter((c) => c.w > 14)
        .map((c) => (
          <T key={c.key} x={c.x + c.w / 2} y={c.y + height / 2} size={17} color={c.color} bold testId="iq-sign">
            {c.sign > 0 ? "+" : "−"}
          </T>
        ))}
    </g>
  );
}

function SignsView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const area: Area = { left: f.left + 72 * k, right: f.right - 14, top: f.top, bottom: f.bottom };
  const g = graphIn(f, area, [-1.3, 2.3], [0, 1]);
  const axis = f.bottom - 52 * k;
  const top = f.top + 42 * k;
  const gap = 9 * k;
  const height = (axis - 14 * k - top - 3 * gap) / 3;
  const x = s.x;
  const snap = (p: Px) => snapTo(g.xOf(p[0]), X_STEP, -1, 2);
  const at = (v: number): Px => [g.X(v), axis];
  const worth = x * (1 - x);
  return (
    <>
      <Title testId="iq-title">x &gt; x² means x(1 − x) &gt; 0</Title>
      <Chart g={g} breaks={[0, 1]} top={top} height={height} gap={gap} mark={1} marker={x} rows={[{ label: "x", signs: [-1, 1, 1] }, { label: "1 − x", signs: [1, 1, -1] }, { label: "x(1 − x)", signs: [-1, 1, -1] }]} />
      <g pointerEvents="none">
        <NumberLine g={g} y={axis} from={-1} to={2} drop={19} />
      </g>
      <DragDot g={g} at={at(x)} active={isEnabled("x")} snap={(p) => at(snap(p))} onMove={(p) => update({ x: snap(p) })} testId="iq-dot" />
      <Foot>{`at ${together(`x = ${num(x)}`).replace("≈ x =", "x ≈")} the product is ${signWord(worth)}`}</Foot>
    </>
  );
}

function FreeChartView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const area: Area = { left: f.left + 72 * k, right: f.right - 14, top: f.top, bottom: f.bottom };
  const g = graphIn(f, area, [-5.8, 5.8], [0, 1]);
  const axis = f.bottom - 54 * k;
  const top = f.top + 42 * k;
  const gap = 10 * k;
  const height = (axis - 16 * k - top - 3 * gap) / 3;
  const [lo, hi] = roots(s);
  const one = lo === hi;
  const signs = (v: number): (1 | -1)[] => (one ? [-1, 1] : v === lo ? [-1, 1, 1] : [-1, -1, 1]);
  const at = (v: number): Px => [g.X(v), axis];
  const snap = (p: Px) => snapTo(g.xOf(p[0]), 1, -ROOT_MAX, ROOT_MAX);
  return (
    <>
      <Title testId="iq-title">{`Where is ${product(s.p, s.q)} below 0?`}</Title>
      <Chart
        g={g}
        breaks={one ? [lo] : [lo, hi]}
        top={top}
        height={height}
        gap={gap}
        mark={-1}
        rows={[
          { label: minus(s.p), signs: signs(s.p) },
          { label: minus(s.q), signs: signs(s.q) },
          { label: "product", signs: one ? [1, 1] : [1, -1, 1] },
        ]}
      />
      <g pointerEvents="none">
        <NumberLine g={g} y={axis} from={-5} to={5} drop={20} />
        {!one && <Band g={g} y={axis} from={lo} to={hi} color="secant" testId="iq-band" />}
      </g>
      <NearDots a={at(s.p)} b={at(s.q)}>
        <DragDot g={g} at={at(s.p)} active={isEnabled("p")} snap={(p) => at(snap(p))} onMove={(p) => update({ p: snap(p) })} color="input" testId="iq-p" />
        <DragDot g={g} at={at(s.q)} active={isEnabled("q")} snap={(p) => at(snap(p))} onMove={(p) => update({ q: snap(p) })} color="output" testId="iq-q" />
      </NearDots>
      <Foot>{one ? "nowhere: a square is never negative" : between(lo, hi)}</Foot>
    </>
  );
}

// ---------- two graphs ----------

/** Cuts a graph into the pieces that lie in the picture. */
function pieces(g: Graph, y: (x: number) => number, from: number, to: number, lo: number, hi: number): string {
  const n = 360;
  const out: string[] = [];
  let pen = false;
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n;
    const v = y(x);
    if (!Number.isFinite(v) || v < lo || v > hi) {
      pen = false;
      continue;
    }
    out.push(`${pen ? "L" : "M"}${g.X(x).toFixed(1)} ${g.Y(v).toFixed(1)}`);
    pen = true;
  }
  return out.join("");
}

function GraphsView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const free = s.look === "free";
  const pair = PAIRS[pairOf(s)];
  const area: Area = { left: f.left + 10, right: f.right - 10, top: f.top + 34 * k, bottom: f.bottom - 34 * k };
  const [y0, y1] = free ? [-3.4, 4.2] : [-0.55, 2.45];
  const u = (area.bottom - area.top) / (y1 - y0);
  const half = (area.right - area.left) / 2 / u;
  const mid = free ? 0 : 0.5;
  const g = graphIn(f, area, [mid - half, mid + half], [y0, y1]);
  const [lo, hi] = [mid - half, mid + half];
  const x = s.x;
  const other = pair.g(x);
  const inView = (v: number) => v >= y0 && v <= y1;
  const [from, to] = free ? [X_MIN, X_MAX] : xRange(s.look);
  const snap = (p: Px) => snapTo(g.xOf(p[0]), X_STEP, from, to);
  const at = (v: number): Px => [g.X(v), g.Y(0)];
  const above = Number.isFinite(other) && x > other;
  const where = !Number.isFinite(other) ? "1/0 doesn’t exist" : above ? `the line is above ${pair.name}: it fits` : tidy(x - other) === 0 ? "the two are equal here: it doesn’t fit" : `the line is below ${pair.name}: it doesn’t fit`;
  const marks = Array.from({ length: Math.floor(hi) - Math.ceil(lo) + 1 }, (_, i) => Math.ceil(lo) + i).filter((v) => v !== 0 && Math.abs(v) <= (free ? 4 : 3));
  // Where the names of the graphs go, on the free side of each.
  const names = free
    ? { line: [3.05, 3.05 - 0.75], other: { square: [-2.35, 3.5], cube: [1.15, 3.6], flip: [0.95, 3.5] }[pairOf(s)] }
    : { line: [1.95, 1.62], other: [-1.02, 1.55] };
  return (
    <>
      <Title testId="iq-title">{free ? `Where is ${pair.label}?` : "Where is the line above the parabola?"}</Title>
      <g pointerEvents="none">
        {pair.above
          .filter((p) => Number.isFinite(p.from) && Number.isFinite(p.to) && pairOf(s) === "square")
          .map((p) => {
            const xs = Array.from({ length: 41 }, (_, i) => p.from + ((p.to - p.from) * i) / 40);
            return <path key={p.from} d={path([...xs.map((v): Px => [g.X(v), g.Y(v)]), ...xs.reverse().map((v): Px => [g.X(v), g.Y(pair.g(v))])], true)} style={{ fill: cssVar("area"), fillOpacity: 0.28 }} />;
          })}
        <line x1={area.left} x2={area.right} y1={g.Y(0)} y2={g.Y(0)} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        <line x1={g.X(0)} x2={g.X(0)} y1={area.top} y2={area.bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        {marks.map((v) => (
          <T key={v} x={g.X(v)} y={g.Y(0) + 17 * k} size={11.5}>
            {num(v)}
          </T>
        ))}
        {pair.above.map((p) => (
          <Band key={p.from} g={g} y={g.Y(0)} from={p.from} to={p.to} color="area" testId="iq-band" />
        ))}
        <path d={pieces(g, pair.g, lo, hi, y0, y1)} style={stroke("output", 3)} data-testid="iq-other" />
        <Curve g={g} y={(v) => v} from={Math.max(lo, y0)} to={Math.min(hi, y1)} color="input" n={2} />
        <T x={g.X(names.line[0])} y={g.Y(names.line[1])} size={14} color="input" bold>
          x
        </T>
        <T x={g.X(names.other[0])} y={g.Y(names.other[1])} size={14} color="output" bold>
          {pair.name}
        </T>
        <line x1={g.X(x)} x2={g.X(x)} y1={g.Y(Math.max(0, Math.min(y1, Math.max(x, other || 0))))} y2={g.Y(Math.min(0, Math.max(y0, Math.min(x, other || 0))))} style={{ stroke: cssVar("point"), strokeWidth: 1.5, strokeDasharray: "3 4" }} />
        {inView(x) && <Dot at={[g.X(x), g.Y(x)]} color="input" r={5} testId="iq-on-line" />}
        {inView(other) && <Dot at={[g.X(x), g.Y(other)]} color="output" r={5} testId="iq-on-other" />}
      </g>
      <DragDot g={g} at={at(x)} active={isEnabled("x")} snap={(p) => at(snap(p))} onMove={(p) => update({ x: snap(p) })} testId="iq-dot" />
      <Foot>{where}</Foot>
    </>
  );
}

// ---------- the page's picture ----------

type Kind = "square" | "shift" | "turn" | "distance" | "trap" | "signs" | "chart" | "graphs";
function kindOf(s: FitState): Kind {
  if (s.look === "free") return s.view;
  return ({ try: "square", answer: "square", both: "shift", turn: "turn", within: "distance", guess: "trap", trap: "trap", signs: "signs", graphs: "graphs" } as const)[s.look];
}

function labelFor(s: FitState): string {
  const kind = kindOf(s);
  const x = num(s.x);
  if (kind === "square") return `A number line with the number ${x} and its square ${num(s.x * s.x)}. The number is ${fits(s.x) ? "" : "not "}bigger than its square${s.look === "answer" ? ". The stretch between 0 and 1 is marked, without its ends" : ""}`;
  if (kind === "shift") return `A number line with the numbers above ${num(5 - s.d)} marked. ${bothSides(s.d)}`;
  if (kind === "turn") return s.turn === 1 ? "After a half turn around 0, the numbers 2 and 5 are at −2 and −5. Now −5 is on the left" : "The numbers 2 and 5 on a number line, and the half circles that lead to −2 and −5";
  if (kind === "distance") return `A number line. ${within(s)} marks the numbers between ${num(s.a - s.r)} and ${num(s.a + s.r)}, without the ends`;
  if (kind === "trap") return s.look === "guess" ? "A number line with all numbers below 1 marked" : `Two number lines. The upper one marks all numbers below 1, the lower one only those between 0 and 1. The number ${x} is ${s.x < 1 ? "" : "not "}marked above and ${fits(s.x) ? "" : "not "}marked below`;
  if (kind === "signs") return `A chart of signs. x is negative below 0, 1 − x is negative above 1, and the product is positive only between 0 and 1. At x ${eq(s.x)} the product is ${signWord(s.x * (1 - s.x))}`;
  if (kind === "chart") {
    const [lo, hi] = roots(s);
    return `A chart of signs for ${product(s.p, s.q)}. The product is ${lo === hi ? "never negative" : `negative between ${num(lo)} and ${num(hi)}`}`;
  }
  const pair = PAIRS[pairOf(s)];
  return `The line y = x and the graph of ${pair.name}. The line is above for ${pair.words}. At x ${eq(s.x)} it is ${s.x > pair.g(s.x) ? "above" : "not above"}`;
}

const VIEWS: Record<Kind, (p: Props) => ReactNode> = { square: SquareView, shift: ShiftView, turn: TurnView, distance: DistanceView, trap: TrapView, signs: SignsView, chart: FreeChartView, graphs: GraphsView };

export function Visual(props: Props) {
  const kind = kindOf(props.state);
  const View = VIEWS[kind];
  const free = props.state.look === "free";
  return (
    <MafsFrame key={kind} viewBox={{ x: [0, 1], y: [0, 1] }} ratio={free && kind === "graphs" ? 0.9 : 0.74} minHeight={240} maxHeight={480} label={labelFor(props.state)} testId="iq-main">
      <View {...props} />
    </MafsFrame>
  );
}
