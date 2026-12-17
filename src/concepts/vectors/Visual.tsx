"use client";

import { Coordinates, Line, MovablePoint, Point, Polygon, Text, Vector, useTransformContext, vec } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { TransformedGrid } from "@/components/TransformedGrid";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { add, isParallel, norm, scale, sub } from "@/lib/math/linear2d";
import { cssVar, type PaletteName } from "@/lib/palette";
import { combo, snapVec, solve, type Vec, type VectorsControl, type VectorsState } from "./math";

/** Labels closer than this (in pixels) to a higher-priority label are hidden; readouts still give every value. */
const LABEL_MIN_PX = 14;

interface Label {
  at: Vec;
  text: string;
  color: PaletteName;
  attach: "ne" | "nw" | "se" | "sw" | "n" | "s" | "e" | "w";
}

/** Draws labels in priority order, skipping any that would sit on top of an earlier one. */
function Labels({ items }: { items: Label[] }) {
  const { viewTransform } = useTransformContext();
  const px = (p: Vec) => vec.transform(p, viewTransform);
  const shown: Label[] = [];
  for (const l of items) {
    if (shown.every((s) => norm(sub(px(s.at), px(l.at))) >= LABEL_MIN_PX || s.attach !== l.attach)) shown.push(l);
  }
  return (
    <>
      {shown.map((l) => (
        <Text
          key={l.text}
          x={l.at[0]}
          y={l.at[1]}
          attach={l.attach}
          attachDistance={20}
          color={cssVar(l.color)}
          size={15}
          svgTextProps={{ pointerEvents: "none" }}
        >
          {l.text}
        </Text>
      ))}
    </>
  );
}

export function Visual({ state, update, isEnabled }: ConceptViewProps<VectorsState, VectorsControl>) {
  const { u, v, c, target } = state;
  const showV = state.showSum || state.showCombo || state.showSpan;
  const cu = scale(c, u);
  const sum = add(u, v);
  const su = scale(state.s, u);
  const p = combo(state);
  const sol = solve(state);
  const snapP = (q: Vec) => snapVec(q, state.snap);

  const labels: Label[] = [
    { at: u, text: "u", color: "basisI", attach: "se" },
    ...(showV ? [{ at: v, text: "v", color: "basisJ", attach: "nw" } as Label] : []),
    ...(state.showSum ? [{ at: sum, text: "u + v", color: "vector", attach: "ne" } as Label] : []),
    ...(state.showCombo ? [{ at: target, text: "T", color: "point", attach: "sw" } as Label] : []),
    ...(state.showCombo ? [{ at: p, text: "s·u + t·v", color: "vector", attach: "ne" } as Label] : []),
    ...(state.showScaled && c !== 1 && c !== 0 ? [{ at: cu, text: "c·u", color: "basisI", attach: "nw" } as Label] : []),
    ...(state.showScaled && c === 0 ? [{ at: [0, 0] as Vec, text: "0·u = 0", color: "basisI", attach: "sw" } as Label] : []),
  ];

  return (
    <MafsFrame
      viewBox={{ x: [-5, 5], y: [-5, 5] }}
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
          {u[0] !== 0 && (
            // Mafs offsets "s" upward with a hanging baseline, so a distance of about 24 px puts the text clear above (or, with "n", below) the leg.
            <Text x={u[0] / 2} y={0} attach={u[1] >= 0 ? "s" : "n"} attachDistance={24} color={cssVar("basisI")} size={14}>
              {`x = ${fmt(u[0]).text}`}
            </Text>
          )}
          {u[1] !== 0 && (
            <Text x={u[0]} y={u[1] / 2} attach={u[0] >= 0 ? "e" : "w"} attachDistance={8} color={cssVar("basisI")} size={14}>
              {`y = ${fmt(u[1]).text}`}
            </Text>
          )}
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

      {state.showScaled && c !== 0 && <Vector tip={cu} color={cssVar("basisI")} weight={7} opacity={0.4} />}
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

      <Labels items={labels} />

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
