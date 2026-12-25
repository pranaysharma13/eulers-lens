"use client";

import { Coordinates, Line, MovablePoint, Point, Polygon, Polyline, Text, Vector } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, tipAttach, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { norm } from "@/lib/math/linear2d";
import { cssVar } from "@/lib/palette";
import { angleBetween, dotText, shadowOf, snapVec, sqN, verdict, type DotControl, type DotState, type Vec } from "./math";

const VIEW = { x: [-5, 5] as [number, number], y: [-5, 5] as [number, number] };

/** Points on the short arc (≤ 180°) of radius r from the direction of u to the direction of v. */
function arcPoints(u: Vec, v: Vec, r: number): Vec[] {
  const a = Math.atan2(u[1], u[0]);
  let d = Math.atan2(v[1], v[0]) - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const n = Math.max(2, Math.ceil(Math.abs(d) / 0.05));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = a + (d * i) / n;
    return [r * Math.cos(t), r * Math.sin(t)] as Vec;
  });
}

export function Visual({ state, update, isEnabled }: ConceptViewProps<DotState, DotControl>) {
  const { u, v, same } = state;
  const snapP = (q: Vec) => snapVec(q, state.snap);
  const ang = angleBetween(u, v);
  const sh = shadowOf(u, v);
  const vd = verdict(u, v);
  const zeroV = sqN(v) === 0;

  const labels: PlaneLabel[] = [
    { at: u, text: same ? "u = v" : "u", color: "basisI", attach: tipAttach(u) },
    ...(!same ? [{ at: v, text: "v", color: "basisJ", attach: tipAttach(v) } as PlaneLabel] : []),
  ];

  const arc = state.showAngle && ang.kind === "angle" && !same && ang.deg > 0.5 && ang.deg < 179.5 ? arcPoints(u, v, 0.8) : null;
  if (arc && ang.kind === "angle") {
    labels.push({ at: arc[Math.floor(arc.length / 2)], text: `θ ${ang.exact ? "= " : ""}${ang.text}`, color: "input", attach: tipAttach(arc[Math.floor(arc.length / 2)]) });
  }
  if (state.showProjection && sh.kind === "shadow" && !same && norm(sh.vector) > 0.05) {
    labels.push({ at: [sh.vector[0] / 2, sh.vector[1] / 2], text: "shadow", color: "vector", attach: tipAttach([-sh.vector[1], sh.vector[0]]), optional: true });
  }

  // A right angle: a small square at the origin between the two arrows (only when u·v = 0 exactly).
  const square = state.showAngle && vd === "perpendicular" && !same
    ? (() => {
        const s = 0.45;
        const a: Vec = [(u[0] / norm(u)) * s, (u[1] / norm(u)) * s];
        const b: Vec = [(v[0] / norm(v)) * s, (v[1] / norm(v)) * s];
        return [[0, 0], a, [a[0] + b[0], a[1] + b[1]], b] as Vec[];
      })()
    : null;

  return (
    <MafsFrame
      viewBox={VIEW}
      ratio={1}
      maxHeight={560}
      preserveAspectRatio="contain"
      label="The plane with two arrows u and v from the origin, the angle between them and the shadow of u on the line of v"
      testId="dot-main"
    >
      <Coordinates.Cartesian subdivisions={false} />

      {/* The line of v, and the shadow of u on it */}
      {state.showProjection && !zeroV && !same && (
        <Line.ThroughPoints point1={[0, 0]} point2={v} color={cssVar("basisJ")} weight={1.5} opacity={0.45} style="dashed" />
      )}
      {state.showProjection && sh.kind === "shadow" && !same && (
        <>
          <Line.Segment point1={u} point2={sh.vector} color={cssVar("vector")} weight={2} style="dashed" opacity={0.9} />
          {norm(sh.vector) > 1e-9 ? (
            <Vector tip={sh.vector} color={cssVar("vector")} weight={8} opacity={0.55} />
          ) : (
            <Point x={0} y={0} color={cssVar("vector")} />
          )}
        </>
      )}

      {arc && <Polyline points={arc} color={cssVar("input")} weight={2.5} />}
      {square && <Polygon points={square} color={cssVar("input")} fillOpacity={0.12} weight={2} />}

      {!same && <Vector tip={v} color={cssVar("basisJ")} weight={3.5} />}
      <Vector tip={u} color={cssVar("basisI")} weight={3.5} />

      <PlaneLabels
        items={labels.map((l) => ({ ...l, size: 15, gap: 10 }))}
        view={VIEW}
        ticks={{ x: 1, y: 1 }}
        points={same ? [u] : [u, v]}
        segments={[[[0, 0], u], ...(same ? [] : [[[0, 0], v] as [Vec, Vec]]), ...(state.showProjection && sh.kind === "shadow" && !same ? [[u, sh.vector] as [Vec, Vec]] : [])]}
      />

      {/* The live dot product, top left */}
      <Text x={-4.75} y={4.45} attach="e" attachDistance={0} color={cssVar("point")} size={16} svgTextProps={{ pointerEvents: "none", fontWeight: 600 }}>
        {`${same ? "u·u" : "u·v"} = ${dotText(u, v)}`}
      </Text>

      {/* Draggable tips come last, so no arrow or label covers them. */}
      {!same && isEnabled("dragV") && <MovablePoint point={v} color={cssVar("basisJ")} constrain={snapP} onMove={(q) => update({ v: q })} />}
      {isEnabled("dragU") && <MovablePoint point={u} color={cssVar("basisI")} constrain={snapP} onMove={(q) => update({ u: q })} />}
    </MafsFrame>
  );
}
