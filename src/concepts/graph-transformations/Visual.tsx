"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { DragDot, NearDots, T, Ticks, Title, graphIn, placeLabels, textScale, type Area, type Graph } from "@/components/graph/kit";
import { AXIS, Arrow, Dot, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { num } from "@/lib/math/terms";
import { cssVar, type PaletteName } from "@/lib/palette";
import { BASES, GRID, H_MAX, K_MAX, addFirst, clock, deg, doubleFirst, followed, formula, hours, one, snapTo, spot, today, yesterday, zigzag, type MoveControl, type MoveState } from "./math";

type Props = ConceptViewProps<MoveState, MoveControl>;
type Point = readonly [number, number];

// ---------- pieces ----------

interface Entry {
  text: string;
  color: PaletteName;
  dashed?: boolean;
}
/** The names of the graphs in one line under the title, each with a piece of its line. */
function Legend({ items }: { items: readonly Entry[] }) {
  const f = usePixelFrame();
  const k = textScale(f);
  const wide = items.map((e) => 24 * k + e.text.length * 6.6 * k);
  const gap = 18 * k;
  const y = f.top + 37 * k;
  const first = (f.left + f.right) / 2 - (wide.reduce((a, b) => a + b, 0) + gap * (items.length - 1)) / 2;
  return (
    <g pointerEvents="none" data-testid="gt-legend">
      {items.map((e, i) => {
        const x = first + wide.slice(0, i).reduce((a, b) => a + b + gap, 0);
        return (
          <g key={i}>
            <line x1={x} x2={x + 18 * k} y1={y} y2={y} style={stroke(e.color, e.dashed ? 2 : 3, e.dashed ? "5 4" : undefined)} />
            <T x={x + 23 * k} y={y} anchor="start" size={12.5} color={e.color} bold={!e.dashed}>
              {e.text}
            </T>
          </g>
        );
      })}
    </g>
  );
}
function Foot({ children }: { children: ReactNode }) {
  const f = usePixelFrame();
  return (
    <T x={(f.left + f.right) / 2} y={f.bottom - 13 * textScale(f)} size={13} testId="gt-foot">
      {children}
    </T>
  );
}

/** A line through places in pixels, cut off at the edges of the graph. */
function cutPath(pts: readonly Px[], { left, right, top, bottom }: Area): string {
  const out: string[] = [];
  let pen: Px | null = null;
  for (let i = 1; i < pts.length; i++) {
    const [p, q] = [pts[i - 1], pts[i]];
    const d = [q[0] - p[0], q[1] - p[1]];
    let [t0, t1] = [0, 1];
    for (const [step, room] of [[-d[0], p[0] - left], [d[0], right - p[0]], [-d[1], p[1] - top], [d[1], bottom - p[1]]]) {
      if (step === 0) {
        if (room < 0) t1 = -1;
      } else if (step < 0) t0 = Math.max(t0, room / step);
      else t1 = Math.min(t1, room / step);
    }
    if (t0 > t1) {
      pen = null;
      continue;
    }
    const at = (t: number): Px => [p[0] + d[0] * t, p[1] + d[1] * t];
    const [a, b] = [at(t0), at(t1)];
    if (!pen || Math.hypot(pen[0] - a[0], pen[1] - a[1]) > 0.01) out.push(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}`);
    out.push(`L${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
    pen = b;
  }
  return out.join("");
}
function Line({ g, pts, color, dashed, testId }: { g: Graph; pts: readonly Point[]; color: PaletteName; dashed?: boolean; testId?: string }) {
  const d = cutPath(
    pts.map(([x, y]): Px => [g.X(x), g.Y(y)]),
    g.area,
  );
  return d ? <path d={d} style={stroke(color, dashed ? 2 : 3.25, dashed ? "6 5" : undefined)} data-testid={testId} /> : null;
}
/** Both axes, when they are in view. */
function Axes({ g }: { g: Graph }) {
  const { left, right, top, bottom } = g.area;
  return (
    <g style={{ stroke: AXIS, strokeWidth: 1.5 }}>
      <line x1={left} x2={right} y1={g.Y(0)} y2={g.Y(0)} />
      <line x1={g.X(0)} x2={g.X(0)} y1={top} y2={bottom} />
    </g>
  );
}
/** Numbers beside the two axes, in the middle of the picture. */
function AxisNumbers({ g, xs, ys, dot }: { g: Graph; xs: readonly number[]; ys: readonly number[]; dot?: Px }) {
  const k = textScale(usePixelFrame());
  const [x0, y0] = [g.X(0), g.Y(0)];
  // A number that the big dot would cover is left out.
  const free = (x: number, y: number) => !dot || Math.hypot(x - dot[0], y - dot[1]) > 19;
  return (
    <g pointerEvents="none">
      {xs.map((v) => (
        <g key={`x${v}`}>
          <line x1={g.X(v)} x2={g.X(v)} y1={y0 - 3} y2={y0 + 3} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
          {free(g.X(v), y0 + 12 * k) && (
            <T x={g.X(v)} y={y0 + 12 * k} size={11}>
              {num(v)}
            </T>
          )}
        </g>
      ))}
      {ys.map((v) => (
        <g key={`y${v}`}>
          <line x1={x0 - 3} x2={x0 + 3} y1={g.Y(v)} y2={g.Y(v)} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
          {free(x0 - 10, g.Y(v)) && (
            <T x={x0 - 7} y={g.Y(v)} anchor="end" size={11}>
              {num(v)}
            </T>
          )}
        </g>
      ))}
    </g>
  );
}
interface Named {
  at: Px;
  text: string;
  color: PaletteName;
  /** Where the label would rather be. */
  first?: "above" | "below" | "right";
  /** With "right": how far to the right, in pixels. */
  by?: number;
}
/** Dots with their places written next to them, clear of each other and of the graphs where there is room. */
function Names({ items, lines, area }: { items: readonly Named[]; lines: readonly Px[]; area: Area }) {
  const k = textScale(usePixelFrame());
  const places = items.map(({ at: [x, y], text, first, by = 12 }) => {
    const up = [
      { x, y: y - 16 * k, anchor: "middle" as const },
      { x: x + 11, y: y - 9 * k, anchor: "start" as const },
      { x: x - 11, y: y - 9 * k, anchor: "end" as const },
    ];
    const down = [
      { x, y: y + 16 * k, anchor: "middle" as const },
      { x: x + 11, y: y + 9 * k, anchor: "start" as const },
      { x: x - 11, y: y + 9 * k, anchor: "end" as const },
    ];
    const places = first === "below" ? [...down, ...up] : first === "right" ? [{ x: x + by, y: y + 1, anchor: "start" as const }, ...up, ...down] : [...up, ...down];
    return { text, places };
  });
  const spots = placeLabels(places, [...lines, ...items.map((i) => i.at)], { left: area.left, right: area.right }, k);
  return (
    <g pointerEvents="none">
      {spots.map(
        (s, i) =>
          s && (
            <T key={i} x={s.x} y={s.y} anchor={s.anchor} size={12.5} bold color={items[i].color} testId={`gt-name-${i}`}>
              {s.text}
            </T>
          ),
      )}
    </g>
  );
}
const range = (from: number, to: number, n: number) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);

// ---------- the two days ----------

const DAY = [4, 18] as const;
const DAY_TITLE: Partial<Record<MoveState["look"], string>> = { warmer: "First: only warmer", guess: "9 am today: where do you look?", later: "Later and warmer", answer: "9 am today" };

function DayView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const c = textScale(f);
  const guess = s.look === "guess";
  const area: Area = { left: f.left + 34 * c, right: f.right - 20 * c, top: f.top + 54 * c, bottom: f.bottom - 50 * c };
  const g = graphIn(f, area, DAY, [6, 25]);
  const at = (t: number, y: number): Px => [g.X(t), g.Y(y)];
  const source = s.t - s.h;
  const old = yesterday(source);
  const now = old + s.k;
  const snap = (p: Px) => snapTo(g.xOf(p[0]), 1, 8, DAY[1]);
  const place = (t: number) => at(t, today(t, s.h, s.k));
  const late = Math.abs(s.h) > 0.02;
  const up = g.Y(old) - g.Y(now);
  const foot = guess ? "yesterday’s 7 am, 9 am or 11 am?" : late ? `${clock(s.t)}: ${hours(s.h)} back it was ${deg(old)}${s.k ? `, plus ${one(s.k)}` : ""}` : `${clock(s.t)}: ${deg(old)} yesterday, ${deg(now)} today`;
  return (
    <>
      <Title testId="gt-title">{s.look === "answer" && s.t !== 9 ? `${clock(s.t)} today` : DAY_TITLE[s.look]}</Title>
      <Legend items={guess ? [{ text: "yesterday", color: "curve", dashed: true }] : [{ text: "yesterday", color: "curve", dashed: true }, { text: "today", color: "output" }]} />
      <g pointerEvents="none">
        <Ticks g={g} xs={[6, 9, 12, 15, 18]} ys={[10, 15, 20, 25]} xText={(v) => clock(v)} yText={(v) => `${v}°`} />
        <line x1={area.left} x2={area.right} y1={area.bottom} y2={area.bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        <Line g={g} pts={range(DAY[0], DAY[1], 120).map((t) => [t, yesterday(t)])} color="curve" dashed testId="gt-old" />
        {guess ? (
          <>
            <line x1={g.X(9)} x2={g.X(9)} y1={area.bottom} y2={g.Y(20.6)} style={{ stroke: cssVar("output"), strokeWidth: 1.75, strokeDasharray: "4 4" }} />
            <T x={g.X(9)} y={g.Y(21.8)} size={20} color="output" bold>
              ?
            </T>
            {[7, 9, 11].map((t) => (
              <g key={t}>
                <Dot at={at(t, yesterday(t))} color="input" />
                <T x={g.X(t) + 9} y={g.Y(yesterday(t)) + 12 * c} anchor="start" size={12.5} color="input" bold>
                  {`${one(yesterday(t))}°`}
                </T>
              </g>
            ))}
          </>
        ) : (
          <>
            <Line g={g} pts={range(DAY[0], DAY[1], 120).map((t) => [t, today(t, s.h, s.k)])} color="output" testId="gt-new" />
            {late && <Arrow from={at(source, old)} to={at(s.t, old)} color="input" width={2.5} head={9} testId="gt-later" />}
            {up > 14 && <Arrow from={at(s.t, old)} to={[g.X(s.t), g.Y(now) + 7]} color="output" width={2.5} head={9} testId="gt-up" />}
            <Dot at={at(source, old)} color="input" testId="gt-source" />
            <T x={g.X(source) + (late ? -2 : 9)} y={g.Y(old) + (late ? 28 : 12) * c} anchor={late ? "middle" : "start"} size={12.5} color="input" bold testId="gt-old-value">
              {`${one(old)}°`}
            </T>
            {late && g.X(s.t) - g.X(source) > 24 && (
              <T x={g.X(source) + 6} y={g.Y(old) + 14 * c} anchor="start" size={12.5} color="input">
                {`${one(s.h)} h later`}
              </T>
            )}
            {(!late || up > 14) && (
              <T x={g.X(s.t) - 8} y={g.Y(now) - 13 * c} anchor="end" size={13.5} color="output" bold testId="gt-new-value">
                {`${one(now)}°`}
              </T>
            )}
          </>
        )}
      </g>
      {!guess && <DragDot g={g} at={place(s.t)} active={isEnabled("t")} snap={(p) => place(snap(p))} onMove={(p) => update({ t: snap(p) })} color="output" testId="gt-now" />}
      <Foot>{foot}</Foot>
    </>
  );
}

// ---------- the zigzag ----------

const WINDOW: Partial<Record<MoveState["look"], { x: Point; y: Point; xs: readonly number[]; ys: readonly number[] }>> = {
  stretch: { x: [-0.35, 4.4], y: [-4.4, 6.5], xs: [2, 3, 4], ys: [-4, -2, 2, 4, 6] },
  squeeze: { x: [-0.5, 8.3], y: [-1.5, 2.7], xs: [1, 2, 3, 4, 5, 6, 7, 8], ys: [-1, 1, 2] },
  mirror: { x: [-4.4, 4.4], y: [-1.5, 2.7], xs: [-4, -3, -2, -1, 1, 2, 3, 4], ys: [-1, 1, 2] },
  order: { x: [-0.35, 4.4], y: [-1.7, 6.9], xs: [1, 2, 3, 4], ys: [2, 4, 6] },
};
const CORNERS = [0, 1, 2, 3, 4] as const;

function ZigzagView({ state: s }: Props) {
  const f = usePixelFrame();
  const c = textScale(f);
  const w = WINDOW[s.look]!;
  const area: Area = { left: f.left + 20 * c, right: f.right - 20 * c, top: f.top + 54 * c, bottom: f.bottom - 32 * c };
  const g = graphIn(f, area, w.x, w.y);
  const px = ([x, y]: Point): Px => [g.X(x), g.Y(y)];
  const old = CORNERS.map((x): Point => [x, zigzag(x)]);

  const mirrored = (x: number, y: number): Point => [x * (1 - 2 * s.turn), y < 0 ? y * (1 - 2 * s.fold) : y];
  const order = s.look === "order";
  const first = order ? old.map(([x, y]): Point => [x, doubleFirst(y, s.stage)]) : s.look === "mirror" ? old.map(([x, y]) => mirrored(x, y)) : old.map(([x, y]): Point => [x / s.b + s.h, s.a * y + s.k]);
  const second = old.map(([x, y]): Point => [x, addFirst(y, s.stage)]);

  const still = (v: number) => v === 0 || v === 1;
  const settled = still(s.turn) && still(s.fold);
  const mirrorName = !settled ? null : s.turn ? "f(−x)" : s.fold ? "|f(x)|" : "f(x)";
  const title = order ? "2f(x) + 1 or 2(f(x) + 1)?" : s.look === "mirror" ? (mirrorName ? `y = ${mirrorName}` : "On the way") : formula({ ...s, base: "zigzag" });
  const top = first[1];
  const moved = Math.hypot(px(top)[0] - px(old[1])[0], px(top)[1] - px(old[1])[1]) > 12;
  const names: Named[] = [{ at: px(old[1]), text: "(1, 2)", color: "curve", first: s.look === "squeeze" && s.b > 1 ? "right" : "above" }];
  if (order) {
    names.length = 0;
    // The lower top lies inside the other graph, so its name goes to the right of both.
    const by = 0.25 * (g.X(1) - g.X(0)) + 14;
    const low = second[1][1] < first[1][1];
    if (s.stage > 0) names.push({ at: px(second[1]), text: `top at ${num(second[1][1])}`, color: "secant", first: low ? "right" : "above", by }, { at: px(first[1]), text: `top at ${num(first[1][1])}`, color: "output", first: low ? "above" : "right", by });
    else names.push({ at: px(old[1]), text: "(1, 2)", color: "curve" });
  } else if (moved) names.push({ at: px(top), text: spot([top[0], top[1]]), color: "output", first: top[1] < 0 ? "below" : "above" });
  const samples = [old, first, ...(order ? [second] : [])].flatMap((pts) => pts.slice(1).flatMap((q, i) => range(0, 1, 24).map((t) => px([pts[i][0] + (q[0] - pts[i][0]) * t, pts[i][1] + (q[1] - pts[i][1]) * t]))));
  const tip = px(top);
  const from = px(old[1]);
  const len = Math.hypot(tip[0] - from[0], tip[1] - from[1]) || 1;
  const near = (p: Px, q: Px, d: number): Px => [p[0] + ((q[0] - p[0]) * d) / len, p[1] + ((q[1] - p[1]) * d) / len];
  const foot = order
    ? s.stage === 0
      ? "the top starts at 2"
      : s.stage === 2
        ? "2 × 2 + 1 = 5, but 2 × (2 + 1) = 6"
        : s.stage === 1
          ? "after one move each"
          : "two moves, in two orders"
    : s.look === "stretch"
      ? "every height times the same number"
      : s.look === "squeeze"
        ? "same heights, at a different x"
        : mirrorName === "f(−x)"
          ? "left and right change places"
          : mirrorName === "|f(x)|"
            ? "what was below the axis is folded up"
            : "";
  const entry: Entry = { text: s.look === "mirror" ? (mirrorName ?? "on the way") : "new graph", color: "output" };
  return (
    <>
      <Title testId="gt-title">{title}</Title>
      <Legend items={order ? [{ text: "double, then + 1", color: "output" }, { text: "+ 1, then double", color: "secant" }] : [{ text: "f(x)", color: "curve", dashed: true }, entry]} />
      <g pointerEvents="none">
        <Axes g={g} />
        <AxisNumbers g={g} xs={w.xs} ys={w.ys} />
        <Line g={g} pts={old} color="curve" dashed testId="gt-old" />
        {order && <Line g={g} pts={second} color="secant" testId="gt-second" />}
        <Line g={g} pts={first} color="output" testId="gt-new" />
        {!order && s.look !== "mirror" && len > 34 && <Arrow from={near(from, tip, 9)} to={near(from, tip, len - 9)} color={s.look === "squeeze" ? "input" : "output"} width={2} head={8} testId="gt-arrow" />}
        {(!order || s.stage === 0) && <Dot at={from} color="curve" r={5} />}
        {order && s.stage > 0 && <Dot at={px(second[1])} color="secant" r={5} />}
        {(moved || order) && s.stage >= 0 && !(order && s.stage === 0) && <Dot at={tip} color="output" r={5.5} testId="gt-top" />}
      </g>
      <Names items={names} lines={samples} area={area} />
      <Foot>{foot}</Foot>
    </>
  );
}

// ---------- any graph ----------

function PlaneView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const c = textScale(f);
  const free = s.look === "free";
  const area: Area = { left: f.left + 8, right: f.right - 8, top: f.top + 50 * c, bottom: f.bottom - (free ? 10 : 30 * c) };
  // One unit is as long across as it is up, so slopes look right.
  const u = (area.bottom - area.top) / 10.4;
  const half = (area.right - area.left) / 2 / u;
  const g = graphIn(f, area, [-half, half], [-5.2, 5.2]);
  const px = ([x, y]: Point): Px => [g.X(x), g.Y(y)];
  const base = BASES[s.base];
  const [lo, hi] = base.domain;
  const steps = base.corners;
  const sample = (from: number, to: number): number[] => {
    const [a, b] = [Math.max(lo, from), Math.min(hi, to)];
    if (b <= a) return [];
    return [...range(a, b, 320), ...(steps ?? []).filter((x) => x > a && x < b)].sort((p, q) => p - q);
  };
  const old = sample(-half, half).map((x): Point => [x, base.f(x)]);
  // The x of the old graph that end up between the left and the right edge.
  const ends = [(-half - s.h) * s.b, (half - s.h) * s.b].sort((p, q) => p - q);
  const now = sample(ends[0], ends[1]).map((x): Point => [x / s.b + s.h, s.a * base.f(x) + s.k]);
  const { from, to } = followed(s);
  const inView = ([x, y]: Point) => Math.abs(x) <= half && Math.abs(y) <= 5.2;
  const dotted = free && inView(to);
  const names: Named[] = free
    ? [
        ...(inView(from) ? [{ at: px(from), text: spot(from), color: "point" as const, first: "below" as const }] : []),
        ...(dotted && (to[0] !== from[0] || to[1] !== from[1]) ? [{ at: px(to), text: spot(to), color: "output" as const }] : []),
      ]
    : [{ at: px([s.h, s.k]), text: spot([s.h, s.k]), color: "output", first: s.a > 0 ? "below" : "above" }];
  // The big dots cover what is behind them.
  const halo = [px([s.h, s.k]), ...(free ? [px(from)] : [])].flatMap(([x, y]) => range(0, 2 * Math.PI, 24).flatMap((t) => [6, 12].map((q): Px => [x + q * Math.cos(t), y + q * Math.sin(t)])));
  const whole = range(-Math.floor(half / 2) * 2, Math.floor(half / 2) * 2, Math.floor(half / 2) * 2).filter((v) => v !== 0 && Math.abs(v) < half - 0.3);
  // Names keep off the numbers on the axes too.
  const taken = [...whole.filter((v) => v % 2 === 0).map((v): Px => [g.X(v), g.Y(0) + 12 * c]), ...[-4, -2, 2, 4].map((v): Px => [g.X(0) - 12, g.Y(v)])].flatMap(([x, y]) => [-5, 0, 5].flatMap((dx) => [-4, 0, 4].map((dy): Px => [x + dx, y + dy])));
  const place = (p: Px): Point => [snapTo(g.xOf(p[0]), GRID, -H_MAX, H_MAX), snapTo(g.yOf(p[1]), GRID, -K_MAX, K_MAX)];
  const follow = (p: Px): Point => {
    const x = snapTo(g.xOf(p[0]), GRID, base.points[0], base.points[1]);
    return [x, base.f(x)];
  };
  const handle = isEnabled("h") && isEnabled("k");
  return (
    <>
      <Title testId="gt-title">{formula(s)}</Title>
      <Legend items={[{ text: s.base === "wave" ? "the wave f(x)" : s.base === "zigzag" ? "the zigzag f(x)" : base.label, color: "curve", dashed: true }, { text: "moved", color: "output" }]} />
      <g pointerEvents="none">
        <Axes g={g} />
        <AxisNumbers g={g} xs={whole.filter((v) => v % 2 === 0)} ys={[-4, -2, 2, 4]} dot={px([s.h, s.k])} />
        <Line g={g} pts={old} color="curve" dashed testId="gt-old" />
        <Line g={g} pts={now} color="output" testId="gt-new" />
        {dotted && (to[0] !== s.h || to[1] !== s.k) && <Dot at={px(to)} color="output" r={5.5} testId="gt-image" />}
      </g>
      <NearDots a={px([s.h, s.k])} b={free && inView(from) ? px(from) : [-999, -999]}>
        <DragDot g={g} at={px([s.h, s.k])} active={handle} snap={(p) => px(place(p))} onMove={(p) => update({ h: place(p)[0], k: place(p)[1] })} color="output" testId="gt-handle" />
        {free && inView(from) && <DragDot g={g} at={px(from)} active={isEnabled("p")} snap={(p) => px(follow(p))} onMove={(p) => update({ p: follow(p)[0] })} color="point" testId="gt-follow" />}
      </NearDots>
      <Names items={names} lines={[...[...old, ...now].map(px), ...halo, ...taken]} area={area} />
      {!free && <Foot>{`(0, 0) has moved to ${spot([s.h, s.k])}`}</Foot>}
    </>
  );
}

// ---------- the page's picture ----------

const DAYS: readonly MoveState["look"][] = ["warmer", "guess", "later", "answer"];
const kind = (s: MoveState) => (DAYS.includes(s.look) ? "day" : WINDOW[s.look] ? "zigzag" : "plane");

function labelFor(s: MoveState): string {
  if (s.look === "guess") return "Yesterday’s temperatures: 11 degrees at 7 am, 14 at 9 am and 17 at 11 am. A question mark stands over 9 am";
  if (kind(s) === "day") return `The temperatures of two days. At ${clock(s.t)} today it is ${deg(today(s.t, s.h, s.k))}. ${hours(s.h)} earlier yesterday it was ${deg(yesterday(s.t - s.h))}`;
  if (s.look === "order") return `The zigzag graph after two moves in two orders. Doubling first, its top is at ${num(doubleFirst(2, s.stage))}. Adding 1 first, it is at ${num(addFirst(2, s.stage))}`;
  if (s.look === "mirror") return `A zigzag graph and its ${s.turn > 0.5 ? "mirror image to the left of the axis" : s.fold > 0.5 ? "copy with the part below the axis folded up" : "copy"}`;
  const { from, to } = followed(s.look === "free" ? s : { ...s, p: kind(s) === "zigzag" ? 1 : 0 });
  return `A graph and its moved copy, ${formula(s)}. The point ${spot(from)} lands on ${spot(to)}`;
}

export function Visual(props: Props) {
  const { state } = props;
  const view = kind(state);
  const free = state.look === "free";
  return (
    <MafsFrame key={view} viewBox={{ x: [0, 1], y: [0, 1] }} ratio={free ? 0.9 : 0.76} minHeight={240} maxHeight={480} label={labelFor(state)} testId="gt-main">
      {view === "day" ? <DayView {...props} /> : view === "zigzag" ? <ZigzagView {...props} /> : <PlaneView {...props} />}
    </MafsFrame>
  );
}
