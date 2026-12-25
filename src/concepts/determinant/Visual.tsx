"use client";

import { Coordinates, MovablePoint, Polygon, Polyline, Vector } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { Label, PlaneLabels, tipAttach, type PlaneLabel } from "@/components/PlaneLabels";
import { TransformedGrid } from "@/components/TransformedGrid";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { IDENTITY, add } from "@/lib/math/linear2d";
import { cssVar, type PaletteName } from "@/lib/palette";
import {
  BOX_MATRIX,
  SHAPES,
  boxPieces,
  col1,
  col2,
  det,
  imageOf,
  orientationArc,
  sameMatrix,
  snapValue,
  type DetControl,
  type DetState,
  type Vec,
} from "./math";

const PIECE_COLOR: Record<"colI" | "colJ" | "mixed", PaletteName> = { colI: "basisI", colJ: "basisJ", mixed: "curve" };

const centroid = (pts: Vec[]): Vec => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

/** Where a piece shows its area: its centroid, or for the thin left triangle a spot between the y-axis numbers 1 and 2. */
const pieceLabelAt = (q: { id: string; points: Vec[] }): Vec => (q.id === "bd-left" ? [0.28, 1.5] : centroid(q.points));

const VIEW: { x: [number, number]; y: [number, number] } = { x: [-5, 5], y: [-5, 5] };

function BoxPicture() {
  const { a, b, c, d } = BOX_MATRIX;
  const { pieces } = boxPieces(BOX_MATRIX);
  return (
    <>
      <Polygon
        points={[
          [0, 0],
          [a + b, 0],
          [a + b, c + d],
          [0, c + d],
        ]}
        color={cssVar("point")}
        fillOpacity={0}
        weight={2}
        strokeStyle="dashed"
      />
      {pieces.map((p) => {
        return (
          <g key={p.id}>
            <Polygon points={p.points} color={cssVar(PIECE_COLOR[p.kind])} fillOpacity={0.25} weight={1.5} />
            <Label at={pieceLabelAt(p)} text={fmt(p.area).text} color={PIECE_COLOR[p.kind]} size={13} />
          </g>
        );
      })}
    </>
  );
}

export function Visual({ state, update, isEnabled }: ConceptViewProps<DetState, DetControl>) {
  const c1 = col1(state);
  const c2 = col2(state);
  const D = det(state);
  const showBox = state.showBox && sameMatrix(state, BOX_MATRIX);
  const shape = state.shape === "none" ? null : SHAPES[state.shape].points;
  const shapeImage = shape ? imageOf(state, shape) : null;
  const arc = state.showOrientation && D !== 0 ? orientationArc(state) : null;
  const snapPoint = ([x, y]: Vec): Vec => [snapValue(x, state.snap), snapValue(y, state.snap)];

  const still = sameMatrix(state, IDENTITY);
  const labels: PlaneLabel[] = [
    { at: c1, text: still ? "î" : "A·î", color: "basisI", attach: tipAttach(c1), gap: 11, size: 15 },
    { at: c2, text: still ? "ĵ" : "A·ĵ", color: "basisJ", attach: tipAttach(c2), gap: 11, size: 15 },
  ];
  // The image's name hangs below its lowest corner, clear of the arrows.
  if (shapeImage && D !== 0 && !still) {
    const low = shapeImage.reduce((m, q) => (q[1] < m[1] ? q : m));
    labels.push({ at: low, text: "image", color: "area", attach: "s", gap: 4, optional: true });
  }
  const points: Vec[] = [c1, c2, ...(showBox ? boxPieces(BOX_MATRIX).pieces.map(pieceLabelAt) : [])];

  return (
    <MafsFrame
      viewBox={VIEW}
      ratio={1}
      maxHeight={560}
      preserveAspectRatio="contain"
      label="The plane after applying the matrix A, with the unit square and a shape mapped to their images"
      testId="det-main"
    >
      <Coordinates.Cartesian subdivisions={false} />
      {state.showGrid && <TransformedGrid c1={c1} c2={c2} />}

      {showBox && <BoxPicture />}

      {shape && shapeImage && (
        <>
          {/* the original shape, outline only */}
          <Polygon points={shape} color={cssVar("area")} fillOpacity={0} weight={1.5} strokeStyle="dashed" />
          <Polygon points={shapeImage} color={cssVar("area")} fillOpacity={0.35} weight={2} />
        </>
      )}

      {state.showUnitSquare && <Polygon points={[[0, 0], c1, add(c1, c2), c2]} color={cssVar("area")} fillOpacity={0.18} weight={2} />}

      {arc && (
        <>
          <Polyline points={arc.slice(0, -1)} color={cssVar("point")} weight={2} />
          <Vector tail={arc[arc.length - 2]} tip={arc[arc.length - 1]} color={cssVar("point")} weight={2} />
        </>
      )}

      {/* Original basis, faint */}
      <Vector tip={[1, 0]} color={cssVar("basisI")} opacity={0.35} weight={2} />
      <Vector tip={[0, 1]} color={cssVar("basisJ")} opacity={0.35} weight={2} />

      <Vector tip={c1} color={cssVar("basisI")} weight={3.5} />
      <Vector tip={c2} color={cssVar("basisJ")} weight={3.5} />
      <PlaneLabels items={labels} view={VIEW} ticks={{ x: 1, y: 1 }} points={points} segments={[[[0, 0], c1], [[0, 0], c2]]} />

      {isEnabled("dragBasis") && (
        <>
          <MovablePoint point={c1} color={cssVar("basisI")} constrain={snapPoint} onMove={([a, c]) => update({ a, c })} />
          <MovablePoint point={c2} color={cssVar("basisJ")} constrain={snapPoint} onMove={([b, d]) => update({ b, d })} />
        </>
      )}
    </MafsFrame>
  );
}
