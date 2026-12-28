"use client";

import { useId } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import { DragDot, FieldArrows, Wheel, areaBox, planeIn, routeMarks, routePath, type Plane } from "@/components/field/kit";
import { AXIS, Caption, Dot, North, PAPER, Txt, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { mix, piFull, piText, placeAt, sidesOf, upTo, type Piece, type Point } from "@/lib/field";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { change, num, pair, tidy } from "@/lib/math/terms";
import { cssVar } from "@/lib/palette";
import { ARMS, FIELD_NAME, LOOP, PENTAGON, POLE, WHEEL, areaOf, curlOf, fieldOf, groundOf, jointOf, loopParts, loopSides, loopTotal, onMap, piecesOf, readingAt, routeOf, sideTotals, tipAt, totalAround, totalSoFar, walkOf, wedgesOf, type GreenControl, type GreenState } from "./math";

type Props = ConceptViewProps<GreenState, GreenControl>;

export function captionOf(s: GreenState): string {
  if (s.mode === "circle") return s.tell ? `Radius ${num(s.r)}: one lap gives ${piFull({ pi: 2 * s.r * s.r, rest: 0 })}` : "A circle twice as wide: how much?";
  if (s.mode === "stream") return `Total around the loop: ${num(loopTotal(s))}`;
  if (s.mode === "machine") return `The machine reads ${num(readingAt(s.trace))}`;
  if (!s.arrows) return "A field with five corners";
  if (s.pieces) return s.gap > 0 ? `${piecesOf(s.pts).length} pieces, a small lap around each` : `One lap around the edge: ${num(totalAround(s))}`;
  if (s.wedges) {
    const w = wedgesOf(s);
    return `${w.map((v, i) => (i === 0 ? num(v) : `${v < 0 ? "−" : "+"} ${num(Math.abs(v))}`)).join(" ")} = ${num(areaOf(s))}`;
  }
  return s.s < 1 ? `So far: ${num(totalSoFar(s))}` : `Total around the edge: ${num(totalAround(s))}`;
}

const clear = { pointerEvents: "none" } as const;
const centerOf = (pts: readonly Point[]): Point => [pts.reduce((v, p) => v + p[0], 0) / pts.length, pts.reduce((v, p) => v + p[1], 0) / pts.length];
/** The label's side that points away from the middle. */
const awayFrom = ([x, y]: Point): PlaneLabel["attach"] => {
  const i = Math.round((Math.atan2(y, x) * 4) / Math.PI);
  return (["e", "ne", "n", "nw", "w", "sw", "s", "se"] as const)[(i + 8) % 8];
};

function Squares({ plane }: { plane: Plane }) {
  const { left, right, top, bottom } = plane.area;
  let d = "";
  for (let i = Math.ceil(plane.x[0]); i <= plane.x[1]; i++) d += `M${plane.at([i, 0])[0].toFixed(1)} ${top}V${bottom}`;
  for (let i = Math.ceil(plane.y[0]); i <= plane.y[1]; i++) d += `M${left} ${plane.at([0, i])[1].toFixed(1)}H${right}`;
  return <path d={d} style={{ stroke: cssVar("grid"), strokeWidth: 1, fill: "none", opacity: 0.45 }} />;
}

interface Layer {
  s: GreenState;
  plane: Plane;
}
function Pieces({ s, plane }: Layer) {
  const pieces = piecesOf(s.pts);
  const k = 1 - 0.26 * s.gap;
  const small = pieces.map((p) => {
    const c = centerOf(p);
    const q = p.map((v) => mix(c, v, k));
    return { c, q: s.back ? [...q].reverse() : q, whole: p.length === 4 && Math.abs(Math.abs(areaOf({ pts: p, back: false })) - 1) < 1e-9 };
  });
  const legs: Piece[] = small.flatMap(({ q }) => sidesOf(q).map(([a, b]): Piece => ({ kind: "leg", a, b })));
  return (
    <g data-testid="gt-pieces" data-count={pieces.length}>
      <path d={small.map(({ q }) => path(q.map(plane.at), true)).join("")} style={{ fill: cssVar("area"), fillOpacity: 0.16, stroke: cssVar("input"), strokeWidth: 1.75, strokeOpacity: 0.25 + 0.75 * s.gap }} />
      {s.gap > 0.5 && <path d={routeMarks(legs.filter((q) => q.kind === "leg" && Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) > 0.45), plane, [0.5], plane.u < 60 ? 3 : 4.5)} style={{ ...stroke("input", 1.5), strokeOpacity: s.gap }} />}
      {small.map(({ c, whole }, i) => whole && s.gap > 0.5 && (
        <Txt key={i} x={plane.at(c)[0]} y={plane.at(c)[1]} size={11} color="area">
          {num(curlOf(s.field) * (s.back ? -1 : 1))}
        </Txt>
      ))}
    </g>
  );
}

function Land({ state: s, update, isEnabled, f }: Props & { f: PixelFrame }) {
  const clip = useId();
  const area = { left: f.left + 8, right: f.right - 8, top: f.top + 30, bottom: f.bottom - 22 };
  const plane = planeIn(f, area, s.wide ? [3.5, 3.5] : [3.3, 2.95], s.wide ? [2, 2] : [2.5, 2.5]);
  const { at } = plane;
  const walk = walkOf(s);
  const route = routeOf(s);
  const done = upTo(route, s.s);
  const middle = centerOf(walk);
  const ground = groundOf(walk);
  const fill = (test: (turns: number) => boolean) => ground.filter((g) => test(g.turns)).map((g) => path(g.shape.map(at), true)).join("");
  const wedges = wedgesOf(s);
  const totals = sideTotals(s);
  const sides = sidesOf(walk);
  const canMove = isEnabled("all");
  const showTower = s.wedges && s.field === "half";

  const labels: PlaneLabel[] = [];
  const label = (p: Point, text: string, color: PlaneLabel["color"], attach: PlaneLabel["attach"], more: Partial<PlaneLabel> = {}) => labels.push({ at: plane.placeToFrame(p), text, color, attach, gap: 9, size: 13, solid: true, ...more });
  const total = route.length ? sides.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])).reduce<number[]>((sum, v) => [...sum, (sum[sum.length - 1] ?? 0) + v], []) : [];
  const around = total[total.length - 1] || 1;
  if (s.sides && !s.pieces)
    sides.forEach(([a, b], i) => {
      if (total[i] / around > s.s + 1e-9) return;
      const v = showTower ? wedges[i] : totals[i];
      const out: Point = s.back ? [a[1] - b[1], b[0] - a[0]] : [b[1] - a[1], a[0] - b[0]];
      label(mix(a, b, 0.5), v === 0 ? "0" : change(v), v < 0 ? "output" : "area", awayFrom(out), { size: 14 });
    });
  if (s.names) walk.forEach((p) => label(p, pair(...p), "point", awayFrom([p[0] - middle[0], p[1] - middle[1]]), { size: 11, optional: s.sides }));
  if (showTower) label(s.tower, "tower", "output", s.tower[1] < 0.5 ? "s" : "n", { size: 12, gap: 13 });

  const here = route.length ? placeAt(route, s.s).p : s.pts[0];
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect {...areaBox(area)} />
        </clipPath>
      </defs>
      <g style={clear}>
        <g clipPath={`url(#${clip})`}>
          <Squares plane={plane} />
          {s.arrows && <FieldArrows field={fieldOf(s)} plane={plane} step={1} scale={s.field === "half" ? 0.22 : s.field === "source" || s.field === "whirl" ? 0.12 : 0.15} opacity={0.45} />}
          {s.pieces ? (
            <Pieces s={s} plane={plane} />
          ) : showTower ? (
            sides.map(([a, b], i) => wedges[i] !== 0 && <path key={i} d={path([s.tower, a, b].map(at), true)} style={{ fill: cssVar(wedges[i] < 0 ? "output" : "area"), fillOpacity: wedges[i] < 0 ? 0.24 : 0.17, stroke: cssVar(wedges[i] < 0 ? "output" : "area"), strokeWidth: 1, strokeOpacity: 0.6 }} data-testid="gt-wedge" />)
          ) : (
            <g data-testid="gt-ground">
              {[(t: number) => t >= 1, (t: number) => t >= 2].map((test, i) => (
                <path key={i} d={fill(test)} style={{ fill: cssVar("area"), fillOpacity: 0.17, stroke: "none" }} />
              ))}
              {[(t: number) => t <= -1, (t: number) => t <= -2].map((test, i) => (
                <path key={i} d={fill(test)} style={{ fill: cssVar("output"), fillOpacity: 0.24, stroke: "none" }} />
              ))}
            </g>
          )}
          <path d={routePath(route, plane)} style={{ ...stroke("input", 2, "4 6"), strokeOpacity: s.s < 1 ? 0.8 : 0 }} />
          <path d={routePath(done, plane)} style={{ ...stroke("input", 3.25), strokeOpacity: s.pieces ? 1 - 0.85 * s.gap : 1 }} data-testid="gt-walk" />
          {(!s.pieces || s.gap === 0) && <path d={routeMarks(done, plane, [0.5])} style={stroke("input", 2.25)} />}
        </g>
        {s.s < 1 && <Dot at={at(here)} color="input" r={6.5} testId="gt-walker" />}
        <North x={f.right - 16} y={f.top + 38} />
        <Txt x={(f.left + f.right) / 2} y={f.bottom - 11} size={11}>
          1 square = 10 m by 10 m
        </Txt>
      </g>
      {f.height > 0 && <PlaneLabels items={labels} view={{ x: [0, 1], y: [(f.bottom - area.bottom) / f.height, 1 - 30 / f.height] }} points={walk.map(plane.placeToFrame)} segments={sides.map(([a, b]) => [plane.placeToFrame(a), plane.placeToFrame(b)] as const)} />}
      {s.pts.map((p, i) => (
        <DragDot key={i} p={p} plane={plane} active={canMove} snap={onMap} onMove={(q) => update({ pts: s.pts.map((v, j) => (j === i ? q : v)) })} />
      ))}
      {showTower && <DragDot p={s.tower} plane={plane} active={canMove || isEnabled("tower")} snap={onMap} onMove={(q) => update({ tower: q })} color="output" />}
    </>
  );
}

function Circles({ s, f }: { s: GreenState; f: PixelFrame }) {
  const clip = useId();
  const area = { left: f.left + 8, right: f.right - 8, top: f.top + 30, bottom: f.bottom - 22 };
  const plane = planeIn(f, area, [3.2, 2.3]);
  const { at } = plane;
  const ring = (r: number): Piece => ({ kind: "arc", c: [0, 0], r, from: 0, to: 2 * Math.PI });
  const [cx, cy] = at([0, 0]);
  return (
    <g style={clear}>
      <defs>
        <clipPath id={clip}>
          <rect {...areaBox(area)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <FieldArrows field={(x, y) => [-y, x]} plane={plane} step={0.5} scale={0.2} opacity={0.45} />
        <circle cx={cx} cy={cy} r={s.r * plane.u} style={{ fill: cssVar("area"), fillOpacity: 0.16, stroke: "none" }} />
        {!s.tell && <path d={routePath([ring(2)], plane)} style={stroke("input", 2.25, "7 6")} />}
        {s.tell && s.r !== 1 && <path d={routePath([ring(1)], plane)} style={{ ...stroke("input", 2), strokeOpacity: 0.5 }} />}
        <path d={routePath([ring(s.r)], plane)} style={stroke("input", 3.25)} data-testid="gt-circle" />
        <path d={routeMarks([ring(s.r)], plane, [0.12, 0.62])} style={stroke("input", 2.5)} />
        <path d={path([at([0, 0]), at([s.r, 0])])} style={stroke("point", 1.75)} />
      </g>
      <Dot at={at([0, 0])} color="point" r={3.5} />
      <Txt x={cx + (s.r * plane.u) / 2} y={cy - 10} color="point" size={12}>
        {num(s.r)}
      </Txt>
      {!s.tell && (
        <>
          <Txt x={cx} y={at([0, 1])[1] - 12} color="area" size={14}>2π</Txt>
          <Txt x={cx} y={at([0, 2])[1] + 14} color="area" size={16}>?</Txt>
        </>
      )}
      <Txt x={(f.left + f.right) / 2} y={f.bottom - 11} size={11}>
        the whirlpool (−y, x), with curl 2 everywhere
      </Txt>
    </g>
  );
}

function StreamLoop({ s, f }: { s: GreenState; f: PixelFrame }) {
  const area = { left: f.left + 8, right: f.right - 8, top: f.top + 30, bottom: f.bottom - 22 };
  const plane = planeIn(f, area, [2.3, 1.3]);
  const { at } = plane;
  const [w, e] = [-LOOP / 2, LOOP / 2];
  const corners: Point[] = [[w, s.low], [e, s.low], [e, s.high], [w, s.high]];
  const legs: Piece[] = sidesOf(corners).map(([a, b]) => ({ kind: "leg", a, b }));
  const box = (lo: number, hi: number) => (hi > lo ? path([at([w, lo]), at([e, lo]), at([e, hi]), at([w, hi])], true) : "");
  const { south, north } = loopSides(s);
  const parts = loopParts(s);
  const signed = (v: number) => (v === 0 ? "0" : change(v));
  const inside = (y0: number, y1: number, v: number, color: "area" | "output") => (y1 - y0) * plane.u > 24 && (
    <Txt x={at([-0.75, 0])[0]} y={at([0, (y0 + y1) / 2])[1]} color={color} size={13}>
      {`curl adds ${signed(v)}`}
    </Txt>
  );
  return (
    <g style={clear}>
      {[1, -1].map((y) => (
        <line key={y} x1={area.left} x2={area.right} y1={at([0, y])[1]} y2={at([0, y])[1]} style={{ stroke: AXIS, strokeWidth: 1.75 }} />
      ))}
      <path d={box(Math.max(s.low, 0), s.high)} style={{ fill: cssVar("area"), fillOpacity: 0.2, stroke: "none" }} />
      <path d={box(s.low, Math.min(s.high, 0))} style={{ fill: cssVar("output"), fillOpacity: 0.24, stroke: "none" }} />
      <FieldArrows field={(_, y) => [1 - y * y, 0]} plane={plane} step={0.25} scale={0.3} opacity={0.45} skip={([x, y]) => Math.abs(y) >= 1 || Math.round(x * 4) % 2 !== 0} />
      <line x1={area.left} x2={area.right} y1={at([0, 0])[1]} y2={at([0, 0])[1]} style={{ stroke: AXIS, strokeWidth: 1, opacity: 0.4, strokeDasharray: "2 5" }} />
      <path d={path(corners.map(at), true)} style={stroke("input", 3.25)} data-testid="gt-loop" />
      <path d={routeMarks(legs, plane)} style={stroke("input", 2.25)} />
      {inside(Math.max(s.low, 0), s.high, parts.north, "area")}
      {inside(s.low, Math.min(s.high, 0), parts.south, "output")}
      <Txt x={at([e, 0])[0] - 30} y={at([0, s.high])[1] - 12} color="input" size={13}>{signed(north)}</Txt>
      <Txt x={at([e, 0])[0] - 30} y={at([0, s.low])[1] + 13} color="input" size={13}>{signed(south)}</Txt>
      <Txt x={at([e, 0])[0] + 10} y={at([0, (s.low + s.high) / 2])[1]} color="input" size={13} anchor="start">0</Txt>
      <Txt x={at([w, 0])[0] - 10} y={at([0, (s.low + s.high) / 2])[1]} color="input" size={13} anchor="end">0</Txt>
      <Txt x={(f.left + f.right) / 2} y={f.bottom - 11} size={11}>
        the stream (1 − y², 0), and a loop 3 m long
      </Txt>
    </g>
  );
}

function Machine({ s, f }: { s: GreenState; f: PixelFrame }) {
  const area = { left: f.left + 8, right: f.right - 8, top: f.top + 30, bottom: f.bottom - 22 };
  const plane = planeIn(f, area, [6.1, 4.55], [-0.4, 1]);
  const { at } = plane;
  const tip = tipAt(s.trace);
  const joint = jointOf(tip);
  const wheel = mix(joint, tip, WHEEL);
  const route = routeOf({ pts: PENTAGON, back: false });
  const reading = readingAt(s.trace);
  const [P, J, T, W] = [at(POLE), at(joint), at(tip), at(wheel)];
  const arm = (a: Px, b: Px) => (
    <>
      <path d={path([a, b])} style={{ ...stroke("point", 7), strokeLinecap: "round" }} />
      <path d={path([a, b])} style={{ fill: "none", stroke: PAPER, strokeWidth: 3.5, strokeLinecap: "round" }} />
    </>
  );
  return (
    <g style={clear}>
      <path d={path(PENTAGON.map(at), true)} style={{ ...stroke("input", 2, "4 6"), fill: cssVar("area"), fillOpacity: 0.16 }} />
      <path d={routePath(upTo(route, s.trace > 0 ? lapShare(s.trace) : 0), plane)} style={stroke("input", 3.25)} data-testid="gt-traced" />
      {arm(P, J)}
      {arm(J, T)}
      <Dot at={P} color="point" r={6} />
      <Dot at={J} color="point" r={4.5} />
      <Wheel at={W} angle={(reading / ARMS.tracer) * 2.5} r={11} testId="gt-roller" />
      <Dot at={T} color="input" r={6} testId="gt-tip" />
      <Txt x={P[0] + 11} y={P[1]} anchor="start">pinned end</Txt>
      <Txt x={W[0] - 4} y={W[1] - 21} color="output">wheel</Txt>
      <Txt x={(f.left + f.right) / 2} y={f.bottom - 11} size={11}>
        reading = how far the wheel rolled × {num(ARMS.tracer)}, the length of its arm
      </Txt>
    </g>
  );
}
/** The tracer spends the same time on every side. As a share of the way around: */
function lapShare(k: number): number {
  const sides = sidesOf(PENTAGON).map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
  const u = Math.min(k, 1) * 5;
  const i = Math.min(4, Math.floor(u));
  return Math.min(1, (sides.slice(0, i).reduce((x, v) => x + v, 0) + (u - i) * sides[i]) / sides.reduce((x, v) => x + v, 0));
}

function Picture(props: Props) {
  const f = usePixelFrame();
  const { state: s } = props;
  return (
    <>
      {s.mode === "polygon" ? <Land {...props} f={f} /> : s.mode === "circle" ? <Circles s={s} f={f} /> : s.mode === "stream" ? <StreamLoop s={s} f={f} /> : <Machine s={s} f={f} />}
      <Caption x={(f.left + f.right) / 2} y={f.top + 16} testId="gt-caption">
        {captionOf(s)}
      </Caption>
    </>
  );
}

function labelFor(s: GreenState): string {
  const caption = captionOf(s);
  if (s.mode === "circle") return s.tell ? `A lap around a circle in the whirlpool. ${caption}` : `Two circles in the whirlpool, with radius 1 and 2. A lap around the small one gives ${piText({ pi: 2, rest: 0 })}`;
  if (s.mode === "stream") return `A loop in the stream, from ${num(s.low)} to ${num(s.high)} m north of the middle. ${caption}. The south side gives ${num(loopSides(s).south)}, the north side ${num(loopSides(s).north)}`;
  if (s.mode === "machine") return `A machine with two arms traces the edge of the field, ${num(tidy(s.trace * 100))}% of the sides done. ${caption}`;
  const field = `A field with corners ${walkOf(s).map((p) => pair(...p)).join(", ")}`;
  return `${field}${s.arrows ? `, and the arrows of ${FIELD_NAME[s.field]}` : ""}${s.wedges && s.field === "half" ? `. Tower at ${pair(...s.tower)}. Triangles` : ""}. ${caption}`;
}

export function Visual(props: Props) {
  const tall = props.state.wide || props.state.mode === "machine";
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={tall ? 0.92 : 0.8} minHeight={tall ? 340 : 290} maxHeight={tall ? 600 : 540} label={labelFor(props.state)} testId="gt-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
