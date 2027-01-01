"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { DragDot, T, Ticks, Title, graphIn, textScale, type Area, type Graph } from "@/components/graph/kit";
import { AXIS, Dot, PAPER, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { num, tidy } from "@/lib/math/terms";
import { cssVar, type PaletteName } from "@/lib/palette";
import { LEAF, X_MAX, areaText, bell, big, cover, doublings, gone, powerText, speed, tail, wholeOf, type EndlessControl, type EndlessState } from "./math";

type Props = ConceptViewProps<EndlessState, EndlessControl>;

/** The line of numbers under the title. */
function Line({ children }: { children: ReactNode }) {
  const f = usePixelFrame();
  return (
    <T x={(f.left + f.right) / 2} y={f.top + 37 * textScale(f)} size={13} testId="en-line">
      {children}
    </T>
  );
}
/** Points of a curve, evenly spaced on a log scale, so that the steep start stays smooth in a wide window. */
const along = (g: Graph, y: (x: number) => number, from: number, to: number, n = 160): Px[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = from * (to / from) ** (i / n);
    return [g.X(x), g.Y(y(x))];
  });
const under = (g: Graph, pts: readonly Px[]): string => path([[pts[0][0], g.Y(0)], ...pts, [pts[pts.length - 1][0], g.Y(0)]], true);

// ---------- the snails ----------

const FIRST: PaletteName = "input";
const SECOND: PaletteName = "output";

/** A snail going right. `at` is its front, on the road. */
function Snail({ at: [x, y], color, size, testId }: { at: Px; color: PaletteName; size: number; testId: string }) {
  const u = size;
  return (
    <g data-testid={testId} data-x={x.toFixed(1)}>
      <path d={`M${x - 2.5 * u} ${y}Q${x - 1.2 * u} ${y - 0.7 * u} ${x - 0.35 * u} ${y - 0.5 * u}L${x - 0.3 * u} ${y - 1.25 * u}M${x} ${y}L${x - 2.5 * u} ${y}M${x} ${y}Q${x + 0.1 * u} ${y - 0.5 * u} ${x - 0.35 * u} ${y - 0.5 * u}`} style={stroke(color, 0.28 * u)} />
      <circle cx={x - 1.35 * u} cy={y - 0.85 * u} r={0.72 * u} style={{ fill: cssVar(color), stroke: PAPER, strokeWidth: 0.16 * u }} />
      <circle cx={x - 1.35 * u} cy={y - 0.85 * u} r={0.3 * u} style={{ fill: "none", stroke: PAPER, strokeWidth: 0.16 * u }} />
    </g>
  );
}
/** 1, 2, 2.5 or 5 times a power of ten, so that about four marks fit. */
function niceStep(width: number): number {
  const raw = width / 4;
  const ten = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((v) => v * ten).find((v) => v >= raw * 0.8) ?? 10 * ten;
}

interface Runner {
  p: number;
  color: PaletteName;
}
function runners(s: EndlessState): Runner[] {
  if (s.look === "race" || s.look === "guess" || s.look === "answer") return [{ p: 1, color: FIRST }, { p: 2, color: SECOND }];
  if (s.look === "border" || s.look === "free") return [{ p: s.p, color: "area" }];
  return [{ p: s.p, color: s.p === 1 ? FIRST : SECOND }];
}

function tailTitle(s: EndlessState): string {
  switch (s.look) {
    case "race":
      return "Two snails, slower and slower";
    case "guess":
      return "Who will reach the leaf?";
    case "square":
      return "It never gets 1 meter far";
    case "one":
      return s.p === 1 ? "Each doubling adds the same again" : "Each doubling adds only half as much";
    case "limit":
      return "Stop at b, then push b outward";
    case "border":
      return `The speed ${powerText(s.p, "t")}`;
    case "answer":
      return tail(1, s.b) >= LEAF ? "The first snail has reached the leaf" : "On the way to the leaf";
    default:
      return `The tail of ${powerText(s.p, "t")}`;
  }
}
function wholeText(s: EndlessState): string {
  const whole = wholeOf(s);
  if (whole === null) return "in all: endless";
  const t = num(whole);
  return `the whole ${s.side} ${t.startsWith("≈") ? "" : "= "}${t}`;
}
function tailLine(s: EndlessState): string {
  const hour = `by hour ${big(s.b)}`;
  switch (s.look) {
    case "race":
    case "guess":
    case "answer":
      return `${hour}: ${gone(1, s.b)} and ${gone(2, s.b)}`;
    case "one":
      return `${hour}: ${gone(s.p, s.b)}`;
    case "limit":
      return `area from 1 to ${big(s.b)}: ${areaText({ side: "tail", p: s.p, b: s.b })}`;
    case "square":
      return `${hour}: ${gone(2, s.b)}`;
    default:
      return `${hour}: ${gone(s.p, s.b)}; ${wholeText(s)}`;
  }
}

function TailView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const { look, b } = s;
  const race = look === "race" || look === "guess" || look === "answer";
  const roadH = 46 * k;
  const area: Area = { left: f.left + 30 * k, right: f.right - 24 * k, top: f.top + 68 * k, bottom: f.bottom - roadH - 24 * k };
  // Far out there is nothing left to see, so the window stays at the first hours and an arrow says how far the area goes on.
  const width = look === "one" ? 16.5 : Math.min(42, Math.max(10.4, 1.06 * b));
  const shown = Math.min(b, width);
  const g = graphIn(f, area, [0, width], [0, 1.05]);
  const list = runners(s);
  const step = look === "one" ? 4 : niceStep(width);
  const xs = Array.from({ length: Math.floor(width / step + 1e-9) + 1 }, (_, i) => tidy(i * step));
  const blocks = look === "one" || (look === "free" && s.blocks) ? doublings(s.p, b).filter((d) => d.from < width) : [];
  // The road: from 0 to the leaf and a little further. For the slow snail alone it is a short one.
  const short = look === "square";
  const roadMax = short ? 1.15 : 12;
  const roadY = f.bottom - 19 * k;
  const R = (d: number) => area.left + ((area.right - area.left) * d) / roadMax;
  const whole = wholeOf(s);
  const barrier = short ? 1 : (look === "border" || look === "free") && whole !== null && whole < 11.6 ? whole : null;
  const blockText = (i: number, v: number) => (s.p === 1 ? "ln 2" : s.p === 2 ? `1/${2 ** (i + 1)}` : num(v));
  return (
    <>
      <Title testId="en-title">{tailTitle(s)}</Title>
      <g pointerEvents="none">
        <Line>{tailLine(s)}</Line>
        <Ticks g={g} xs={xs} ys={[0.5, 1]} xText={(v) => (v === xs[xs.length - 1] ? `${big(v)} h` : big(v))} />
        <T x={f.left + 8} y={area.top - 10 * k} anchor="start" size={11}>
          meters per hour
        </T>
        {blocks.map((d, i) => {
          const pts = along(g, (t) => speed(s.p, t), d.from, Math.min(d.to, width), 40);
          const [x0, x1] = [g.X(d.from), g.X(Math.min(d.to, width))];
          const at = (x0 + x1) / 2 + 9 * k;
          return (
            <g key={d.from} data-testid="en-block">
              <path d={under(g, pts)} style={{ fill: cssVar(list[0].color), fillOpacity: i % 2 ? 0.2 : 0.45, stroke: PAPER, strokeWidth: 1 }} />
              {d.full && d.to <= width && x1 - x0 > (s.p === 1 || s.p === 2 ? 15 : 46) * k && (
                <T x={at} y={g.Y(speed(s.p, Math.max(1, g.xOf(at - 6 * k)))) - 13 * k} size={12.5} bold color={list[0].color}>
                  {blockText(i, d.area)}
                </T>
              )}
            </g>
          );
        })}
        {[...list].map((r) => {
          const pts = along(g, (t) => speed(r.p, t), 1, width);
          const done = b > 1 ? along(g, (t) => speed(r.p, t), 1, shown) : null;
          return (
            <g key={race ? r.p : "one"}>
              {done && blocks.length === 0 && <path d={under(g, done)} style={{ fill: cssVar(r.color), fillOpacity: 0.24 }} data-testid="en-area" />}
              <path d={path(pts)} style={stroke(r.color, 1.5)} opacity={0.45} />
              {done && <path d={path(done)} style={stroke(r.color, 3)} data-testid="en-curve" />}
            </g>
          );
        })}
        {(look === "border" || (look === "free" && s.p !== 1)) && <path d={path(along(g, (t) => 1 / t, 1, width))} style={stroke("curve", 1.5, "4 4")} opacity={0.7} data-testid="en-border" />}
        {b > width && (
          <T x={area.right} y={g.Y(Math.max(0.36, speed(list[0].p, width) + 0.14))} anchor="end" size={12.5} testId="en-goes-on">
            {`goes on to hour ${big(b)} →`}
          </T>
        )}
        {race && (
          <>
            <T x={g.X(0.3 * width)} y={g.Y(0.72)} anchor="start" size={13} color={FIRST} bold>
              first snail: 1/t
            </T>
            <T x={g.X(0.3 * width)} y={g.Y(0.72) + 18 * k} anchor="start" size={13} color={SECOND} bold>
              second snail: 1/t²
            </T>
          </>
        )}
        <line x1={area.left - 4} x2={area.right + 4} y1={g.Y(0)} y2={g.Y(0)} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        {/* the road */}
        <g data-testid="en-road">
          <line x1={area.left - 8} x2={area.right + 8} y1={roadY} y2={roadY} style={{ stroke: AXIS, strokeWidth: 2 }} />
          {(short ? [0, 0.5, 1] : [0, 5, 10]).map((d) => (
            <g key={d}>
              <line x1={R(d)} x2={R(d)} y1={roadY} y2={roadY + 4} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
              <T x={R(d)} y={roadY + 11 * k} size={11}>
                {d === 0 ? "0" : `${num(d)} m`}
              </T>
            </g>
          ))}
          {!short && (
            <path d={`M${R(LEAF)} ${roadY}q${-2 * k} ${-9 * k} ${7 * k} ${-15 * k}q${5 * k} ${9 * k} ${-7 * k} ${15 * k}Z`} style={{ fill: cssVar("slope"), stroke: cssVar("slope"), strokeWidth: 1 }} data-testid="en-leaf" />
          )}
          {barrier !== null && <line x1={R(barrier)} x2={R(barrier)} y1={roadY - 20 * k} y2={roadY} style={{ stroke: cssVar("secant"), strokeWidth: 2.5, strokeDasharray: "4 3" }} data-testid="en-barrier" />}
          {list.map((r) => {
            const d = tail(r.p, b);
            const off = R(d) > area.right + 8;
            return (
              <g key={race ? r.p : "one"}>
                <line x1={R(0)} x2={Math.min(R(d), area.right + 8)} y1={roadY} y2={roadY} style={{ stroke: cssVar(r.color), strokeWidth: 3.5, opacity: 0.6 }} />
                {off ? (
                  <T x={R(9.5)} y={roadY - 10 * k} anchor="end" size={12} color={r.color} bold>
                    off the map →
                  </T>
                ) : (
                  <Snail at={[R(d), roadY]} color={r.color} size={7 * k} testId={`en-snail-${race ? r.p : "one"}`} />
                )}
              </g>
            );
          })}
        </g>
      </g>
    </>
  );
}

// ---------- the spike ----------

function SpikeView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  // One scale for both directions, so that the mirror image has the same area.
  const area: Area = { left: f.left + 30 * k, right: f.right - 14 * k, top: f.top + 56 * k, bottom: f.bottom - 26 * k };
  const u = (area.bottom - area.top) / 3.4;
  const g = graphIn(f, area, [0, (area.right - area.left) / u], [0, 3.4]);
  const xMax = g.xOf(area.right);
  const h = (x: number) => x ** -s.p;
  const cut = 1 / s.b;
  // Where the curve leaves the window at the top.
  const seen = 3.4 ** (-1 / s.p);
  const from = Math.max(cut, seen);
  const pts = s.b > 1 ? along(g, h, from, 1) : null;
  const side = along(g, (x) => x ** (-1 / s.p), 1, xMax);
  const story = s.look === "spike";
  const finite = s.p < 1;
  const arm = finite ? num(tidy(s.p / (1 - s.p))) : "endless";
  const left = Math.max(cut, 0);
  return (
    <>
      <Title testId="en-title">{s.p === 1 && story ? "1/x: endless both ways" : `The spike of ${powerText(s.p, "x")}`}</Title>
      <g pointerEvents="none">
        <Line>{`from ${s.b === 1 ? "1" : `1/${big(s.b).replace("≈ ", "")}`} to 1: ${areaText(s)}; ${wholeText(s)}`}</Line>
        <Ticks g={g} xs={Array.from({ length: Math.floor(xMax) + 1 }, (_, i) => i)} ys={[1, 2, 3]} />
        <path d={path([[g.X(0), g.Y(0)], [g.X(Math.min(3.4, xMax)), g.Y(Math.min(3.4, xMax))]])} style={stroke("curve", 1.25, "3 5")} opacity={0.6} />
        {pts && <path d={path([[g.X(left), g.Y(0)], ...(cut < seen ? [[g.X(left), area.top] as Px] : []), ...pts, [g.X(1), g.Y(0)]], true)} style={{ fill: cssVar("area"), fillOpacity: 0.28 }} data-testid="en-spike-area" />}
        <path d={under(g, side)} style={{ fill: cssVar("output"), fillOpacity: 0.2 }} data-testid="en-mirror" />
        <path d={path([[g.X(0), g.Y(1)], [g.X(1), g.Y(1)], [g.X(1), g.Y(0)]])} style={stroke("curve", 1.5, "5 4")} />
        <path d={path(along(g, h, seen, 1))} style={stroke("area", 3)} data-testid="en-spike" />
        <path d={path(side)} style={stroke("output", 2.25)} />
        <Dot at={[g.X(1), g.Y(1)]} r={4.5} />
        <T x={g.X(0.7)} y={g.Y(0.32)} size={14} bold>
          1
        </T>
        <T x={g.X(seen) + 20 * k} y={g.Y(2.95)} anchor="start" size={13} color="area" bold>
          {`above the square: ${arm}`}
        </T>
        <T x={g.X(2)} y={g.Y(2 ** (-1 / s.p)) - 16 * k} anchor="start" size={13} color="output" bold>
          {`its mirror image: ${arm}`}
        </T>
        <line x1={area.left} x2={area.left} y1={area.top - 4} y2={area.bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        <line x1={area.left - 4} x2={area.right + 4} y1={area.bottom} y2={area.bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
      </g>
    </>
  );
}

// ---------- the bell and a bigger curve ----------

function AboveView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const area: Area = { left: f.left + 34 * k, right: f.right - 24 * k, top: f.top + 62 * k, bottom: f.bottom - 28 * k };
  const g = graphIn(f, area, [0, X_MAX], [0, 1.05]);
  const line = (y: (x: number) => number, from: number): Px[] => Array.from({ length: 121 }, (_, i) => {
    const x = from + ((X_MAX - from) * i) / 120;
    return [g.X(x), g.Y(y(x))];
  });
  const x = s.x;
  const snapX = (p: Px) => tidy(Math.round(Math.min(X_MAX, Math.max(0, g.xOf(p[0]))) * 10) / 10);
  const at = (v: number): Px => [g.X(v), g.Y(cover(v))];
  return (
    <>
      <Title testId="en-title">Hide the bell under a bigger curve</Title>
      <g pointerEvents="none">
        <Line>{`at x ${num(x).startsWith("≈") ? "" : "= "}${num(x)}: bell ${num(bell(x))}, other curve ${num(cover(x))}`}</Line>
        <Ticks g={g} xs={[0, 1, 2, 3, 4, 5]} ys={[0.5, 1]} />
        <path d={under(g, line(cover, 1))} style={{ fill: cssVar("slope"), fillOpacity: 0.16 }} data-testid="en-cover-area" />
        <path d={under(g, line(bell, 1))} style={{ fill: cssVar("area"), fillOpacity: 0.34 }} data-testid="en-bell-area" />
        <path d={path(line(cover, 0))} style={stroke("slope", 2.75, "8 4")} data-testid="en-cover" />
        <path d={path(line(bell, 0))} style={stroke("area", 3)} data-testid="en-bell" />
        <path d={path([[g.X(1), g.Y(0)], [g.X(1), g.Y(cover(1))]])} style={stroke("curve", 1.5, "4 4")} />
        <T x={g.X(2.35)} y={g.Y(cover(2.35)) - 16 * k} anchor="start" size={13} color="slope" bold>
          e^(−x/2)
        </T>
        <T x={g.X(1.28)} y={g.Y(0.13)} anchor="start" size={13} color="area" bold>
          bell
        </T>
        <path d={path([[g.X(x), g.Y(0)], [g.X(x), g.Y(Math.max(bell(x), cover(x)))]])} style={stroke("input", 2)} />
        <Dot at={[g.X(x), g.Y(bell(x))]} color="area" r={5} />
        <line x1={area.left - 4} x2={area.right + 4} y1={area.bottom} y2={area.bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
      </g>
      <DragDot g={g} at={at(x)} active={isEnabled("x")} snap={(p) => at(snapX(p))} onMove={(p) => update({ x: snapX(p) })} color="input" testId="en-point" />
    </>
  );
}

// ---------- the page's picture ----------

function labelFor(s: EndlessState): string {
  if (s.look === "above") return `The bell curve e^(−x²/2) and the curve e^(−x/2). From x = 1 on the bell is lower. At x = ${num(s.x)} the bell is ${num(bell(s.x))} high and the other curve ${num(cover(s.x))}`;
  if (s.side === "spike") return `The curve ${powerText(s.p, "x")} near 0, endlessly tall, and its mirror image, endlessly long. From 1/${big(s.b)} to 1 the area is ${areaText(s)}; ${wholeText(s)}`;
  const list = runners(s);
  if (list.length === 2) return `Two snails with the speeds 1/t and 1/t², and a leaf 10 meters ahead. By hour ${big(s.b)} the first has gone ${gone(1, s.b)} and the second ${gone(2, s.b)}`;
  return `A snail with the speed ${powerText(s.p, "t")}, and the area under its speed. By hour ${big(s.b)} it has gone ${gone(s.p, s.b)}; ${wholeText(s)}`;
}

export function Visual(props: Props) {
  const { state } = props;
  const kind = state.look === "above" ? "above" : state.side;
  return (
    <MafsFrame key={kind} viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.75} minHeight={240} maxHeight={480} label={labelFor(state)} testId="en-main">
      {kind === "above" ? <AboveView {...props} /> : kind === "spike" ? <SpikeView {...props} /> : <TailView {...props} />}
    </MafsFrame>
  );
}
