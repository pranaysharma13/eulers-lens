"use client";

import { Coordinates, Line, MovablePoint, Point } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import { ROADS, VIEW, snapPoint, twoPoints, type SlopeControl, type SlopeState, type Vec } from "./math";

const n = (x: number) => fmt(x).text;
const addr = ([x, y]: Vec) => `(${n(x)}, ${n(y)})`;
/** Axis numbers on every second line, so they stay readable on a phone. */
const evenLabels = (v: number) => (v % 2 === 0 ? (v < 0 ? `−${-v}` : String(v)) : "");

/** The rise/run triangle from `a`: right by run, then up by rise. */
interface Tri {
  a: Vec;
  run: number;
  rise: number;
}
const cornerOf = ({ a, run }: Tri): Vec => [a[0] + run, a[1]];
const tipOf = ({ a, run, rise }: Tri): Vec => [a[0] + run, a[1] + rise];

function Triangle({ t }: { t: Tri }) {
  return (
    <>
      {t.run !== 0 && <Line.Segment point1={t.a} point2={cornerOf(t)} color={cssVar("input")} weight={3.5} />}
      {t.rise !== 0 && <Line.Segment point1={cornerOf(t)} point2={tipOf(t)} color={cssVar("output")} weight={3.5} />}
    </>
  );
}

/** "run = 4" on the outside of the flat side, "rise = 3" beside the upright one. */
function triangleLabels(t: Tri): PlaneLabel[] {
  const out: PlaneLabel[] = [];
  const tip = tipOf(t);
  if (t.rise !== 0) out.push({ at: [tip[0], t.a[1] + t.rise / 2], text: `rise = ${n(t.rise)}`, color: "output", attach: t.run >= 0 ? "e" : "w" });
  if (t.run !== 0) out.push({ at: [t.a[0] + t.run / 2, t.a[1]], text: `run = ${n(t.run)}`, color: "input", attach: t.rise >= 0 ? "s" : "n" });
  return out;
}

export function Visual({ state, update, isEnabled }: ConceptViewProps<SlopeState, SlopeControl>) {
  const snap = (v: Vec) => snapPoint(v, state.fine);
  const isMb = state.mode === "mb";
  const { p1, p2 } = state;
  const tp = twoPoints(p1, p2);
  const road = state.other ? ROADS[state.other] : null;
  const roadText = road ? `, with ${road.label} from (0, 0) to ${addr(road.end)} for comparison` : "";
  const label =
    (isMb ? `The line y = ${n(state.m)}x + ${n(state.b)}` : tp.kind === "same" ? "Two equal points P₁ and P₂: no line" : `The line through P₁ ${addr(p1)} and P₂ ${addr(p2)}`) + roadText;

  const tri: Tri | null = !state.showTriangle
    ? null
    : isMb
      ? { a: [0, state.b], run: 1, rise: state.m }
      : tp.kind === "same"
        ? null
        : { a: p1, run: tp.kind === "line" ? tp.run : 0, rise: tp.rise };

  // Most important first: each label takes the free side nearest to the one it asks for.
  const labels: PlaneLabel[] = [];
  const points: Vec[] = [];
  const segments: [Vec, Vec][] = [];
  if (tri) segments.push([tri.a, cornerOf(tri)], [cornerOf(tri), tipOf(tri)], [tri.a, tipOf(tri)]);
  if (road) {
    points.push(road.end);
    segments.push([[0, 0], road.end]);
  }

  if (isMb) {
    points.push([0, state.b]);
    segments.push([[VIEW.x[0], state.b + state.m * VIEW.x[0]], [VIEW.x[1], state.b + state.m * VIEW.x[1]]]);
    labels.push({ at: [0, state.b], text: `(0, b) = ${addr([0, state.b])}`, color: "output", attach: state.m >= 0 ? "nw" : "sw" });
    if (tri) labels.push(...triangleLabels(tri));
  } else {
    if (tp.kind === "same") {
      points.push(p1);
      labels.push({ at: p1, text: "P₁ = P₂: no line", color: "point", attach: "ne" });
    } else {
      points.push(p1, p2);
      // The sides the line itself leaves free: above it when it goes up, and away from it at each end when it goes down.
      const up = tp.kind === "line" && tp.rise * tp.run >= 0;
      const free = (rightmost: boolean) => (tp.kind === "vertical" ? "ne" : up ? "nw" : rightmost ? "ne" : "sw");
      labels.push({ at: p2, text: `P₂ ${addr(p2)}`, color: "point", attach: free(p2[0] >= p1[0]), gap: 12 });
      labels.push({ at: p1, text: `P₁ ${addr(p1)}`, color: "point", attach: free(p1[0] > p2[0]), gap: 12 });
    }
    if (tp.kind === "line") {
      // Halfway along the line, or further on when road one's label is there.
      const part = state.other === "one" ? 0.75 : 0.5;
      if (tri) labels.push({ at: [p1[0] + tri.run * part, p1[1] + tri.rise * part], text: `m = ${tp.m.text}`, color: "slope", attach: tri.rise * tri.run >= 0 ? "nw" : "ne", size: 15 });
      if (state.showEquation) {
        points.push([0, tp.b.value]);
        labels.push({ at: [0, tp.b.value], text: "(0, b)", color: "output", attach: "se" });
      }
    }
    if (tp.kind === "vertical") {
      segments.push([[tp.x, VIEW.y[0]], [tp.x, VIEW.y[1]]]);
      labels.push({ at: [tp.x, VIEW.y[1] - 1], text: `x = ${n(tp.x)}: slope undefined`, color: "curve", attach: tp.x > 4 ? "w" : "e" });
    }
    if (tri) labels.push(...triangleLabels(tri));
  }
  if (road) labels.push({ at: road.end, text: `${road.label} ${addr(road.end)}`, color: "secant", attach: state.other === "one" ? "nw" : "se", size: 13 });

  return (
    <MafsFrame viewBox={VIEW} ratio={(VIEW.y[1] - VIEW.y[0]) / (VIEW.x[1] - VIEW.x[0])} maxHeight={560} preserveAspectRatio="contain" label={label} testId="slope-main">
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines: 1, labels: evenLabels }} yAxis={{ lines: 1, labels: evenLabels }} />

      {road && (
        <>
          <Line.Segment point1={[0, 0]} point2={road.end} color={cssVar("secant")} weight={2.5} style="dashed" />
          <Point x={road.end[0]} y={road.end[1]} color={cssVar("secant")} />
        </>
      )}

      {isMb ? (
        <>
          <Line.PointSlope point={[0, state.b]} slope={state.m} color={cssVar("curve")} weight={3} />
          {tri && <Triangle t={tri} />}
          <Point x={0} y={state.b} color={cssVar("output")} />
        </>
      ) : (
        <>
          {tp.kind === "line" && <Line.ThroughPoints point1={p1} point2={p2} color={cssVar("curve")} weight={3} />}
          {tp.kind === "vertical" && <Line.Segment point1={[tp.x, VIEW.y[0]]} point2={[tp.x, VIEW.y[1]]} color={cssVar("curve")} weight={3} />}
          {tri && <Triangle t={tri} />}
          {state.showEquation && tp.kind === "line" && <Point x={0} y={tp.b.value} color={cssVar("output")} />}
          {!isEnabled("dragP1") && <Point x={p1[0]} y={p1[1]} color={cssVar("point")} />}
          {!isEnabled("dragP2") && <Point x={p2[0]} y={p2[1]} color={cssVar("point")} />}
        </>
      )}

      <PlaneLabels items={labels} view={VIEW} ticks={{ x: 2, y: 2 }} points={points} segments={segments} />

      {!isMb && isEnabled("dragP1") && <MovablePoint point={p1} color={cssVar("point")} constrain={snap} onMove={(v) => update({ p1: v })} />}
      {!isMb && isEnabled("dragP2") && <MovablePoint point={p2} color={cssVar("point")} constrain={snap} onMove={(v) => update({ p2: v })} />}
    </MafsFrame>
  );
}
