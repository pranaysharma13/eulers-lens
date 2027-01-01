"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { DragDot, T, Ticks, Title, graphIn, textScale, type Area } from "@/components/graph/kit";
import { AXIS, Arrow, Dot, PAPER, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { eq, num, tidy } from "@/lib/math/terms";
import { cssVar, type PaletteName } from "@/lib/palette";
import {
  CM_MAX,
  CM_STEP,
  COPY_MAX,
  K_MAX,
  K_MIN,
  K_STEP,
  OLD_RATE,
  PARK,
  PARK_SQUARES,
  SALE,
  SHAPES,
  SHAPES_MAX,
  SHAPES_MIN,
  afterBoth,
  backAgain,
  afterFirst,
  bothFactors,
  changeText,
  copyWide,
  factorOf,
  km,
  km2,
  money,
  pairText,
  rateChange,
  signed,
  snapTo,
  whole,
  type RatioControl,
  type RatioState,
} from "./math";

type Props = ConceptViewProps<RatioState, RatioControl>;

/** A line of text at the bottom of the picture. */
function Foot({ children }: { children: ReactNode }) {
  const f = usePixelFrame();
  return (
    <T x={(f.left + f.right) / 2} y={f.bottom - 14 * textScale(f)} size={13} testId="ra-foot">
      {children}
    </T>
  );
}
const fill = (color: PaletteName, opacity: number) => ({ fill: cssVar(color), fillOpacity: opacity });
/** Squares with white seams, cut off at the right and at the top where the width or height isn't whole. */
function Cells({ x, y, size, wide, high, color, opacity }: { x: number; y: number; size: number; wide: number; high: number; color: PaletteName; opacity: (i: number, j: number) => number | [PaletteName, number] }) {
  const cells: ReactNode[] = [];
  for (let j = 0; j < high - 1e-9; j++)
    for (let i = 0; i < wide - 1e-9; i++) {
      const [w, h] = [Math.min(1, wide - i) * size, Math.min(1, high - j) * size];
      const o = opacity(i, j);
      const [c, a] = Array.isArray(o) ? o : [color, o];
      cells.push(<rect key={`${i},${j}`} x={x + i * size} y={y - j * size - h} width={w} height={h} style={{ ...fill(c, a), stroke: PAPER, strokeWidth: size > 14 ? 1.25 : 0.75 }} />);
    }
  return <g>{cells}</g>;
}

// ---------- the map ----------

function RulerView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const room = { top: f.top + 34 * k, bottom: f.bottom - 34 * k };
  const u = Math.min((f.width - 24) / 6, (room.bottom - room.top) / 4);
  const left = (f.left + f.right) / 2 - 3 * u;
  const top = (room.top + room.bottom) / 2 - 2 * u;
  const area: Area = { left, right: left + 6 * u, top, bottom: top + 4 * u };
  // The park's corner sits at (0, 0), half a centimeter from the edges of the paper.
  const g = graphIn(f, area, [-0.5, 5.5], [-0.5, 3.5]);
  const mid = (f.left + f.right) / 2;
  const foot = f.bottom - 15 * k;
  const at = (cm: number): Px => [g.X(cm), g.Y(0)];
  const snap = (p: Px) => snapTo(g.xOf(p[0]), CM_STEP, 0, CM_MAX);
  return (
    <>
      <Title testId="ra-title">The map, 1 : 50,000</Title>
      <g pointerEvents="none">
        <rect x={area.left} y={area.top} width={6 * u} height={4 * u} rx={4} style={{ fill: "none", stroke: "var(--el-border)", strokeWidth: 1.5 }} />
        <Cells x={g.X(0)} y={g.Y(0)} size={u} wide={PARK[0]} high={PARK[1]} color="input" opacity={() => 0.2} />
        <path d={path([at(0), at(4), [g.X(4), g.Y(3)], [g.X(0), g.Y(3)]], true)} style={stroke("input", 2.5)} />
        <T x={g.X(2)} y={g.Y(1.5)} size={15} bold color="input">
          park
        </T>
        <rect x={g.X(0)} y={g.Y(0) - 4} width={Math.max(0, g.X(s.cm) - g.X(0))} height={8} rx={1.5} style={{ fill: cssVar("output") }} data-testid="ra-ruler" />
        {Array.from({ length: CM_MAX + 1 }, (_, i) => (
          <g key={i}>
            <line x1={g.X(i)} x2={g.X(i)} y1={g.Y(0) + 5} y2={g.Y(0) + 9} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
            {i % 2 === 1 || u > 34 ? (
              <T x={g.X(i) + (i ? 0 : 1)} y={g.Y(0) + 15 * Math.min(k, u / 34)} size={10}>
                {i}
              </T>
            ) : null}
          </g>
        ))}
        <T x={mid - 9 * k} y={foot} anchor="end" size={13.5} color="input" bold testId="ra-map-length">
          {`${num(s.cm)} cm on the map`}
        </T>
        <T x={mid} y={foot} size={13.5}>
          →
        </T>
        <T x={mid + 9 * k} y={foot} anchor="start" size={13.5} color="output" bold testId="ra-real-length">
          {`${num(km(s.cm))} km for real`}
        </T>
      </g>
      <DragDot g={g} at={at(s.cm)} active={isEnabled("cm")} snap={(p) => at(snap(p))} onMove={(p) => update({ cm: snap(p) })} color="output" testId="ra-end" />
    </>
  );
}

/** The park on the map beside the real one. Guess: how many km²? Answer: counting squares of 1/4 km². */
function PairView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const answer = s.look === "answer";
  const n = answer ? whole(s.n) : 0;
  const side = 20 * k;
  const gap = 50 * k;
  const c = Math.min((f.width - 24 - 2 * side - gap) / (4 * 2.2), (f.height - 118 * k) / (3 * 1.2));
  const C = 1.2 * c;
  const left = (f.left + f.right) / 2 - (4 * c + 4 * C + gap) / 2;
  const mid = (f.top + 54 * k + f.bottom - 52 * k) / 2;
  const base = mid + 1.5 * C;
  const real = left + 4 * c + gap;
  const shade = (i: number, j: number) => (answer && (2 - j) * 4 + i < n ? 0.62 : 0.2);
  const frameOf = (x: number, size: number, color: PaletteName) => <rect x={x} y={base - 3 * size} width={4 * size} height={3 * size} style={stroke(color, 2.5)} />;
  return (
    <>
      <Title testId="ra-title">{answer ? (n === PARK_SQUARES ? "The real park: 3 km²" : "One map square is 1/4 km²") : "How large is the real park?"}</Title>
      <g pointerEvents="none">
        <Cells x={left} y={base} size={c} wide={4} high={3} color="input" opacity={shade} />
        {frameOf(left, c, "input")}
        <Cells x={real} y={base} size={C} wide={4} high={3} color="output" opacity={shade} />
        {frameOf(real, C, "output")}
        <Arrow from={[left + 4 * c + 9 * k, base - 1.5 * c]} to={[real - 9 * k, base - 1.5 * c]} color="curve" width={2.5} head={9} />
        {!answer && (
          <T x={left + 4 * c + gap / 2} y={base - 1.5 * c - 15 * k} size={13}>
            ?
          </T>
        )}
        {["not to", "scale"].map((word, i) => (
          <T key={word} x={left + 4 * c + gap / 2} y={base - 1.5 * c + (16 + 12 * i) * k} size={10.5}>
            {word}
          </T>
        ))}
        <T x={left + 2 * c} y={base - 3 * c - 13 * k} size={13} color="input" bold>
          map: 12 cm²
        </T>
        <T x={left + 2 * c} y={base + 13 * k} size={12.5} color="input">
          4 cm
        </T>
        {["3", "cm"].map((word, i) => (
          <T key={word} x={left - 7} y={base - 1.5 * c + (i * 14 - 7) * k} size={12.5} color="input" anchor="end">
            {word}
          </T>
        ))}
        <T x={real + 2 * C} y={base - 3 * C - 13 * k} size={13} color="output" bold>
          {answer ? `real: ${num(km2(PARK_SQUARES))} km²` : "real: ? km²"}
        </T>
        <T x={real + 2 * C} y={base + 13 * k} size={12.5} color="output">
          {`${num(km(4))} km`}
        </T>
        {answer &&
          [num(km(3)), "km"].map((word, i) => (
            <T key={word} x={real + 4 * C + 6} y={base - 1.5 * C + (i * 14 - 7) * k} size={12.5} color="output" anchor="start">
              {word}
            </T>
          ))}
      </g>
      <Foot>{answer ? `${n} of 12 squares: ${n} × 1/4 = ${num(km2(n))} km²` : "50,000 times the map’s area, more, or less?"}</Foot>
    </>
  );
}

// ---------- shapes ----------

function ShapesView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const t = textScale(f);
  const box: Area = { left: f.left + 24 * t, right: f.right - 10, top: f.top + 32 * t, bottom: f.bottom - 46 * t };
  const u = Math.min((box.right - box.left) / 9.9, (box.bottom - box.top) / 6.3);
  const left = Math.max(box.left, (f.left + f.right) / 2 - 5 * u);
  const g = graphIn(f, { left, right: left + 9.9 * u, top: box.bottom - 6.3 * u, bottom: box.bottom }, [0, 9.9], [0, 6.3]);
  const k = s.k;
  const rect = (w: number, h: number) => path([[g.X(0), g.Y(0)], [g.X(w), g.Y(0)], [g.X(w), g.Y(h)], [g.X(0), g.Y(h)]], true);
  const at = (q: number): Px => [g.X(4 * q), g.Y(3 * q)];
  const snap = (p: Px) => snapTo((4 * g.xOf(p[0]) + 3 * g.yOf(p[1])) / 25, K_STEP, SHAPES_MIN, SHAPES_MAX);
  const same = Math.abs(k - 1) < 0.2;
  return (
    <>
      <Title testId="ra-title">Same shape: multiply, don’t add</Title>
      <g pointerEvents="none">
        <Ticks g={g} xs={[2, 4, 6, 8]} ys={[2, 4, 6]} />
        <path d={path([[g.X(0), g.Y(0)], [g.X(8.4), g.Y(6.3)]])} style={stroke("slope", 2, "6 5")} />
        <path d={rect(4, 3)} style={{ ...fill("input", 0.2), stroke: cssVar("input"), strokeWidth: 2.25 }} />
        <path d={rect(6, 5)} style={stroke("secant", 2, "5 4")} data-testid="ra-added" />
        <path d={rect(4 * k, 3 * k)} style={{ ...fill("output", 0.1), stroke: cssVar("output"), strokeWidth: 2.5 }} data-testid="ra-multiplied" />
        <line x1={g.X(0)} x2={g.X(9.4)} y1={g.Y(0)} y2={g.Y(0)} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        <line x1={g.X(0)} x2={g.X(0)} y1={g.Y(0)} y2={g.Y(6.3)} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        <Dot at={[g.X(6), g.Y(5)]} color="secant" r={4.5} />
        <T x={g.X(6) - 8} y={g.Y(5) - 11 * t} anchor="end" size={12.5} color="secant" bold>
          + 2 each: 6 : 5
        </T>
        {!same && (
          <>
            <Dot at={at(1)} color="input" r={4.5} />
            <T x={g.X(4) + 8} y={g.Y(3) + 9 * t} anchor="start" size={12.5} color="input" bold>
              4 : 3
            </T>
          </>
        )}
        <T x={g.X(4 * k) + 9} y={g.Y(3 * k) + (same ? 9 : 11) * t} anchor="start" size={12.5} color="output" bold testId="ra-pair">
          {pairText(4 * k, 3 * k)}
        </T>
      </g>
      <DragDot g={g} at={at(k)} active={isEnabled("k")} snap={(p) => at(snap(p))} onMove={(p) => update({ k: snap(p) })} color="output" testId="ra-corner" />
      <Foot>all 4 : 3 rectangles end on one line</Foot>
    </>
  );
}

function CopiesView({ state: s }: Props) {
  const f = usePixelFrame();
  const t = textScale(f);
  const k = s.k;
  const room = { top: f.top + 54 * t, bottom: f.bottom - 50 * t };
  const gap = 46 * t;
  const a = Math.min((f.width - 24 - gap - 34 * t) / 5, (room.bottom - room.top) / K_MAX);
  const left = (f.left + f.right) / 2 - (5 * a + gap + 24 * t) / 2;
  const big = left + a + gap;
  const y = room.bottom;
  return (
    <>
      <Title testId="ra-title">{k === 1 ? "The same size" : `${num(k)} times as long, ${num(k * k)} times the area`}</Title>
      <g pointerEvents="none">
        <Cells x={left} y={y} size={a} wide={1} high={1} color="input" opacity={() => 0.6} />
        <T x={left + a / 2} y={y - a - 12 * t} size={13} color="input" bold>
          1
        </T>
        <T x={left + a / 2} y={y + 14 * t} size={12.5}>
          before
        </T>
        <Cells x={big} y={y} size={a} wide={k} high={k} color="output" opacity={(i, j) => (i === 0 && j === 0 ? 0.6 : 0.24)} />
        <rect x={big} y={y - k * a} width={k * a} height={k * a} style={stroke("output", 2.25)} data-testid="ra-copies" />
        <T x={big + (k * a) / 2} y={y - k * a - 12 * t} size={13} color="output" bold testId="ra-count">
          {k === 1 ? "1 square" : `${num(k * k)} squares`}
        </T>
        <T x={big + (k * a) / 2} y={y + 14 * t} size={12.5}>
          {`× ${num(k)}`}
        </T>
        <T x={big + k * a + 7} y={y - (k * a) / 2} size={12.5} anchor="start">
          {`× ${num(k)}`}
        </T>
      </g>
      <Foot>{`once along, once across: ${num(k)} × ${num(k)} ${eq(k * k)}`}</Foot>
    </>
  );
}

function FreeShapeView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const t = textScale(f);
  const k = s.k;
  const shape = SHAPES[s.shape];
  const box: Area = { left: f.left + 16, right: f.right - 16, top: f.top + 36 * t, bottom: f.bottom - 50 * t };
  const u = Math.min((box.right - box.left) / 16.4, (box.bottom - box.top) / 12.2);
  const left = (f.left + f.right) / 2 - 8 * u;
  const g = graphIn(f, { left, right: left + 16.4 * u, top: box.bottom - 12.2 * u, bottom: box.bottom }, [0, 16.4], [0, 12.2]);
  const outline = (q: number) => path(shape.corners.map(([x, y]): Px => [g.X(x * q), g.Y(y * q)]), true);
  const at = (q: number): Px => [g.X(4 * q), g.Y(0)];
  const snap = (p: Px) => snapTo(g.xOf(p[0]) / 4, K_STEP, K_MIN, K_MAX);
  return (
    <>
      <Title testId="ra-title">{k === 1 ? "The same size" : `Lengths × ${num(k)}, area × ${num(k * k)}`}</Title>
      <g pointerEvents="none">
        <path d={outline(k)} style={{ ...fill("output", 0.2), stroke: "none" }} />
        {/* Every old square has become a square of k by k. */}
        {[1, 2].map((j) => (
          <line key={`h${j}`} x1={g.X(0)} x2={g.X(shape.reach(j) * k)} y1={g.Y(j * k)} y2={g.Y(j * k)} style={{ stroke: cssVar("output"), strokeOpacity: 0.45, strokeWidth: 1 }} />
        ))}
        {[1, 2, 3].map((i) => (
          <line key={`v${i}`} x1={g.X(i * k)} x2={g.X(i * k)} y1={g.Y(0)} y2={g.Y(shape.rise(i) * k)} style={{ stroke: cssVar("output"), strokeOpacity: 0.45, strokeWidth: 1 }} />
        ))}
        <path d={outline(1)} style={{ ...fill("input", 0.45), stroke: cssVar("input"), strokeWidth: 2 }} data-testid="ra-old" />
        <path d={outline(k)} style={stroke("output", 2.5)} data-testid="ra-new" />
        <line x1={g.X(0) - 4} x2={g.X(16.4)} y1={g.Y(0)} y2={g.Y(0)} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
        <T x={(f.left + f.right) / 2 - 8} y={f.bottom - 31 * t} anchor="end" size={13} color="input" bold>
          {`before: ${shape.area} squares`}
        </T>
        <T x={(f.left + f.right) / 2 + 8} y={f.bottom - 31 * t} anchor="start" size={13} color="output" bold>
          {`after: ${num(shape.area * k * k)}`}
        </T>
      </g>
      <DragDot g={g} at={at(k)} active={isEnabled("k")} snap={(p) => at(snap(p))} onMove={(p) => update({ k: snap(p) })} color="output" testId="ra-corner" />
      <Foot>{`${shape.area} × ${num(k)} × ${num(k)} ${eq(shape.area * k * k)}`}</Foot>
    </>
  );
}

// ---------- percent ----------

function SheetView({ state: s }: Props) {
  const f = usePixelFrame();
  const t = textScale(f);
  const wide = copyWide(s.copy);
  const copied = s.copy > 100;
  const n = whole(s.n);
  const room = { top: f.top + 32 * t, bottom: f.bottom - 32 * t };
  const text = 104 * t;
  const most = COPY_MAX / 10;
  const c = Math.min((f.width - 20 - text) / most, (room.bottom - room.top) / most);
  const left = (f.left + f.right) / 2 - (most * c + text) / 2;
  const y = room.bottom;
  const tx = left + most * c + 12 * t;
  const more = tidy(wide * wide - 100);
  return (
    <>
      <Title testId="ra-title">{copied ? `A copy at ${num(s.copy)}%` : `${n}% is ${n} out of 100`}</Title>
      <g pointerEvents="none">
        <Cells
          x={left}
          y={y}
          size={c}
          wide={wide}
          high={wide}
          color="input"
          opacity={(i, j) => (i >= 10 || j >= 10 ? (["output", 0.42] as [PaletteName, number]) : !copied && (9 - j) * 10 + i < n ? 0.85 : copied ? 0.34 : 0.16)}
        />
        {copied ? (
          <>
            <T x={tx} y={y - 7.2 * c} anchor="start" size={13} color="input" bold>
              100 old
            </T>
            <T x={tx} y={y - 7.2 * c + 19 * t} anchor="start" size={13} color="output" bold testId="ra-more">
              {`+ ${num(more)}`}
            </T>
            <T x={tx} y={y - 7.2 * c + 38 * t} anchor="start" size={13} bold testId="ra-squares">
              {eq(wide * wide)}
            </T>
          </>
        ) : (
          <>
            <T x={left + 10 * c + 14 * t} y={y - 6 * c} anchor="start" size={13} color="input" bold>
              {`${n} of 100`}
            </T>
            <T x={left + 10 * c + 14 * t} y={y - 6 * c + 19 * t} anchor="start" size={13}>
              {`factor ${num(n / 100)}`}
            </T>
          </>
        )}
      </g>
      <Foot>{copied ? `${num(wide)} wide, ${num(wide)} high: ${num(wide * wide)} squares` : "a sheet of 10 by 10 squares"}</Foot>
    </>
  );
}

interface Bar {
  value: number;
  label: string;
  color: PaletteName;
}
function BarsView({ state: s }: Props) {
  const f = usePixelFrame();
  const t = textScale(f);
  const { look } = s;
  const sale = look === "before";
  const [mid, end] = [afterFirst(s), afterBoth(s)];
  const step = (p: number) => `${changeText(p)}: × ${num(factorOf(p))}`;
  const bars: Bar[] = [
    { value: s.price, label: "before", color: "input" },
    { value: mid, label: step(s.p1), color: "output" },
    ...(sale ? [] : [{ value: end, label: `then ${step(s.p2)}`, color: "secant" as const }]),
  ];
  const most = look === "updown" ? 125 : sale ? 100 : Math.max(...bars.map((b) => b.value));
  const target = sale ? SALE : s.price;
  const left = f.left + 14;
  const X = (v: number) => left + ((f.right - 78 * t - left) * v) / most;
  const room = { top: f.top + 34 * t, bottom: f.bottom - 30 * t };
  const row = (room.bottom - room.top) / bars.length;
  const h = Math.min(34 * t, row - 24 * t);
  const title = sale ? `25% off. Sale price: ${money(SALE)}` : look === "updown" ? (backAgain(s) ? "Exactly back" : "Up 25%, and back?") : `In all: × ${num(bothFactors(s))}`;
  const foot = sale
    ? mid === SALE
      ? `${money(s.price)} × 0.75 = ${money(SALE)}`
      : `${money(s.price)} would become ${money(mid)}`
    : `${num(factorOf(s.p1))} × ${num(factorOf(s.p2))} ${eq(bothFactors(s))}, so ${signed(tidy((bothFactors(s) - 1) * 100))}`;
  return (
    <>
      <Title testId="ra-title">{title}</Title>
      <g pointerEvents="none">
        {bars.map((b, i) => {
          const y = room.top + i * row + 19 * t;
          // The dashed line must not run through the number, so a number that would touch it moves to its other side.
          const end = X(b.value) + 9;
          const crossed = X(target) > end - 6 && X(target) < end + (money(b.value).length * 8 + 4) * t;
          return (
            <g key={i}>
              <T x={left} y={y - 9 * t} anchor="start" size={12.5}>
                {b.label}
              </T>
              <rect x={left} y={y} width={Math.max(0, X(b.value) - left)} height={h} rx={2} style={{ ...fill(b.color, 0.3), stroke: cssVar(b.color), strokeWidth: 2 }} data-testid={`ra-bar-${i}`} />
              <T x={crossed ? X(target) + 9 : end} y={y + h / 2} anchor="start" size={13.5} color={b.color} bold testId={`ra-value-${i}`}>
                {money(b.value)}
              </T>
            </g>
          );
        })}
        <line x1={X(target)} x2={X(target)} y1={room.top + 17 * t} y2={room.bottom - row + 19 * t + h + 4} style={stroke("curve", 1.75, "5 4")} data-testid="ra-target" />
      </g>
      <Foot>{foot}</Foot>
    </>
  );
}

function PointsView({ state: s }: Props) {
  const f = usePixelFrame();
  const t = textScale(f);
  const q = whole(s.rate);
  const room = { top: f.top + 36 * t, bottom: f.bottom - 54 * t };
  const c = Math.min((f.width - 28) / 23, (room.bottom - room.top) / 10);
  const left = (f.left + f.right) / 2 - 11.5 * c;
  const y = (room.top + room.bottom) / 2 + 5 * c;
  const index = (i: number, j: number) => (9 - j) * 10 + i;
  const diff = q - OLD_RATE;
  const pts = `${Math.abs(diff)} percentage point${Math.abs(diff) === 1 ? "" : "s"}`;
  return (
    <>
      <Title testId="ra-title">{`From ${OLD_RATE}% to ${q}%`}</Title>
      <g pointerEvents="none">
        <Cells x={left} y={y} size={c} wide={10} high={10} color="input" opacity={(i, j) => (index(i, j) < OLD_RATE ? 0.85 : 0.14)} />
        <Cells x={left + 13 * c} y={y} size={c} wide={10} high={10} color="input" opacity={(i, j) => (index(i, j) < Math.min(q, OLD_RATE) ? 0.85 : index(i, j) < q ? ["output", 0.9] : 0.14)} />
        <T x={left + 5 * c} y={y + 14 * t} size={13} color="input" bold>
          {`${OLD_RATE} of 100`}
        </T>
        <T x={left + 18 * c} y={y + 14 * t} size={13} color="output" bold>
          {`${q} of 100`}
        </T>
      </g>
      <Foot>{diff === 0 ? "no change" : `${diff > 0 ? "+" : "−"}${pts}, and ${signed(rateChange(s.rate))}`}</Foot>
    </>
  );
}

// ---------- the page's picture ----------

function labelFor(s: RatioState): string {
  if (s.view === "percent") {
    if (s.look === "sheet")
      return s.copy > 100
        ? `A sheet of 10 by 10 squares, copied at ${num(s.copy)}%. The copy is ${num(copyWide(s.copy))} old squares wide and high and has the area ${num(copyWide(s.copy) ** 2)}`
        : `A sheet of 100 squares. ${whole(s.n)} of them are colored`;
    if (s.look === "points") return `Two sheets of 100 squares. On the first, ${OLD_RATE} are colored, on the second ${whole(s.rate)}`;
    if (s.look === "before") return `Two bars: the old price ${money(s.price)}, and ${money(afterFirst(s))} after 25% off. A dashed line marks ${money(SALE)}`;
    return `Three bars: the price ${money(s.price)}, then ${money(afterFirst(s))} (${changeText(s.p1)}), then ${money(afterBoth(s))} (${changeText(s.p2)})`;
  }
  switch (s.look) {
    case "ruler":
      return `A map with a park of 4 by 3 centimeters. The ruler shows ${num(s.cm)} cm, which is ${num(km(s.cm))} km for real`;
    case "guess":
      return "The park on the map, 4 by 3 centimeters, beside the real park, 2 kilometers long. Its area is the question";
    case "answer":
      return `The park on the map and the real park, 2 by 1.5 kilometers, each cut into 12 squares. ${whole(s.n)} squares are counted: ${num(km2(whole(s.n)))} square kilometers`;
    case "shapes":
      return `Rectangles with a corner at 0. The opposite corners of 4 : 3 and of ${num(4 * s.k)} : ${num(3 * s.k)} lie on one line through 0. The corner of 6 : 5 lies above it`;
    case "copies":
      return `A square, and one with sides ${num(s.k)} times as long. It has the area of ${num(s.k ** 2)} small squares`;
    default:
      return `${SHAPES[s.shape].label} with the area ${SHAPES[s.shape].area}, and the same shape with every length times ${num(s.k)}. Its area is ${num(SHAPES[s.shape].area * s.k ** 2)}`;
  }
}

function Inner(props: Props) {
  const s = props.state;
  if (s.view === "percent") return s.look === "sheet" ? <SheetView {...props} /> : s.look === "points" ? <PointsView {...props} /> : <BarsView {...props} />;
  switch (s.look) {
    case "ruler":
      return <RulerView {...props} />;
    case "guess":
    case "answer":
      return <PairView {...props} />;
    case "shapes":
      return <ShapesView {...props} />;
    case "copies":
      return <CopiesView {...props} />;
    default:
      return <FreeShapeView {...props} />;
  }
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.75} minHeight={240} maxHeight={480} label={labelFor(props.state)} testId="ra-main">
      <Inner {...props} />
    </MafsFrame>
  );
}
