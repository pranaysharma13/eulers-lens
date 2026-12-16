"use client";

import { Coordinates, Line, MovablePoint, Polygon, Text, Vector, useTransformContext, vec } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { add, norm, scale, sub } from "@/lib/math/linear2d";
import { cssVar } from "@/lib/palette";
import {
  EPS,
  ENTRY_LIMIT,
  SAMPLE_LIMIT,
  col1,
  col2,
  shownMatrix,
  snapValue,
  type MatrixControl,
  type MatrixState,
  type Vec,
} from "./math";

const K = Array.from({ length: 21 }, (_, i) => i - 10);

/** Two labelled tips closer than this (in pixels) would overlap: the lower-priority label is hidden. */
const LABEL_MIN_PX = 12;

/**
 * Tip labels. Priority: A·î and A·ĵ (always shown), then A·v, then the faint v.
 * A lower-priority label is hidden when its tip is within LABEL_MIN_PX of a higher one;
 * the arrows stay, and the readouts still give every value.
 */
function TipLabels({ c1, c2, v, Av, showSample }: { c1: Vec; c2: Vec; v: Vec; Av: Vec; showSample: boolean }) {
  const { viewTransform } = useTransformContext();
  const near = (p: Vec, q: Vec) => norm(sub(vec.transform(p, viewTransform), vec.transform(q, viewTransform))) < LABEL_MIN_PX;
  const showAv = showSample && !near(Av, c1) && !near(Av, c2);
  const showV = showSample && !near(v, c1) && !near(v, c2) && !(showAv && near(v, Av));
  return (
    <>
      {showV && (
        <Text x={v[0]} y={v[1]} attach="ne" attachDistance={10} color={cssVar("vector")} size={14} svgTextProps={{ opacity: 0.7 }}>
          v
        </Text>
      )}
      {showAv && (
        <Text x={Av[0]} y={Av[1]} attach="ne" attachDistance={12} color={cssVar("vector")} size={15}>
          A·v
        </Text>
      )}
      <Text x={c1[0]} y={c1[1]} attach="se" attachDistance={14} color={cssVar("basisI")} size={15}>
        A·î
      </Text>
      <Text x={c2[0]} y={c2[1]} attach="nw" attachDistance={14} color={cssVar("basisJ")} size={15}>
        A·ĵ
      </Text>
    </>
  );
}

export function Visual({ state, update, isEnabled }: ConceptViewProps<MatrixState, MatrixControl>) {
  const M = shownMatrix(state);
  const c1 = col1(M);
  const c2 = col2(M);
  const [x, y] = state.sample;
  const xc1 = scale(x, c1);
  const Av = add(xc1, scale(y, c2));
  const snapPoint = ([px, py]: Vec): Vec => [snapValue(px, state.snap, ENTRY_LIMIT), snapValue(py, state.snap, ENTRY_LIMIT)];
  const snapSample = ([px, py]: Vec): Vec => [snapValue(px, state.snap, SAMPLE_LIMIT), snapValue(py, state.snap, SAMPLE_LIMIT)];

  return (
    <MafsFrame
      viewBox={{ x: [-5, 5], y: [-5, 5] }}
      ratio={1}
      maxHeight={560}
      preserveAspectRatio="contain"
      label="The plane, its grid and the basis arrows after applying the matrix A"
      testId="matrix-main"
    >
      {/* Faint original grid */}
      <Coordinates.Cartesian subdivisions={false} />

      {/* Image of the integer grid. x = k maps to k·col₁ + s·col₂; y = k maps to s·col₁ + k·col₂. */}
      {state.showTransformedGrid && (
        <>
          {norm(c2) > EPS &&
            K.map((k) => (
              <Line.ThroughPoints
                key={`v${k}`}
                point1={scale(k, c1)}
                point2={add(scale(k, c1), c2)}
                color={cssVar("grid")}
                weight={k === 0 ? 2.5 : 1.25}
                opacity={k === 0 ? 0.9 : 0.6}
              />
            ))}
          {norm(c1) > EPS &&
            K.map((k) => (
              <Line.ThroughPoints
                key={`h${k}`}
                point1={scale(k, c2)}
                point2={add(scale(k, c2), c1)}
                color={cssVar("grid")}
                weight={k === 0 ? 2.5 : 1.25}
                opacity={k === 0 ? 0.9 : 0.6}
              />
            ))}
        </>
      )}

      {state.showUnitSquare && (
        <Polygon points={[[0, 0], c1, add(c1, c2), c2]} color={cssVar("area")} fillOpacity={0.22} weight={2} />
      )}

      {/* Original basis, faint */}
      <Vector tip={[1, 0]} color={cssVar("basisI")} opacity={0.35} weight={2} />
      <Vector tip={[0, 1]} color={cssVar("basisJ")} opacity={0.35} weight={2} />

      {state.showSample && (
        <>
          <Vector tip={state.sample} color={cssVar("vector")} opacity={0.35} weight={2} style="dashed" />
          {/* A·v = x·col₁ + y·col₂, tip to tail */}
          <Vector tip={xc1} color={cssVar("basisI")} weight={2.5} />
          <Vector tail={xc1} tip={Av} color={cssVar("basisJ")} weight={2.5} />
          <Vector tip={Av} color={cssVar("vector")} weight={3.5} />
        </>
      )}

      {/* Transformed basis: the columns of the shown matrix */}
      <Vector tip={c1} color={cssVar("basisI")} weight={3.5} />
      <Vector tip={c2} color={cssVar("basisJ")} weight={3.5} />
      <TipLabels c1={c1} c2={c2} v={state.sample} Av={Av} showSample={state.showSample} />

      {isEnabled("dragBasis") && (
        <>
          <MovablePoint
            point={c1}
            color={cssVar("basisI")}
            constrain={snapPoint}
            onMove={([a, c]) => update({ a, c, progress: 1 })}
          />
          <MovablePoint
            point={c2}
            color={cssVar("basisJ")}
            constrain={snapPoint}
            onMove={([b, d]) => update({ b, d, progress: 1 })}
          />
        </>
      )}
      {state.showSample && isEnabled("dragSample") && (
        <MovablePoint point={state.sample} color={cssVar("vector")} constrain={snapSample} onMove={(p) => update({ sample: p })} />
      )}
    </MafsFrame>
  );
}
