"use client";

import { Circle, Coordinates, Line, MovablePoint, Text, Vector } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { TransformedGrid } from "@/components/TransformedGrid";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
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

const VIEW = 3.6;
/** Eigen-line labels sit this far out along the line. */
const LABEL_R = 2.9;

export function Visual({ state, update, isEnabled }: ConceptViewProps<EigenState, EigenControl>) {
  const v = unitAt(state.theta);
  const Av = apply(state, v);
  const e = eigen2x2(state);
  const lines = eigenLines(e);
  const onLine = isEigenDirection(state, v);
  const c1: Vec = [state.a, state.c];
  const c2: Vec = [state.b, state.d];

  return (
    <MafsFrame
      viewBox={{ x: [-VIEW, VIEW], y: [-VIEW, VIEW] }}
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
        lines.map((l, i) => {
          // Put each label on the side of the line that is inside the view and away from the other label.
          const s = i === 0 ? 1 : -1;
          const at: Vec = [s * LABEL_R * l.dir[0], s * LABEL_R * l.dir[1]];
          return (
            <g key={i}>
              <Line.ThroughPoints point1={[0, 0]} point2={l.dir} color={cssVar("eigen")} weight={3} opacity={0.85} />
              <Text x={at[0]} y={at[1]} attach={at[1] >= 0 ? "se" : "ne"} attachDistance={8} color={cssVar("eigen")} size={14}>
                {`λ ${fmt(l.value).approx ? "≈" : "="} ${fmt(l.value).text}`}
              </Text>
            </g>
          );
        })}

      {state.showLine && (
        <Line.ThroughPoints point1={[0, 0]} point2={v} color={cssVar("vector")} weight={1.5} opacity={0.45} style="dashed" />
      )}

      <Vector tip={Av} color={cssVar("output")} weight={onLine ? 5 : 3.5} />
      <Vector tip={v} color={cssVar("vector")} weight={3.5} />
      <Text x={Av[0]} y={Av[1]} attach="ne" attachDistance={16} color={cssVar("output")} size={15}>
        {onLine ? "Av = λv" : "Av"}
      </Text>
      <Text x={v[0]} y={v[1]} attach="sw" attachDistance={20} color={cssVar("vector")} size={15}>
        v
      </Text>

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
