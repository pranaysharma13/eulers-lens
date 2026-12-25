"use client";

import { Circle, Coordinates, Line, MovablePoint, Point, Polygon, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type Attach, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import {
  VIEW,
  midpoint,
  midpointText,
  placeOf,
  reflectO,
  reflectX,
  reflectY,
  samePoint,
  snapPoint,
  type CoordControl,
  type CoordState,
  type Vec,
} from "./math";

const n = (x: number) => fmt(x).text;
const addr = ([x, y]: Vec) => `(${n(x)}, ${n(y)})`;

const QUADRANTS: readonly { name: string; signs: string; at: Vec; region: Vec[] }[] = [
  { name: "I", signs: "(+, +)", at: [3.5, 5.4], region: [[0, 0], [VIEW, 0], [VIEW, VIEW], [0, VIEW]] },
  { name: "II", signs: "(−, +)", at: [-3.5, 5.4], region: [[0, 0], [-VIEW, 0], [-VIEW, VIEW], [0, VIEW]] },
  { name: "III", signs: "(−, −)", at: [-3.5, -5.4], region: [[0, 0], [-VIEW, 0], [-VIEW, -VIEW], [0, -VIEW]] },
  { name: "IV", signs: "(+, −)", at: [3.5, -5.4], region: [[0, 0], [VIEW, 0], [VIEW, -VIEW], [0, -VIEW]] },
];

const PLANE = { x: [-VIEW, VIEW] as [number, number], y: [-VIEW, VIEW] as [number, number] };

/** The side of a point that faces away from both axes. */
const outward = ([x, y]: Vec): Attach => `${y >= 0 ? "n" : "s"}${x >= 0 ? "e" : "w"}`;

export function Visual({ state, update, isEnabled }: ConceptViewProps<CoordState, CoordControl>) {
  const { p, q } = state;
  const [x, y] = p;
  const place = placeOf(p);
  const snap = (v: Vec) => snapPoint(v, state.fine);
  const m = midpoint(p, q);
  const mText = midpointText(p, q);
  const onTarget = state.showTarget && samePoint(p, state.target);

  // The mirror images, leaving out any that land on P or on each other (P on an axis).
  const mirrors = (state.showReflections ? [reflectX(p), reflectY(p), reflectO(p)] : []).filter(
    (r, i, all) => !samePoint(r, p) && all.findIndex((o) => samePoint(o, r)) === i,
  );

  // Most important first: each label takes the free side nearest to the one it asks for.
  const labels: PlaneLabel[] = [
    { at: p, text: `${onTarget ? "✓ " : ""}P ${addr(p)}`, color: "point", attach: outward(p), size: 15, gap: 12 },
    ...(state.showQ ? [{ at: q, text: `Q ${addr(q)}`, color: "vector", attach: outward(q), size: 15, gap: 12 } as PlaneLabel] : []),
    ...(state.showQ && state.showMidpoint ? [{ at: m, text: mText ? `M (${mText[0]}, ${mText[1]})` : "M", color: "area", attach: "s", size: 15, gap: 10 } as PlaneLabel] : []),
    ...mirrors.map((r): PlaneLabel => ({ at: r, text: addr(r), color: "slope", attach: outward(r), size: 13 })),
    ...(state.showTarget && !onTarget ? [{ at: state.target, text: "target", color: "slope", attach: "s", gap: 16 } as PlaneLabel] : []),
    ...(state.showGuides && x !== 0 ? [{ at: [x / 2, 0], text: `x = ${n(x)}`, color: "input", attach: y >= 0 ? "s" : "n", gap: y >= 0 ? 20 : 8 } as PlaneLabel] : []),
    ...(state.showGuides && y !== 0 ? [{ at: [x, y / 2], text: `y = ${n(y)}`, color: "output", attach: x >= 0 ? "e" : "w" } as PlaneLabel] : []),
  ];
  const points: Vec[] = [p, ...mirrors, ...(state.showQ ? [q] : []), ...(state.showQ && state.showMidpoint ? [m] : [])];
  const segments: [Vec, Vec][] = [
    ...(state.showGuides ? [[[x, 0], p] as [Vec, Vec], [[0, y], p] as [Vec, Vec]] : []),
    ...(state.showQ && state.showMidpoint ? [[p, q] as [Vec, Vec]] : []),
    ...mirrors.map((r): [Vec, Vec] => [p, r]),
  ];

  return (
    <MafsFrame
      viewBox={PLANE}
      ratio={1}
      maxHeight={560}
      preserveAspectRatio="contain"
      label={`The coordinate plane with point P at ${addr(p)}`}
      testId="coord-main"
    >
      <Coordinates.Cartesian subdivisions={false} />

      {state.showQuadrants && (
        <>
          {QUADRANTS.map((qd) =>
            place.kind === "quadrant" && place.name === qd.name ? (
              <Polygon key={qd.name} points={qd.region} color={cssVar("grid")} fillOpacity={0.08} weight={0} />
            ) : null,
          )}
          {QUADRANTS.map((qd) => (
            <Text key={qd.name} x={qd.at[0]} y={qd.at[1]} color={cssVar("curve")} size={14} svgTextProps={{ pointerEvents: "none" }}>
              {`${qd.name} ${qd.signs}`}
            </Text>
          ))}
        </>
      )}

      {state.showTarget && <Circle center={state.target} radius={0.35} color={cssVar("slope")} fillOpacity={0} strokeStyle="dashed" weight={2.5} />}

      {mirrors.map((r) => (
        <g key={addr(r)}>
          <Line.Segment point1={p} point2={r} color={cssVar("slope")} style="dashed" weight={1.5} opacity={0.6} />
          <Point x={r[0]} y={r[1]} color={cssVar("slope")} />
        </g>
      ))}

      {state.showGuides && (
        <>
          {/* how far right, along the x-axis, then how far up */}
          {x !== 0 && <Line.Segment point1={[0, 0]} point2={[x, 0]} color={cssVar("input")} weight={4} />}
          {y !== 0 && <Line.Segment point1={[x, 0]} point2={p} color={cssVar("output")} weight={4} />}
          {x !== 0 && y !== 0 && <Line.Segment point1={[0, y]} point2={p} color={cssVar("output")} style="dashed" weight={1.5} opacity={0.7} />}
        </>
      )}

      {state.showQ && (
        <>
          {state.showMidpoint && <Line.Segment point1={p} point2={q} color={cssVar("curve")} weight={2} />}
          {!isEnabled("dragQ") && <Point x={q[0]} y={q[1]} color={cssVar("vector")} />}
        </>
      )}

      {state.showQ && state.showMidpoint && <Point x={m[0]} y={m[1]} color={cssVar("area")} />}

      {!isEnabled("dragP") && <Point x={x} y={y} color={cssVar("point")} />}

      <PlaneLabels items={labels} view={PLANE} ticks={{ x: 1, y: 1 }} points={points} segments={segments} />

      {/* Draggable points come last, so nothing is drawn on top of them. */}
      {state.showQ && isEnabled("dragQ") && <MovablePoint point={q} color={cssVar("vector")} constrain={snap} onMove={(v) => update({ q: v })} />}
      {isEnabled("dragP") && <MovablePoint point={p} color={cssVar("point")} constrain={snap} onMove={(v) => update({ p: v })} />}
    </MafsFrame>
  );
}
