"use client";

import { Coordinates, Line, MovablePoint, Polygon, Vector } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, tipAttach, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { add, norm, scale } from "@/lib/math/linear2d";
import { cssVar } from "@/lib/palette";
import {
  EPS,
  ENTRY_LIMIT,
  IDENTITY,
  SAMPLE_LIMIT,
  col1,
  col2,
  sameMatrix,
  shownMatrix,
  snapValue,
  type MatrixControl,
  type MatrixState,
  type Vec,
} from "./math";

const K = Array.from({ length: 21 }, (_, i) => i - 10);

const VIEW: { x: [number, number]; y: [number, number] } = { x: [-5, 5], y: [-5, 5] };

export function Visual({ state, update, isEnabled }: ConceptViewProps<MatrixState, MatrixControl>) {
  const M = shownMatrix(state);
  const c1 = col1(M);
  const c2 = col2(M);
  const [x, y] = state.sample;
  const xc1 = scale(x, c1);
  const Av = add(xc1, scale(y, c2));
  const snapPoint = ([px, py]: Vec): Vec => [snapValue(px, state.snap, ENTRY_LIMIT), snapValue(py, state.snap, ENTRY_LIMIT)];
  const snapSample = ([px, py]: Vec): Vec => [snapValue(px, state.snap, SAMPLE_LIMIT), snapValue(py, state.snap, SAMPLE_LIMIT)];

  const O: Vec = [0, 0];
  const still = sameMatrix(M, IDENTITY);
  // Most important first: each label takes the free side nearest to the one it asks for.
  const tip = (at: Vec, text: string, color: PlaneLabel["color"]): PlaneLabel => ({ at, text, color, attach: tipAttach(at), gap: 11, size: 15 });
  const labels = [tip(c1, still ? "î" : "A·î", "basisI"), tip(c2, still ? "ĵ" : "A·ĵ", "basisJ")];
  const points = [c1, c2];
  const segments: [Vec, Vec][] = [[O, c1], [O, c2]];
  if (state.showSample) {
    points.push(state.sample, Av);
    segments.push([O, xc1], [xc1, Av], [O, Av], [O, state.sample]);
    const fixed = Math.abs(Av[0] - x) < EPS && Math.abs(Av[1] - y) < EPS;
    if (still) labels.push(tip(Av, "v", "vector"));
    else if (fixed) labels.push(tip(Av, "A·v = v", "vector"));
    else labels.push(tip(Av, "A·v", "vector"), { ...tip(state.sample, "v", "vector"), opacity: 0.75 });
  }

  return (
    <MafsFrame
      viewBox={VIEW}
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
      <PlaneLabels items={labels} view={VIEW} ticks={{ x: 1, y: 1 }} points={points} segments={segments} />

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
