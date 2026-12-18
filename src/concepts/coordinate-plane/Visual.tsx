"use client";

import { Circle, Coordinates, Line, MovablePoint, Point, Polygon, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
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

export function Visual({ state, update, isEnabled }: ConceptViewProps<CoordState, CoordControl>) {
  const { p, q } = state;
  const [x, y] = p;
  const place = placeOf(p);
  const snap = (v: Vec) => snapPoint(v, state.fine);
  const m = midpoint(p, q);
  const mText = midpointText(p, q);
  const onTarget = state.showTarget && samePoint(p, state.target);

  return (
    <MafsFrame
      viewBox={{ x: [-VIEW, VIEW], y: [-VIEW, VIEW] }}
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

      {state.showTarget && (
        <>
          <Circle center={state.target} radius={0.35} color={cssVar("slope")} fillOpacity={0} strokeStyle="dashed" weight={2.5} />
          <Text x={state.target[0]} y={state.target[1]} attach="sw" attachDistance={18} color={cssVar("slope")} size={14} svgTextProps={{ pointerEvents: "none" }}>
            target
          </Text>
        </>
      )}

      {state.showReflections &&
        [
          { r: reflectX(p), attach: "e" as const },
          { r: reflectY(p), attach: "w" as const },
          { r: reflectO(p), attach: "s" as const },
        ].map(({ r, attach }, i) =>
          samePoint(r, p) ? null : (
            <g key={i}>
              <Line.Segment point1={p} point2={r} color={cssVar("slope")} style="dashed" weight={1.5} opacity={0.6} />
              <Point x={r[0]} y={r[1]} color={cssVar("slope")} />
              <Text x={r[0]} y={r[1]} attach={attach} attachDistance={14} color={cssVar("slope")} size={13} svgTextProps={{ pointerEvents: "none" }}>
                {addr(r)}
              </Text>
            </g>
          ),
        )}

      {state.showGuides && (
        <>
          {/* how far right, along the x-axis, then how far up */}
          {x !== 0 && <Line.Segment point1={[0, 0]} point2={[x, 0]} color={cssVar("input")} weight={4} />}
          {y !== 0 && <Line.Segment point1={[x, 0]} point2={p} color={cssVar("output")} weight={4} />}
          {x !== 0 && y !== 0 && <Line.Segment point1={[0, y]} point2={p} color={cssVar("output")} style="dashed" weight={1.5} opacity={0.7} />}
          {x !== 0 && (
            <Text x={x / 2} y={0} attach={y >= 0 ? "s" : "n"} attachDistance={22} color={cssVar("input")} size={14} svgTextProps={{ pointerEvents: "none" }}>
              {`x = ${n(x)}`}
            </Text>
          )}
          {y !== 0 && (
            <Text x={x} y={y / 2} attach={x >= 0 ? "e" : "w"} attachDistance={8} color={cssVar("output")} size={14} svgTextProps={{ pointerEvents: "none" }}>
              {`y = ${n(y)}`}
            </Text>
          )}
        </>
      )}

      {state.showQ && (
        <>
          {state.showMidpoint && <Line.Segment point1={p} point2={q} color={cssVar("curve")} weight={2} />}
          {!isEnabled("dragQ") && <Point x={q[0]} y={q[1]} color={cssVar("vector")} />}
          <Text x={q[0]} y={q[1]} attach={q[0] >= 0 ? "ne" : "nw"} attachDistance={16} color={cssVar("vector")} size={15} svgTextProps={{ pointerEvents: "none" }}>
            {`Q ${addr(q)}`}
          </Text>
        </>
      )}

      {state.showQ && state.showMidpoint && (
        <>
          <Point x={m[0]} y={m[1]} color={cssVar("area")} />
          <Text x={m[0]} y={m[1]} attach="se" attachDistance={14} color={cssVar("area")} size={15} svgTextProps={{ pointerEvents: "none" }}>
            {mText ? `M (${mText[0]}, ${mText[1]})` : "M"}
          </Text>
        </>
      )}

      {!isEnabled("dragP") && <Point x={x} y={y} color={cssVar("point")} />}
      <Text x={x} y={y} attach={`${y >= 0 ? "n" : "s"}${x >= 0 ? "e" : "w"}`} attachDistance={16} color={cssVar("point")} size={15} svgTextProps={{ pointerEvents: "none" }}>
        {`${onTarget ? "✓ " : ""}P ${addr(p)}`}
      </Text>

      {/* Draggable points come last, so nothing is drawn on top of them. */}
      {state.showQ && isEnabled("dragQ") && <MovablePoint point={q} color={cssVar("vector")} constrain={snap} onMove={(v) => update({ q: v })} />}
      {isEnabled("dragP") && <MovablePoint point={p} color={cssVar("point")} constrain={snap} onMove={(v) => update({ p: v })} />}
    </MafsFrame>
  );
}
