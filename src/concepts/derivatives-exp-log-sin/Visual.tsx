"use client";

import type { ComponentProps } from "react";
import { Coordinates, Line, MovablePoint, Plot, Point, useTransformContext, vec } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import { AXIS, Arrow, Caption, Dot, Txt, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { eq, num } from "@/lib/math/terms";
import { cssVar, type PaletteName } from "@/lib/palette";
import { A_RANGE, VIEW_BOX, X_REACH, aOf, angleAt0, baseOf, cosOf, heightAt, oneOver, radians, secantAt0, sinOf, slopeAt, xOf, type SlopesControl, type SlopesState } from "./math";

type Props = ConceptViewProps<SlopesState, SlopesControl>;
type Vec = [number, number];

// ---------- the curve bˣ ----------

interface Note {
  text: string;
  color?: PaletteName;
  bold?: boolean;
  id: string;
}

/** Text in a big picture is a little bigger than on a phone. */
const grow = (width: number) => Math.min(1.3, Math.max(1, width / 420));
/** The same for the graphs, whose frame is measured in the plane's own units. */
function useGrow(box: { x: readonly [number, number] }) {
  const { viewTransform } = useTransformContext();
  return grow(vec.transform([box.x[1], 0], viewTransform)[0] - vec.transform([box.x[0], 0], viewTransform)[0]);
}

/** Lines of text in the corner that the curve leaves empty: on the left when it climbs, on the right when it falls. */
function Notes({ notes, right }: { notes: readonly Note[]; right?: boolean }) {
  const { viewTransform } = useTransformContext();
  const { x, y } = VIEW_BOX.power;
  const k = useGrow(VIEW_BOX.power);
  const [px, py] = vec.transform([right ? x[1] : x[0], y[1]], viewTransform);
  return (
    <g pointerEvents="none">
      {notes.map((n, i) => (
        <Txt key={n.id} x={px + (right ? -14 : 14)} y={py + 20 * k * (i + 1)} anchor={right ? "end" : "start"} size={k * (n.bold ? 15 : 13)} color={n.color} bold={n.bold} testId={n.id}>
          {n.text}
        </Txt>
      ))}
    </g>
  );
}

function notesFor(s: SlopesState): Note[] {
  const b = baseOf(s);
  const name: Note = { text: `base ${b.text}`, color: "curve", id: "sl-base" };
  const at0: Note = { text: `slope at 0 ${eq(b.ln)}`, color: "slope", bold: true, id: "sl-at0" };
  switch (s.look) {
    case "secant":
      return [name, { text: `step h ${eq(s.h)}`, color: "input", id: "sl-h" }, { text: `slope ${eq(secantAt0(s))}`, color: "secant", bold: true, id: "sl-secant" }];
    case "guess":
      return [{ text: "dashed line: 45°", color: "limit", id: "sl-guess" }];
    case "angle":
      return [name, at0];
    case "stretch":
      return [name, { text: `${b.log} ${eq(b.ln)}`, color: "slope", bold: true, id: "sl-at0" }];
    case "run":
    case "factor":
    case "free":
      return [
        ...(s.look === "free" ? [name] : []),
        { text: `height ${eq(heightAt(s))}`, color: "output", id: "sl-height" },
        { text: `slope ${eq(slopeAt(s))}`, color: "slope", bold: true, id: "sl-slope" },
        ...(s.look === "run" ? [] : [{ text: `slope ÷ height ${eq(b.ln)}`, id: "sl-factor" }]),
      ];
  }
}

interface Ghost {
  base: number;
  name: string;
  /** Where on the curve its name goes, and on which side. */
  at: number;
  side: "nw" | "se";
}
/** The bases of the question, drawn faintly behind the one you change. */
const ANGLE_GHOSTS: readonly Ghost[] = [
  { base: 2, name: "2ˣ", at: 1.5, side: "se" },
  { base: 3, name: "3ˣ", at: 0.78, side: "nw" },
  { base: 10, name: "10ˣ", at: 0.42, side: "nw" },
];
/** Short pieces of a curve, for the labels to keep off. */
const pieces = (y: (x: number) => number, from: number, to: number, n = 24): [Vec, Vec][] => {
  const at = (i: number): Vec => [from + ((to - from) * i) / n, y(from + ((to - from) * i) / n)];
  return Array.from({ length: n }, (_, i) => [at(i), at(i + 1)]);
};
/** A line through a point, long enough to cross the picture. */
const through = ([x, y]: Vec, slope: number): [Vec, Vec] => [[x - 7, y - 7 * slope], [x + 7, y + 7 * slope]];
/** Every curve bˣ passes through (0, 1), right over the axis number, so that number moves to the other side of the axis. */
const noOne = (v: number) => (Math.abs(v) === 1 ? "" : v);
const ONE: PlaneLabel = { at: [0, 1], text: "1", color: "curve", attach: "nw", size: 14, gap: 7 };

function Power({ state, update, isEnabled }: Props) {
  const { look } = state;
  const b = baseOf(state);
  const box = VIEW_BOX.power;
  const k = useGrow(box);
  const x = xOf(state);
  const P: Vec = [x, b.value ** x];
  const slope = slopeAt(state);
  const at0 = look === "secant" || look === "angle" || look === "guess";
  const falls = b.ln < 0;
  const ghosts: readonly Ghost[] = look === "angle" ? ANGLE_GHOSTS.filter((g) => g.base !== b.value) : look === "stretch" && b.value !== Math.E ? [{ base: Math.E, name: "eˣ", at: 1.08, side: "nw" }] : [];
  const labels: PlaneLabel[] = [];
  const segments: [Vec, Vec][] = [];
  const points: Vec[] = [];
  const place = (l: PlaneLabel) => labels.push(l);
  const crossAt = (y: number): Vec => [Math.log(y) / (b.ln || 1e-9), y];
  const name = crossAt(look === "angle" ? 3.2 : 2.75);
  const lim = b.ln === 0 ? 2.8 : Math.min(2.8, Math.log(3.6) / Math.abs(b.ln));
  segments.push(...pieces((v) => b.value ** v, falls ? -lim : -2.8, falls ? 2.8 : lim));
  if (look === "angle") segments.push(through([0, 1], b.ln));
  else if (look === "secant") segments.push(through([0, 1], secantAt0(state)));
  else if (look !== "guess") segments.push(through(P, slope), [[x, 0], P]);

  if (look === "secant") {
    const Q: Vec = [state.h, b.value ** state.h];
    points.push([0, 1], Q);
    if (state.h > 0.3) {
      place({ at: [state.h / 2, 1], text: "h", color: "input", attach: "s", size: 14 });
      place({ at: [state.h, (1 + Q[1]) / 2], text: "rise", color: "output", attach: "e", size: 13 });
    }
  } else if (look === "stretch") {
    points.push(P, [x * b.ln, P[1]]);
    place({ at: [x * b.ln, 0], text: num(x * b.ln), color: "curve", attach: "sw", size: 13 });
    if (!Number.isInteger(x)) place({ at: [x, 0], text: num(x), color: "point", attach: "se", size: 13 });
  } else if (look === "run") {
    points.push(P, [x - 1, 0]);
    segments.push([[x - 1, 0], P]);
    place({ at: [x - 0.5, 0], text: "exactly 1", color: "input", attach: "s", size: 14, gap: 20 });
    place({ at: [x, P[1] / 2], text: "height", color: "output", attach: "e", size: 13 });
  } else if (!at0) {
    points.push(P);
    place({ at: [x, P[1] / 2], text: "height", color: "output", attach: falls ? "w" : "e", size: 13, optional: true });
  }
  const angle = angleAt0(state);
  if (look === "angle") place({ at: [0.62, falls ? 0.86 : 1.16], text: `${num(Math.abs(angle))}°${falls ? " down" : ""}`, color: "slope", attach: falls ? "se" : "e", size: 14, solid: true });
  if (look === "guess") place({ at: [0.62, 1.2], text: "45°", color: "limit", attach: "e", size: 14 });
  if (Math.abs(name[0]) < 2.6 && look !== "stretch") place({ at: name, text: look === "guess" ? "2ˣ" : b.curve, color: "curve", attach: falls ? "sw" : look === "angle" || b.ln > 1.5 ? "e" : "nw", size: 15, gap: b.ln > 1.5 ? 14 : 8 });
  if (look === "stretch" && b.value > 1.35) place({ at: crossAt(3.1), text: b.curve, color: "curve", attach: "se", size: 15 });
  ghosts.forEach((g) => place({ at: [g.at, g.base ** g.at], text: g.name, color: "curve", attach: g.side, gap: g.side === "se" ? 12 : 8, size: 13, optional: true, opacity: 0.8 }));

  place(ONE);
  // The dashed line of the stretch would run through this axis number, so it moves too.
  const level = look === "stretch" && Number.isInteger(P[1]) && P[1] < 4 ? P[1] : null;
  if (level && level !== 1) place({ ...ONE, at: [0, level], text: String(level), attach: "w" });

  const drag = !at0 && look !== "stretch" && isEnabled("x");
  const snap = (v: number) => xOf({ b: state.b, x: Math.min(X_REACH, Math.max(-X_REACH, Math.round(v * 10) / 10)) }) + 0;
  const arc = (to: number) => (t: number): Vec => [0.6 * Math.cos(t * to), 1 + 0.6 * Math.sin(t * to)];
  return (
    <>
      {/* On a wide screen ±3 would be cut in half by the edge. */}
      <Coordinates.Cartesian xAxis={{ lines: 1, labels: (v) => (Math.abs(v) < 3 ? v : "") }} yAxis={{ lines: 1, labels: (v) => (v === level ? "" : noOne(v)) }} />
      {ghosts.map((g) => (
        <Plot.OfX key={g.name} y={(v) => g.base ** v} color={cssVar("curve")} weight={2} opacity={0.35} />
      ))}
      {look === "guess" && <Line.PointSlope point={[0, 1]} slope={1} color={cssVar("limit")} style="dashed" weight={2} />}
      {(look === "angle" || look === "guess") && <Line.Segment point1={[0, 1]} point2={[1.1, 1]} color="var(--mafs-origin-color)" weight={1.5} style="dashed" />}
      <Plot.OfX y={(v) => b.value ** v} color={cssVar("curve")} weight={3.25} />
      {look === "secant" && (
        <>
          <Line.PointSlope point={[0, 1]} slope={secantAt0(state)} color={cssVar("secant")} weight={2.5} />
          {state.h > 0.05 && (
            <>
              <Line.Segment point1={[0, 1]} point2={[state.h, 1]} color={cssVar("input")} weight={3} />
              <Line.Segment point1={[state.h, 1]} point2={[state.h, b.value ** state.h]} color={cssVar("output")} weight={3} />
            </>
          )}
          <Point x={state.h} y={b.value ** state.h} color={cssVar("secant")} />
          <Point x={0} y={1} color={cssVar("point")} />
        </>
      )}
      {(look === "angle" || look === "guess") && (
        <>
          {look === "angle" && <Line.PointSlope point={[0, 1]} slope={b.ln} color={cssVar("slope")} style="dashed" weight={2.5} />}
          <Plot.Parametric xy={arc(look === "guess" ? Math.PI / 4 : Math.atan(b.ln))} domain={[0, 1]} color={cssVar(look === "guess" ? "limit" : "slope")} weight={2} />
          <Point x={0} y={1} color={cssVar("point")} />
        </>
      )}
      {look === "stretch" && (
        <>
          <Line.Segment point1={[0, P[1]]} point2={P} color={cssVar("point")} weight={2} style="dashed" />
          <Line.Segment point1={P} point2={[x, 0]} color={cssVar("point")} weight={1.5} style="dashed" />
          <Line.Segment point1={[x * b.ln, P[1]]} point2={[x * b.ln, 0]} color={cssVar("curve")} weight={1.5} style="dashed" />
          <Line.PointSlope point={P} slope={slope} color={cssVar("slope")} weight={2.5} />
          <Line.PointSlope point={[x * b.ln, P[1]]} slope={P[1]} color={cssVar("slope")} weight={1.75} opacity={0.5} />
          <Point x={x * b.ln} y={P[1]} color={cssVar("curve")} />
          <Point x={x} y={P[1]} color={cssVar("point")} />
        </>
      )}
      {!at0 && look !== "stretch" && (
        <>
          <Line.PointSlope point={P} slope={slope} color={cssVar("slope")} weight={2.5} />
          <Line.Segment point1={[x, 0]} point2={P} color={cssVar("output")} weight={3.5} />
          {look === "run" && (
            <>
              <Line.Segment point1={[x - 1, 0]} point2={[x, 0]} color={cssVar("input")} weight={4} />
              <Point x={x - 1} y={0} color={cssVar("slope")} />
            </>
          )}
        </>
      )}
      <PlaneLabels items={labels.map((l) => ({ ...l, size: k * (l.size ?? 14) }))} view={box} points={points} segments={segments} ticks={{ x: 1, y: 1 }} />
      <Notes notes={notesFor(state)} right={falls} />
      {!at0 && look !== "stretch" && (drag ? <MovablePoint point={P} color={cssVar("point")} constrain={([v]) => [snap(v), b.value ** snap(v)]} onMove={([v]) => update({ x: snap(v) })} /> : <Point x={P[0]} y={P[1]} color={cssVar("point")} />)}
    </>
  );
}

// ---------- eˣ and ln x ----------

function Mirror({ state, update, isEnabled }: Props) {
  const a = aOf(state);
  const t = Math.log(a);
  const box = VIEW_BOX.mirror;
  const k = useGrow(box);
  const P: Vec = [a, t];
  const Q: Vec = [t, a];
  const snap = (v: number) => Math.min(A_RANGE[1], Math.max(A_RANGE[0], Math.round(v * 10)));
  const labels: PlaneLabel[] = [
    { at: Q, text: `slope ${num(a)}`, color: "slope", attach: "w", size: 14, gap: 12 },
    { at: P, text: state.a === 10 ? "slope 1" : `slope ${oneOver(state)}`, color: "slope", attach: "se", size: 14, gap: 10 },
    { at: [1.03, Math.exp(1.03)], text: "eˣ", color: "curve", attach: "se", size: 15 },
    { at: [3.75, Math.log(3.75)], text: "ln x", color: "output", attach: "se", size: 15 },
    { at: [2.72, 2.72], text: "mirror", color: "point", attach: "se", size: 12, optional: true },
    ONE,
    { ...ONE, at: [0, -1], text: "−1", attach: "w" },
  ];
  return (
    <>
      <Coordinates.Cartesian xAxis={{ lines: 1 }} yAxis={{ lines: 1, labels: noOne }} />
      <Line.Segment point1={[-2, -2]} point2={[4, 4]} color="var(--mafs-origin-color)" style="dashed" weight={1.5} />
      <Plot.OfX y={Math.exp} color={cssVar("curve")} weight={3} />
      <Plot.OfX y={(v) => Math.log(v)} domain={[0.15, 8]} color={cssVar("output")} weight={3} />
      <Line.Segment point1={P} point2={Q} color={cssVar("point")} style="dashed" weight={1.5} opacity={0.6} />
      <Line.PointSlope point={Q} slope={a} color={cssVar("slope")} weight={2.25} />
      <Line.PointSlope point={P} slope={1 / a} color={cssVar("slope")} weight={2.25} />
      <Point x={Q[0]} y={Q[1]} color={cssVar("point")} />
      <PlaneLabels items={labels.map((l) => ({ ...l, size: k * (l.size ?? 14) }))} view={box} points={[P, Q]} segments={[[P, Q], [[-2, -2], [4, 4]], through(P, 1 / a), through(Q, a), ...pieces(Math.exp, -1.9, 1.2), ...pieces(Math.log, 0.24, 4.8)]} ticks={{ x: 1, y: 1 }} />
      {isEnabled("a") ? (
        <MovablePoint
          point={P}
          color={cssVar("point")}
          constrain={([v]) => {
            const at = aOf({ a: snap(v) });
            return [at, Math.log(at)];
          }}
          onMove={([v]) => update({ a: snap(v) })}
        />
      ) : (
        <Point x={P[0]} y={P[1]} color={cssVar("point")} />
      )}
    </>
  );
}

// ---------- the turning tip ----------

function T({ size = 12, ...rest }: ComponentProps<typeof Txt>) {
  return <Txt size={size * grow(usePixelFrame().width)} {...rest} />;
}

function Circle({ state }: { state: SlopesState }) {
  const f = usePixelFrame();
  const [s, c, th] = [sinOf(state), cosOf(state), radians(state)];
  const [top, bottom] = [f.top + 36, f.bottom - 32];
  // The unit arrow at the tip reaches up to √2 from the center.
  const r = Math.min((0.47 * f.width) / 2.9, (bottom - top) / 2.9);
  const O: Px = [f.left + 1.45 * r + 4, (top + bottom) / 2];
  const P: Px = [O[0] + r * c, O[1] - r * s];
  const V: Px = [P[0] - r * s, P[1] - r * c];
  const up: Px = [P[0], P[1] - r * c];
  const x0 = O[0] + 1.5 * r + 10;
  const x1 = f.right - 16;
  const k = (x1 - x0) / (2 * Math.PI);
  const wave = Array.from({ length: 121 }, (_, i) => [x0 + ((x1 - x0) * i) / 120, O[1] - r * Math.sin((i / 120) * 2 * Math.PI)] as Px);
  const W: Px = [x0 + k * th, P[1]];
  const run = Math.min(34, (0.62 * r) / Math.max(0.01, Math.abs((c * r) / k)));
  const m = (c * r) / k;
  const arc = Array.from({ length: 25 }, (_, i) => [O[0] + 0.28 * r * Math.cos((th * i) / 24), O[1] - 0.28 * r * Math.sin((th * i) / 24)] as Px);
  // On the side of the green arrow where the blue one isn't.
  const right = s >= 0;
  return (
    <g pointerEvents="none">
      <Caption x={(f.left + f.right) / 2} y={f.top + 18} testId="sl-title">
        The tip rises at the rate cos θ
      </Caption>
      <line x1={O[0] - 1.3 * r} x2={O[0] + 1.3 * r} y1={O[1]} y2={O[1]} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
      <circle cx={O[0]} cy={O[1]} r={r} style={{ fill: "none", stroke: cssVar("curve"), strokeWidth: 2.25 }} />
      {state.deg > 0 && <path d={path(arc)} style={stroke("area", 2)} />}
      <path d={path([O, P])} style={stroke("point", 2)} />
      <path d={path([P, [P[0], O[1]]])} style={stroke("output", 3.5)} />
      <path d={path([V, up])} style={stroke("point", 1.25, "4 4")} />
      <Arrow from={P} to={V} color="input" width={3} testId="sl-speed" />
      <Arrow from={P} to={up} color="slope" width={3.5} testId="sl-rise" />
      <Dot at={P} />
      <T x={O[0] + 0.52 * r * Math.cos(th / 2)} y={O[1] - 0.52 * r * Math.sin(th / 2)} color="area">
        θ
      </T>
      <line x1={x0} x2={x1} y1={O[1]} y2={O[1]} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
      {[90, 180, 270, 360].map((d) => (
        <g key={d}>
          <line x1={x0 + k * d * (Math.PI / 180)} x2={x0 + k * d * (Math.PI / 180)} y1={O[1] - 3} y2={O[1] + 3} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
          {/* Each number goes to the side of the axis where the graph isn't. */}
          <T x={x0 + k * d * (Math.PI / 180) + (d === 180 ? 15 : d === 360 ? -4 : 0)} y={O[1] + (d === 180 || d === 360 ? -13 : 14)} size={11}>
            {`${d}°`}
          </T>
        </g>
      ))}
      <path d={path(wave)} style={stroke("output", 2.75)} />
      <path d={path([P, W])} style={stroke("output", 1.25, "3 4")} />
      <path d={path([[W[0] - run, W[1] + run * m], [W[0] + run, W[1] - run * m]])} style={stroke("slope", 2.5)} />
      <Dot at={W} color="output" r={5.5} />
      <T x={f.left + 14} y={f.top + 42} anchor="start" size={13} color="output" testId="sl-sin">
        {`sin θ ${eq(s)}`}
      </T>
      <T x={f.right - 14} y={f.top + 42} anchor="end" size={13} color="slope" bold testId="sl-cos">
        {`slope = cos θ ${eq(c)}`}
      </T>
      {Math.abs(c) > 0.3 && (
        <T x={P[0] + (right ? 7 : -7)} y={(P[1] + up[1]) / 2} anchor={right ? "start" : "end"} color="slope" bold>
          cos θ
        </T>
      )}
      <T x={(f.left + f.right) / 2} y={f.bottom - 14} testId="sl-foot">
        blue arrow: speed 1. The graph is squeezed sideways.
      </T>
    </g>
  );
}

// ---------- the page's picture ----------

function labelFor(s: SlopesState): string {
  if (s.view === "circle") return `A point on the unit circle at ${num(s.deg)} degrees, and the graph of sine. Its height is ${num(sinOf(s))} and rises at the rate ${num(cosOf(s))}`;
  if (s.view === "mirror") return `The graphs of e to the x and ln x, mirror images. At x ${eq(aOf(s))} the slope of ln x is ${num(1 / aOf(s))}, and the slope of e to the x at the mirrored point is ${num(aOf(s))}`;
  const b = baseOf(s);
  if (s.look === "guess") return "The graph of 2 to the x and a dashed line that climbs through (0, 1) at 45 degrees";
  if (s.look === "secant") return `The graph of 2 to the x with a line through its points at 0 and ${num(s.h)}. The line's slope is ${num(secantAt0(s))}`;
  if (s.look === "angle") return `The graph of b to the x for the base ${b.text}. Its slope at 0 is ${num(b.ln)}, an angle of ${num(angleAt0(s))} degrees`;
  return `The graph of b to the x for the base ${b.text}. At x ${eq(xOf(s))} its height is ${num(heightAt(s))} and its slope is ${num(slopeAt(s))}`;
}

export function Visual(props: Props) {
  const { state } = props;
  const circle = state.view === "circle";
  const box = circle ? { x: [0, 1] as [number, number], y: [0, 1] as [number, number] } : VIEW_BOX[state.view as "power" | "mirror"];
  return (
    // On the graphs both axes have the same scale: otherwise 45° wouldn't look like 45°.
    <MafsFrame key={state.view} viewBox={box} ratio={0.75} minHeight={240} maxHeight={480} preserveAspectRatio={circle ? false : "contain"} label={labelFor(state)} testId="sl-main">
      {circle ? <Circle state={state} /> : state.view === "mirror" ? <Mirror {...props} /> : <Power {...props} />}
    </MafsFrame>
  );
}
