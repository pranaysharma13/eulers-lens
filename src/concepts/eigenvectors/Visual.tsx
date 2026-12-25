"use client";

import { Circle, Coordinates, Line, MovablePoint, Vector } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, tipAttach, type Attach, type PlaneLabel } from "@/components/PlaneLabels";
import { TransformedGrid } from "@/components/TransformedGrid";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import {
  apply,
  constrainTheta,
  eigen2x2,
  eigenLines,
  isEigenDirection,
  unitAt,
  type EigenControl,
  type EigenState,
  type Vec,
} from "./math";

const R = 3.6;
const VIEW: { x: [number, number]; y: [number, number] } = { x: [-R, R], y: [-R, R] };
/** Eigen-line labels sit this far out along the line. */
const LABEL_R = 2.9;

/** The side of a line through the origin where a label clears it. */
const besideLine = ([x, y]: Vec): Attach => (Math.abs(y) < 0.1 ? "n" : Math.abs(x) < 0.1 ? "e" : x * y > 0 ? "se" : "ne");

export function Visual({ state, update, isEnabled }: ConceptViewProps<EigenState, EigenControl>) {
  const v = unitAt(state.theta);
  const Av = apply(state, v);
  const e = eigen2x2(state);
  const lines = eigenLines(e);
  const onLine = isEigenDirection(state, v);
  const c1: Vec = [state.a, state.c];
  const c2: Vec = [state.b, state.d];

  const O: Vec = [0, 0];
  const far = (d: Vec): [Vec, Vec] => [[-2 * R * d[0], -2 * R * d[1]], [2 * R * d[0], 2 * R * d[1]]];
  // v and Av first: they are the subject, and the λ labels can sit anywhere along their lines.
  const labels: PlaneLabel[] = [
    { at: v, text: "v", color: "vector", attach: onLine ? besideLine(v) : tipAttach(v), gap: 11, size: 15 },
    { at: Av, text: onLine ? "Av = λv" : "Av", color: "output", attach: onLine ? besideLine(v) : tipAttach(Av), gap: 11, size: 15 },
  ];
  const segments: [Vec, Vec][] = [[O, v], [O, Av]];
  if (state.showLine) segments.push(far(v));
  if (state.showEigenLines)
    lines.forEach((l, i) => {
      // One label on each half of the picture, so the two never meet.
      const k = (i === 0 ? 1 : -1) * LABEL_R;
      segments.push(far(l.dir));
      labels.push({ at: [k * l.dir[0], k * l.dir[1]], text: `λ ${rel(l.value)} ${fmt(l.value).text}`, color: "eigen", attach: besideLine(l.dir) });
    });

  return (
    <MafsFrame
      viewBox={VIEW}
      ratio={1}
      maxHeight={560}
      preserveAspectRatio="contain"
      label="A unit vector v on the unit circle and its image Av under the matrix A, with the eigen-lines of A"
      testId="eigen-main"
    >
      <Coordinates.Cartesian subdivisions={false} />
      {state.showGrid && <TransformedGrid c1={c1} c2={c2} opacity={0.4} />}
      <Circle center={[0, 0]} radius={1} color={cssVar("grid")} fillOpacity={0} weight={1.5} strokeStyle="dashed" />

      {state.showEigenLines &&
        lines.map((l, i) => <Line.ThroughPoints key={i} point1={[0, 0]} point2={l.dir} color={cssVar("eigen")} weight={3} opacity={0.85} />)}

      {state.showLine && (
        <Line.ThroughPoints point1={[0, 0]} point2={v} color={cssVar("vector")} weight={1.5} opacity={0.45} style="dashed" />
      )}

      <Vector tip={Av} color={cssVar("output")} weight={onLine ? 5 : 3.5} />
      <Vector tip={v} color={cssVar("vector")} weight={3.5} />
      <PlaneLabels items={labels} view={VIEW} ticks={{ x: 1, y: 1 }} points={[v, Av]} segments={segments} />

      {isEnabled("dragV") && (
        <MovablePoint
          point={v}
          color={cssVar("vector")}
          constrain={(p) => unitAt(constrainTheta(state, p, state.magnet))}
          onMove={(p) => update({ theta: constrainTheta(state, p, state.magnet), sweeping: false })}
        />
      )}
    </MafsFrame>
  );
}
