"use client";

import { Coordinates, MovablePoint, Polygon, Polyline, Text, Vector } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { TransformedGrid } from "@/components/TransformedGrid";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { add } from "@/lib/math/linear2d";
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
        const [x, y] = centroid(p.points);
        return (
          <g key={p.id}>
            <Polygon points={p.points} color={cssVar(PIECE_COLOR[p.kind])} fillOpacity={0.25} weight={1.5} />
            <Text x={x} y={y} color={cssVar(PIECE_COLOR[p.kind])} size={13}>
              {fmt(p.area).text}
            </Text>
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

  return (
    <MafsFrame
      viewBox={{ x: [-5, 5], y: [-5, 5] }}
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
          {D !== 0 && (
            <Text x={centroid(shapeImage)[0]} y={centroid(shapeImage)[1]} color={cssVar("area")} size={14}>
              image
            </Text>
          )}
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
      <Text x={c1[0]} y={c1[1]} attach="se" attachDistance={14} color={cssVar("basisI")} size={15}>
        A·î
      </Text>
      <Text x={c2[0]} y={c2[1]} attach="nw" attachDistance={14} color={cssVar("basisJ")} size={15}>
        A·ĵ
      </Text>

      {isEnabled("dragBasis") && (
        <>
          <MovablePoint point={c1} color={cssVar("basisI")} constrain={snapPoint} onMove={([a, c]) => update({ a, c })} />
          <MovablePoint point={c2} color={cssVar("basisJ")} constrain={snapPoint} onMove={([b, d]) => update({ b, d })} />
        </>
      )}
    </MafsFrame>
  );
}
