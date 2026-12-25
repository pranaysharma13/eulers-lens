"use client";

import { Coordinates, Line, MovablePoint, Plot, Point } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import { D_RANGE, HK_RANGE, HK_STEP, VIEW, clamp, f, roots, roundTo, vertexForm, type QuadControl, type QuadState } from "./math";

type Vec = [number, number];
const n = (x: number) => fmt(x).text;
const evenLabels = (v: number) => (v % 2 === 0 ? (v < 0 ? `−${-v}` : String(v)) : "");

const inView = ([x, y]: Vec) => x >= VIEW.x[0] && x <= VIEW.x[1] && y >= VIEW.y[0] && y <= VIEW.y[1];

export function Visual({ state, update, isEnabled }: ConceptViewProps<QuadState, QuadControl>) {
  const { a, h, k } = state;
  const r = roots(state);
  const vertex: Vec = [h, k];
  const snapHK = ([x, y]: Vec): Vec => [roundTo(clamp(x, HK_RANGE[0], HK_RANGE[1]), HK_STEP), roundTo(clamp(y, HK_RANGE[0], HK_RANGE[1]), HK_STEP)];
  const pairX = h + state.d;
  const pairY = f(state, pairX);
  const opens = a > 0 ? "opens up" : "opens down";
  const label = `The parabola ${vertexForm(state).text}, vertex (${n(h)}, ${n(k)}), ${opens}, ${
    r.count === 2 ? `two real roots ${r.each.map((e) => e.text).join(" and ")}` : r.count === 1 ? `one real root at x = ${r.pmText}` : "no real roots"
  }`;

  const labels: PlaneLabel[] = [];
  const points: Vec[] = [vertex];
  const segments: [Vec, Vec][] = [];
  for (let x = VIEW.x[0]; x < VIEW.x[1]; x += 0.25) segments.push([[x, f(state, x)], [x + 0.25, f(state, x + 0.25)]]);
  // Below the vertex when the parabola opens up (outside the U), above it when it opens down.
  labels.push({ at: vertex, text: `vertex (${n(h)}, ${n(k)})${state.showRoots && r.count === 1 ? ": the one root" : ""}`, color: "point", attach: a > 0 ? "s" : "n", gap: 12 });
  if (state.showRoots && r.count === 2) {
    // On the side of the x-axis without numbers, where the curve isn't: between the roots when it opens up, outside them when it opens down.
    r.values.forEach((x, i) => {
      if (!inView([x, 0])) return;
      points.push([x, 0]);
      labels.push({ at: [x, 0], text: `x${i === 0 ? "₁" : "₂"}`, color: "limit", attach: (i === 0) === a > 0 ? "ne" : "nw" });
    });
  }
  if (state.showPair) {
    points.push([h - state.d, pairY], [pairX, pairY]);
    segments.push([[h - state.d, pairY], [pairX, pairY]]);
    labels.push({ at: [h - state.d, pairY], text: `(${n(h - state.d)}, ${n(pairY)})`, color: "output", attach: "w", gap: 12 });
    labels.push({ at: [pairX, pairY], text: `(${n(pairX)}, ${n(pairY)})`, color: "output", attach: "e", gap: 12 });
  }
  if (state.showAxis) {
    segments.push([[h, VIEW.y[0]], [h, VIEW.y[1]]]);
    labels.push({ at: [h, a > 0 ? 5 : -5], text: `x = ${n(h)}`, color: "input", attach: h > 3 ? "w" : "e" });
  }

  return (
    <MafsFrame viewBox={VIEW} ratio={(VIEW.y[1] - VIEW.y[0]) / (VIEW.x[1] - VIEW.x[0])} maxHeight={560} preserveAspectRatio="contain" label={label} testId="quad-main">
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines: 1, labels: evenLabels }} yAxis={{ lines: 1, labels: evenLabels }} />

      {state.showAxis && (
        <Line.Segment point1={[h, VIEW.y[0]]} point2={[h, VIEW.y[1]]} color={cssVar("input")} style="dashed" weight={2} opacity={0.8} />
      )}

      <Plot.OfX y={(x) => f(state, x)} color={cssVar("curve")} weight={3} />

      {state.showPair && (
        <>
          <Line.Segment point1={[h - state.d, pairY]} point2={[pairX, pairY]} color={cssVar("output")} style="dashed" weight={2} />
          <Point x={h - state.d} y={pairY} color={cssVar("output")} />
          {!isEnabled("dragPair") && <Point x={pairX} y={pairY} color={cssVar("output")} />}
        </>
      )}

      {state.showRoots &&
        r.count === 2 &&
        r.values.map((x, i) =>
          inView([x, 0]) ? (
            <Point key={i} x={x} y={0} color={cssVar("limit")} />
          ) : null,
        )}

      {!isEnabled("vertex") && <Point x={h} y={k} color={cssVar("point")} />}
      <PlaneLabels items={labels} view={VIEW} ticks={{ x: 2, y: 2 }} points={points} segments={segments} />
      {isEnabled("vertex") && <MovablePoint point={vertex} color={cssVar("point")} constrain={snapHK} onMove={([x, y]) => update({ h: x, k: y })} />}
      {state.showPair && isEnabled("dragPair") && (
        <MovablePoint
          point={[pairX, pairY]}
          color={cssVar("output")}
          constrain={([x]) => {
            const d = roundTo(clamp(Math.abs(x - h), D_RANGE[0], D_RANGE[1]), HK_STEP);
            return [h + d, f(state, h + d)];
          }}
          onMove={([x]) => update({ d: x - h })}
        />
      )}
    </MafsFrame>
  );
}
