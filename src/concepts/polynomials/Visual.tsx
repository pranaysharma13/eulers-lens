"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Axes, AxisNumbers, DragDot, Foot, NearDots, PointNames, Strip, T, Title, cutPath, graphIn, textScale, type Area, type Graph, type NamedPoint } from "@/components/graph/kit";
import { AXIS, Arrow, Dot, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { big, num, tidy } from "@/lib/math/terms";
import { cssVar, type PaletteName } from "@/lib/palette";
import { EXAMPLES, GRID, ROOT_MAX, coefsOf, ends, factored, heightAt, leftOver, meetings, minus, named, polyText, realRoots, rootsOf, scaleFor, signParts, snapTo, timesWord, valueOf, worked, yIs, type PolyControl, type PolyState } from "./math";

type Props = ConceptViewProps<PolyState, PolyControl>;
type Fn = (x: number) => number;
type Range = readonly [number, number];

// ---------- pieces ----------

const points = (g: Graph, y: Fn, [from, to]: Range, n = 320): Px[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / n;
    return [g.X(x), g.Y(y(x))];
  });
function Line({ g, pts, color, dashed, opacity, testId }: { g: Graph; pts: readonly Px[]; color: PaletteName; dashed?: boolean; opacity?: number; testId?: string }) {
  const d = cutPath(pts, g.area);
  return d ? <path d={d} style={stroke(color, dashed ? 2 : 3.25, dashed ? "6 5" : undefined)} opacity={opacity} data-testid={testId} /> : null;
}
/** The names of the curves in one line under the title, each with a piece of its line. */
function Legend({ items }: { items: readonly { text: string; color: PaletteName; dashed?: boolean }[] }) {
  const f = usePixelFrame();
  const k = textScale(f);
  const wide = items.map((e) => 24 * k + e.text.length * 6.6 * k);
  const gap = 18 * k;
  const y = f.top + 38 * k;
  const first = (f.left + f.right) / 2 - (wide.reduce((a, b) => a + b, 0) + gap * (items.length - 1)) / 2;
  return (
    <g pointerEvents="none">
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
/** A dashed line from the axis to a height, with a dot at its end. */
function Drop({ g, x, y, color, testId }: { g: Graph; x: number; y: number; color: PaletteName; testId?: string }) {
  return (
    <g pointerEvents="none">
      <line x1={g.X(x)} x2={g.X(x)} y1={g.Y(0)} y2={g.Y(y)} style={{ stroke: cssVar(color), strokeWidth: 2, strokeDasharray: "5 4" }} />
      <Dot at={[g.X(x), g.Y(y)]} color={color} r={6} testId={testId} />
    </g>
  );
}
/** Where + and − stand under the graph. */
function Signs({ g, y, s, range }: { g: Graph; y: number; s: PolyState; range: Range }) {
  const k = textScale(usePixelFrame());
  return <Strip g={g} y={y} height={17 * k} color="area" testId="po-signs" parts={signParts(s, range[0], range[1]).map((p) => ({ from: p.from, to: p.to, text: p.sign > 0 ? "above (+)" : "below (−)", short: p.sign > 0 ? "+" : "−", strong: p.sign > 0 }))} />;
}
/** Roots at the same place are drawn on top of each other, like a pile. Returns how many lie under root i; between whole numbers it slides. */
const pileOf = (roots: readonly number[], i: number) => roots.slice(0, i).reduce((n, r) => n + Math.max(0, 1 - Math.abs(r - roots[i]) / 0.5), 0);

const STORY: Range = [-3.3, 6.3];
/** The area under the title, with room for what stands below the graph. */
function useArea(below: number, above = 30): Area {
  const f = usePixelFrame();
  const k = textScale(f);
  return { left: f.left + 12, right: f.right - 12, top: f.top + above * k, bottom: f.bottom - below * k };
}
/** Numbers on the axes. Text on top of a curve is hard to read, so names also keep off them. */
const axisSpots = (g: Graph, xs: readonly number[], ys: readonly number[], k: number): Px[] =>
  [...xs.map((v): Px => [g.X(v), g.Y(0) + 12 * k]), ...ys.map((v): Px => [g.X(0) - 14, g.Y(v)])].flatMap(([x, y]) => [-6, 0, 6].flatMap((dx) => [-5, 0, 5].map((dy): Px => [x + dx, y + dy])));
const rootName = (g: Graph, r: number): NamedPoint => ({ at: [g.X(r), g.Y(0)], text: num(r), color: "input", first: "below" });

// ---------- step 1: powers ----------

function PowersView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const area = useArea(32);
  const g = graphIn(f, area, [-3.6, 3.6], [-5.4, 5.4]);
  const c = EXAMPLES[s.deg];
  const turns = realRoots(c.slice(1).map((v, i) => v * (i + 1))).length;
  return (
    <>
      <Title testId="po-title">{`y = ${polyText(c)}`}</Title>
      <g pointerEvents="none">
        <Axes g={g} />
        <AxisNumbers g={g} xs={[-3, -2, -1, 1, 2, 3]} ys={[-4, -2, 2, 4]} />
        <Line g={g} pts={points(g, (x) => valueOf(c, x), [-3.6, 3.6])} color="curve" testId="po-curve" />
        {realRoots(c.slice(1).map((v, i) => v * (i + 1))).map((x) => (
          <Dot key={x} at={[g.X(x), g.Y(valueOf(c, x))]} color="output" r={5} testId="po-turn" />
        ))}
        {turns > 0 && (
          <T x={f.right - 14} y={f.top + 44 * k} anchor="end" size={12.5} color="output" bold>
            {turns === 1 ? "turns once" : `turns ${timesWord(turns)}`}
          </T>
        )}
      </g>
      <Foot testId="po-foot">{s.deg === 1 ? "degree 1: a straight line" : `highest power ${["", "", "x²", "x³", "x⁴"][s.deg]}, so the degree is ${s.deg}`}</Foot>
    </>
  );
}

// ---------- the curve with roots at −2, 1 and 5 ----------

const CUBIC: Record<"roots" | "scale" | "guess" | "touch" | "answer", { y: Range; ys: readonly number[] }> = {
  roots: { y: [-27, 22], ys: [-20, -10, 10, 20] },
  scale: { y: [-27, 22], ys: [-20, -10, 10, 20] },
  guess: { y: [-14, 15], ys: [-10, 10] },
  touch: { y: [-14, 15], ys: [-10, 10] },
  answer: { y: [-14, 15], ys: [-10, 10] },
};

function CubicView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const look = s.look as keyof typeof CUBIC;
  const touch = look === "touch";
  const reader = look === "roots" || look === "answer";
  const area = useArea(touch ? 56 : 32);
  const g = graphIn(f, area, STORY, CUBIC[look].y);
  const ys = CUBIC[look].ys;
  const roots = rootsOf(s);
  const curve = points(g, (x) => heightAt(s, x), STORY);
  const places = [...new Set(roots)];
  const height = heightAt(s, s.x);
  const snap = (p: Px) => snapTo(g.xOf(p[0]), GRID, -3, 6);
  // The dot that is dragged stays on the axis, so it is easy to find.
  const at = (x: number): Px => [g.X(x), g.Y(0)];
  const c = coefsOf(s);
  const names: NamedPoint[] = [
    ...places.map((r) => rootName(g, r)),
    ...(look === "scale" || look === "answer" ? [{ at: [g.X(0), g.Y(c[0])] as Px, text: look === "scale" ? big(c[0]) : "(0, 5)", color: "point" as const, first: "right" as const }] : []),
    ...(reader && s.x !== 0 && tidy(height) !== 0 ? [{ at: [g.X(s.x), g.Y(height)] as Px, text: big(height), color: "output" as const, first: height < 0 ? ("below" as const) : ("above" as const) }] : []),
  ];
  const title = { roots: factored(s), scale: yIs(factored(s)), guess: "What happens where 1 and 5 meet?", touch: yIs(factored(s)), answer: "y = ½(x + 2)(x − 1)(x − 5)" }[look];
  const foot: ReactNode = {
    roots: worked(s, s.x),
    scale: s.a === 0.5 ? "a = ½: through (0, 5)" : `at x = 0 the height is ${big(c[0])}`.replace("is ≈", "≈"),
    guess: "crosses, touches, or comes off?",
    touch: places.length === 3 ? "three places, three crossings" : places.length === 2 ? "two at 3: + on both sides, so it only touches" : "three at 3: it crosses, but flat",
    answer: worked(s, s.x),
  }[look];
  const arrow = g.Y(0) - 34 * k;
  return (
    <>
      <Title testId="po-title">{title}</Title>
      <g pointerEvents="none">
        <Axes g={g} />
        <AxisNumbers g={g} xs={[]} ys={ys} />
        {look === "scale" && <Line g={g} pts={points(g, (x) => heightAt({ ...s, a: 1 }, x), STORY)} color="curve" dashed testId="po-one" />}
        <Line g={g} pts={curve} color={look === "scale" ? "output" : "curve"} testId="po-curve" />
        {look === "scale" && <Dot at={[g.X(0), g.Y(c[0])]} color="point" testId="po-zero" />}
        {look === "answer" && <Dot at={[g.X(0), g.Y(5)]} color="point" r={5.5} testId="po-given" />}
        {look === "guess" && (
          <>
            <Arrow from={[g.X(1) + 9, arrow]} to={[g.X(3) - 12, arrow]} color="input" width={2.5} head={9} />
            <Arrow from={[g.X(5) - 9, arrow]} to={[g.X(3) + 12, arrow]} color="input" width={2.5} head={9} />
            <T x={g.X(3)} y={arrow} size={20} color="output" bold>
              ?
            </T>
          </>
        )}
        {roots.map((r, i) => (
          <Dot key={i} at={[g.X(r), g.Y(0) - 12 * pileOf(roots, i)]} color="input" r={5.5} testId="po-root" />
        ))}
        {reader && <Drop g={g} x={s.x} y={height} color="output" testId="po-height" />}
      </g>
      {touch && <Signs g={g} y={area.bottom + 7 * k} s={s} range={STORY} />}
      {reader && <DragDot g={g} at={at(s.x)} active={isEnabled("x")} snap={(p) => at(snap(p))} onMove={(p) => update({ x: snap(p) })} color="output" testId="po-x" />}
      <PointNames testId="po-name" items={names} lines={[...curve, ...(look === "scale" ? points(g, (x) => heightAt({ ...s, a: 1 }, x), STORY) : []), ...axisSpots(g, [], ys, k), ...roots.flatMap((r) => [-5, 0, 5].map((d): Px => [g.X(r) + d, g.Y(0) - 4]))]} area={area} />
      <Foot testId="po-foot">{foot}</Foot>
    </>
  );
}

// ---------- far out ----------

function FarView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const area = useArea(32, 52);
  const w = s.wide;
  const reach = 1.1 * w;
  const top = 0.5 * reach ** 3 * 1.02;
  const g = graphIn(f, area, [-reach, reach], [-top, top]);
  const cube: Fn = (x) => 0.5 * x ** 3;
  const [low, high] = [heightAt(s, w), cube(w)];
  return (
    <>
      <Title testId="po-title">Zoom out, and the lower powers fade</Title>
      <Legend items={[{ text: "the curve", color: "curve" }, { text: "½x³ alone", color: "output", dashed: true }]} />
      <g pointerEvents="none">
        <Axes g={g} />
        <AxisNumbers g={g} xs={[-w, w]} ys={[]} />
        <Line g={g} pts={points(g, cube, [-reach, reach])} color="output" dashed testId="po-cube" />
        <Line g={g} pts={points(g, (x) => heightAt(s, x), [-reach, reach])} color="curve" testId="po-curve" />
        <line x1={g.X(w)} x2={g.X(w)} y1={g.Y(0)} y2={g.Y(high)} style={{ stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "3 4" }} />
        <Dot at={[g.X(w), g.Y(high)]} color="output" r={5} testId="po-cube-dot" />
        <Dot at={[g.X(w), g.Y(low)]} color="curve" r={5} testId="po-curve-dot" />
        <T x={g.X(w) - 12} y={g.Y(high) - 2 * k} anchor="end" size={12.5} color="output" bold testId="po-cube-value">
          {big(high)}
        </T>
        <T x={g.X(w) + 8} y={g.Y(0) + 30 * k} anchor="end" size={12.5} color="curve" bold testId="po-curve-value">
          {`curve: ${big(low)}`}
        </T>
      </g>
      <Foot testId="po-foot">left end down, right end up</Foot>
    </>
  );
}

// ---------- a level line ----------

function LevelView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const area = useArea(32);
  const range: Range = [-4.3, 2.3];
  const g = graphIn(f, area, range, [-3, 7]);
  const curve = points(g, (x) => heightAt(s, x), range);
  const { count, xs } = meetings(s);
  const snap = (p: Px) => snapTo(g.yOf(p[1]), GRID, -2, 6);
  const at = (v: number): Px => [g.X(1.9), g.Y(v)];
  const label = named("level", s.level);
  return (
    <>
      <Title testId="po-title">{`y = ${factored(s)} = ${polyText(coefsOf(s))}`}</Title>
      <g pointerEvents="none">
        <Axes g={g} />
        <AxisNumbers g={g} xs={[-4, -2, -1, 1, 2]} ys={[-2, 2, 4, 6].filter((v) => Math.abs(v - s.level) > 0.5)} />
        <Line g={g} pts={curve} color="curve" testId="po-curve" />
        <line x1={area.left} x2={area.right} y1={g.Y(s.level)} y2={g.Y(s.level)} style={{ stroke: cssVar("secant"), strokeWidth: 2.75 }} data-testid="po-level" />
        {xs.map((x) => (
          <Dot key={x} at={[g.X(x), g.Y(s.level)]} color="output" testId="po-meet" />
        ))}
        <T x={area.left + 2} y={g.Y(s.level) - 11 * k} anchor="start" size={13} color="secant" bold testId="po-level-name">
          {label}
        </T>
      </g>
      <PointNames testId="po-name" items={[{ ...rootName(g, -3), first: "above" }]} lines={[...curve, ...axisSpots(g, [-4, -2], [], k)]} area={area} />
      <DragDot g={g} at={at(s.level)} active={isEnabled("level")} snap={(p) => at(snap(p))} onMove={(p) => update({ level: snap(p) })} color="secant" testId="po-level-dot" />
      <Foot testId="po-foot">{`the line meets the curve ${timesWord(count)}`}</Foot>
    </>
  );
}

// ---------- taking out factors ----------

function FactorView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const area = useArea(32, 52);
  const g = graphIn(f, area, STORY, [-26, 20]);
  const left = leftOver(s.out);
  const whole = points(g, (x) => heightAt(s, x), STORY);
  const now = points(g, (x) => valueOf(left, x), STORY);
  const taken = [1, -2, 5].slice(0, s.out);
  const open = [1, -2, 5].slice(s.out);
  const names: NamedPoint[] = [1, -2, 5].map((r) => rootName(g, r));
  return (
    <>
      <Title testId="po-title">{s.out === 0 ? polyText(left) : `${taken.map((r) => `(${minus(r)})`).join("")}${s.out === 1 ? `(${polyText(left)})` : s.out === 2 ? `(${polyText(left)})` : " · 1"}`}</Title>
      <Legend items={s.out === 0 ? [{ text: "the whole curve, degree 3", color: "curve" }] : [{ text: "the whole curve", color: "curve", dashed: true }, { text: `what is left, degree ${3 - s.out}`, color: "output" }]} />
      <g pointerEvents="none">
        <Axes g={g} />
        <AxisNumbers g={g} xs={[]} ys={[-20, 10]} />
        <Line g={g} pts={whole} color="curve" dashed={s.out > 0} testId="po-curve" />
        {s.out > 0 && <Line g={g} pts={now} color="output" testId="po-left" />}
        {open.map((r) => (
          <Dot key={r} at={[g.X(r), g.Y(0)]} color="input" testId="po-open" />
        ))}
        {taken.map((r) => (
          <circle key={r} cx={g.X(r)} cy={g.Y(0)} r={5.5} style={{ fill: "var(--el-surface)", stroke: cssVar("input"), strokeWidth: 2 }} data-testid="po-taken" />
        ))}
      </g>
      <PointNames testId="po-name" items={names} lines={[...whole, ...(s.out ? now : []), ...axisSpots(g, [], [-20, 10], k)]} area={area} />
      <Foot testId="po-foot">{s.out === 3 ? "a 1 is left, and it has no roots" : `what is left has ${s.out === 2 ? "1 root" : `${3 - s.out} roots`}: ${open.map(num).sort((p, q) => Number(p.replace("−", "-")) - Number(q.replace("−", "-"))).join(", ").replace(/, (?=[^,]*$)/, " and ")}`}</Foot>
    </>
  );
}

// ---------- Explore ----------

const FREE: Range = [-5.8, 5.8];

function FreeView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const area = useArea(56);
  const { top, every } = scaleFor(s);
  const g = graphIn(f, area, FREE, [-1.12 * top, 1.12 * top]);
  const roots = rootsOf(s);
  const curve = points(g, (x) => heightAt(s, x), FREE);
  const ys = [-2, -1, 1, 2].map((v) => v * every).filter((v) => Math.abs(v) <= top && (s.level === 0 || Math.abs(g.Y(v) - g.Y(s.level)) > 9 * k));
  // Above its line, or below it and then also below the numbers of the x-axis.
  const levelName = s.level > 0 ? g.Y(s.level) - 11 * k : Math.max(g.Y(s.level) + 11 * k, g.Y(0) + 27 * k);
  const { count, xs } = meetings(s);
  const c = coefsOf(s);
  const xsOn = [-4, -2, 2, 4].filter((v) => !roots.includes(v));
  const place = (i: number): Px => [g.X(roots[i]), g.Y(0) - 20 * pileOf(roots, i)];
  const snap = (p: Px) => snapTo(g.xOf(p[0]), 1, -ROOT_MAX, ROOT_MAX);
  const near = (i: number): Px => {
    const [x, y] = place(i);
    const d = Math.min(...roots.map((_, j) => (j === i ? Infinity : Math.hypot(place(j)[0] - x, place(j)[1] - y))));
    return [x + Math.min(d, 999), y];
  };
  const names: NamedPoint[] = [...[...new Set(roots)].map((r) => rootName(g, r)), ...(roots.includes(0) ? [] : [{ at: [g.X(0), g.Y(c[0])] as Px, text: `(0, ${num(c[0])})`, color: "point" as const, first: "right" as const }])];
  return (
    <>
      <Title testId="po-title">{yIs(factored(s))}</Title>
      <g pointerEvents="none">
        <Axes g={g} />
        <AxisNumbers g={g} xs={xsOn} ys={ys} dot={[g.X(0) - 10, g.Y(c[0])]} />
        <Line g={g} pts={curve} color="curve" testId="po-curve" />
        {s.level !== 0 && (
          <>
            <line x1={area.left} x2={area.right} y1={g.Y(s.level)} y2={g.Y(s.level)} style={{ stroke: cssVar("secant"), strokeWidth: 2.5 }} data-testid="po-level" />
            {xs.filter((x) => Math.abs(x) < 5.8).map((x) => (
              <Dot key={x} at={[g.X(x), g.Y(s.level)]} color="output" r={5} testId="po-meet" />
            ))}
            <T x={area.left + 2} y={levelName} anchor="start" size={12.5} color="secant" bold testId="po-level-name">
              {named("level", s.level)}
            </T>
          </>
        )}
        {!roots.includes(0) && <Dot at={[g.X(0), g.Y(c[0])]} color="point" r={5} testId="po-zero" />}
      </g>
      <Signs g={g} y={area.bottom + 7 * k} s={s} range={FREE} />
      {roots.map((_, i) => (
        <NearDots key={i} a={place(i)} b={near(i)}>
          <DragDot g={g} at={place(i)} active={isEnabled("roots")} snap={(p) => [g.X(snap(p)), place(i)[1]]} onMove={(p) => update({ [`r${i + 1}`]: snap(p) })} color="input" testId="po-root" />
        </NearDots>
      ))}
      <PointNames testId="po-name" items={names} lines={[...curve, ...axisSpots(g, xsOn, ys, k), ...(s.level ? Array.from({ length: 60 }, (_, i): Px => [area.left + ((area.right - area.left) * i) / 59, g.Y(s.level)]) : [])]} area={area} />
      <Foot testId="po-foot">{s.level === 0 ? `it meets the axis ${timesWord(count)}` : count === 0 ? "the level line never meets it" : `the level line meets it ${timesWord(count)}`}</Foot>
    </>
  );
}

// ---------- the page's picture ----------

function labelFor(s: PolyState): string {
  if (s.look === "powers") return `The graph of ${polyText(EXAMPLES[s.deg])}, a polynomial of degree ${s.deg}`;
  if (s.look === "far") return `The curve and ½x³ alone, from ${num(-s.wide)} to ${num(s.wide)}. At the right edge the curve is at ${big(heightAt(s, s.wide))}, and ½x³ is at ${big(0.5 * s.wide ** 3)}`;
  if (s.look === "factor") return `The curve ${polyText(leftOver(0))} with ${s.out} of its 3 factors taken out. What is left is ${polyText(leftOver(s.out))}`;
  const e = ends(s);
  const roots = [...new Set(rootsOf(s))].sort((p, q) => p - q).map(num).join(", ");
  const base = `The curve ${yIs(factored(s))}. Its roots are at ${roots}. Far out it goes ${e.left} on the left and ${e.right} on the right`;
  if (s.look === "guess") return `${base}. Arrows push the roots 1 and 5 together, and a question mark stands where they will meet, at 3`;
  if (s.look === "roots" || s.look === "answer") return `${base}. At ${named("x", s.x)} its height is ${big(heightAt(s, s.x))}`;
  const meets = timesWord(meetings(s).count);
  if (s.look === "level" || s.look === "free") return `${base}. ${meets === "never" ? `No point of it is at ${named("height", s.level)}` : `A line at ${named("level", s.level)} meets it ${meets}`}`;
  return base;
}

export function Visual(props: Props) {
  const { look } = props.state;
  const View = look === "powers" ? PowersView : look === "far" ? FarView : look === "level" ? LevelView : look === "factor" ? FactorView : look === "free" ? FreeView : CubicView;
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={look === "free" ? 0.9 : 0.76} minHeight={240} maxHeight={480} label={labelFor(props.state)} testId="po-main">
      <View {...props} />
    </MafsFrame>
  );
}
