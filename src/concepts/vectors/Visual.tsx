"use client";

import { Coordinates, Line, MovablePoint, Point, Polygon, Vector } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, tipAttach, type PlaneLabel } from "@/components/PlaneLabels";
import { TransformedGrid } from "@/components/TransformedGrid";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { add, isParallel, scale } from "@/lib/math/linear2d";
import { cssVar } from "@/lib/palette";
import { combo, reaches, snapVec, solve, vShown, type Vec, type VectorsControl, type VectorsState } from "./math";

const VIEW: { x: [number, number]; y: [number, number] } = { x: [-5, 5], y: [-5, 5] };

export function Visual({ state, update, isEnabled }: ConceptViewProps<VectorsState, VectorsControl>) {
  const { u, v, c, target } = state;
  const showV = vShown(state);
  const cu = scale(c, u);
  const sum = add(u, v);
  const su = scale(state.s, u);
  const p = combo(state);
  const sol = solve(state);
  const snapP = (q: Vec) => snapVec(q, state.snap);

  const O: Vec = [0, 0];
  const corner: Vec = [u[0], 0];
  // Most important first: each label takes the free side nearest to the one it asks for.
  const labels: PlaneLabel[] = [];
  const points: Vec[] = [u];
  const segments: [Vec, Vec][] = [[O, u]];
  const tip = (at: Vec, text: string, color: PlaneLabel["color"], optional = false, attach = tipAttach(at)) => labels.push({ at, text, color, attach, gap: 11, size: 15, optional });
  if (state.showCombo) points.push(target);
  if (showV) {
    points.push(v);
    segments.push([O, v]);
  }
  if (state.showSum) {
    points.push(sum);
    segments.push([O, sum], [u, sum], [v, sum]);
  }
  if (state.showCombo) {
    points.push(p);
    segments.push([O, su], [su, p], [O, p]);
  }
  tip(u, "u", "basisI");
  // On the y-axis near the top edge there is no room above the tip, so the label goes beside it.
  if (showV) tip(v, "v", "basisJ", false, v[1] >= 4 && Math.abs(v[0]) <= 0.3 ? "w" : undefined);
  if (state.showSum) tip(sum, "u + v", "vector");
  if (state.showCombo) {
    const hit = reaches(state);
    if (hit) tip(target, "T = s·u + t·v", "vector");
    else {
      tip(target, "T", "point");
      tip(p, "s·u + t·v", "vector");
    }
  }
  if (state.showScaled) {
    if (c === 0) labels.push({ at: O, text: "0·u = 0", color: "basisI", attach: "sw", size: 15 });
    else if (c !== 1) {
      points.push(cu);
      segments.push([O, cu]);
      tip(cu, "c·u", "basisI");
    }
  }
  if (state.showComponents) {
    segments.push([O, corner], [corner, u]);
    if (u[0] !== 0) labels.push({ at: [u[0] / 2, 0], text: `x = ${fmt(u[0]).text}`, color: "basisI", attach: u[1] >= 0 ? "s" : "n" });
    if (u[1] !== 0) labels.push({ at: [u[0], u[1] / 2], text: `y = ${fmt(u[1]).text}`, color: "basisI", attach: u[0] >= 0 ? "e" : "w" });
  }

  return (
    <MafsFrame
      viewBox={VIEW}
      ratio={1}
      maxHeight={560}
      preserveAspectRatio="contain"
      label="The plane with the vectors u and v drawn as arrows from the origin"
      testId="vectors-main"
    >
      <Coordinates.Cartesian subdivisions={false} />

      {/* Span: every combination s·u + t·v. Not parallel: a skewed grid (whole s, t) that covers the plane. */}
      {state.showSpan && !isParallel(u, v) && <TransformedGrid c1={u} c2={v} opacity={0.45} />}
      {state.showSpan && (sol.kind === "line-on" || sol.kind === "line-off") && (
        <Line.ThroughPoints point1={[0, 0]} point2={sol.dir} color={cssVar("grid")} weight={3} opacity={0.8} />
      )}

      {state.showComponents && (
        <>
          <Line.Segment point1={[0, 0]} point2={[u[0], 0]} color={cssVar("basisI")} style="dashed" weight={2} />
          <Line.Segment point1={[u[0], 0]} point2={u} color={cssVar("basisI")} style="dashed" weight={2} />
        </>
      )}

      {state.showSum && (
        <>
          <Polygon points={[[0, 0], u, sum, v]} color={cssVar("vector")} fillOpacity={0.1} weight={0} />
          {/* tip to tail, both orders */}
          <Vector tail={u} tip={sum} color={cssVar("basisJ")} weight={2} style="dashed" />
          <Vector tail={v} tip={sum} color={cssVar("basisI")} weight={2} style="dashed" />
          <Vector tip={sum} color={cssVar("vector")} weight={3.5} />
        </>
      )}

      {state.showScaled && c !== 0 && <Vector tip={cu} color={cssVar("basisI")} weight={5} opacity={0.4} />}
      {state.showScaled && c === 0 && <Point x={0} y={0} color={cssVar("basisI")} />}

      {state.showCombo && (
        <>
          <Vector tip={su} color={cssVar("basisI")} weight={2.5} style="dashed" />
          <Vector tail={su} tip={p} color={cssVar("basisJ")} weight={2.5} style="dashed" />
          <Vector tip={p} color={cssVar("vector")} weight={3.5} />
        </>
      )}

      <Vector tip={u} color={cssVar("basisI")} weight={3.5} />
      {showV && <Vector tip={v} color={cssVar("basisJ")} weight={3.5} />}

      {state.showCombo && !isEnabled("dragTarget") && <Point x={target[0]} y={target[1]} color={cssVar("point")} />}

      <PlaneLabels items={labels} view={VIEW} ticks={{ x: 1, y: 1 }} points={points} segments={segments} />

      {/* Draggable points come last, so no arrow or label sits on top of them. */}
      {state.showCombo && isEnabled("dragTarget") && (
        <MovablePoint point={target} color={cssVar("point")} constrain={snapP} onMove={(q) => update({ target: q })} />
      )}

      {isEnabled("dragU") && <MovablePoint point={u} color={cssVar("basisI")} constrain={snapP} onMove={(q) => update({ u: q })} />}
      {showV && isEnabled("dragV") && (
        <MovablePoint point={v} color={cssVar("basisJ")} constrain={snapP} onMove={(q) => update({ v: q })} />
      )}
    </MafsFrame>
  );
}
