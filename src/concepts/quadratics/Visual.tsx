"use client";

import { Coordinates, Line, MovablePoint, Plot, Point, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import { D_RANGE, HK_RANGE, HK_STEP, VIEW, clamp, f, roots, roundTo, vertexForm, type QuadControl, type QuadState } from "./math";

type Vec = [number, number];
const n = (x: number) => fmt(x).text;
const evenLabels = (v: number) => (v % 2 === 0 ? (v < 0 ? `−${-v}` : String(v)) : "");

type Attach = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/**
 * Mafs's Text puts an "n" label below the point and an "s" label above it (y grows downward in SVG),
 * and both need about 16 px to clear the point. Labels here use compass directions as you would read
 * them ("n" = above), so they are flipped and given room.
 */
function mafsAttach(attach: Attach | undefined, dist: number): { attach: Attach | undefined; dist: number } {
  if (!attach) return { attach, dist };
  const flipped = attach.replace("n", "S").replace("s", "n").replace("S", "s") as Attach;
  return { attach: flipped, dist: /[ns]/.test(attach) ? Math.max(dist, 16) : dist };
}

function Label({ at, text, color, attach, dist = 10 }: { at: Vec; text: string; color: PaletteName; attach: Attach; dist?: number }) {
  return (
    <Text x={at[0]} y={at[1]} attach={mafsAttach(attach, dist).attach} attachDistance={mafsAttach(attach, dist).dist} color={cssVar(color)} size={14} svgTextProps={{ pointerEvents: "none" }}>
      {text}
    </Text>
  );
}

const inView = ([x, y]: Vec) => x >= VIEW.x[0] && x <= VIEW.x[1] && y >= VIEW.y[0] && y <= VIEW.y[1];

export function Visual({ state, update, isEnabled }: ConceptViewProps<QuadState, QuadControl>) {
  const { a, h, k } = state;
  const r = roots(state);
  const vertex: Vec = [h, k];
  const snapHK = ([x, y]: Vec): Vec => [roundTo(clamp(x, HK_RANGE[0], HK_RANGE[1]), HK_STEP), roundTo(clamp(y, HK_RANGE[0], HK_RANGE[1]), HK_STEP)];
  const pairX = h + state.d;
  const pairY = f(state, pairX);
  const opens = a > 0 ? "opens up" : "opens down";
  const label = `The parabola ${vertexForm(state).text}, vertex (${n(h)}, ${n(k)}), ${opens}, ${
    r.count === 2 ? `two real roots ${r.each.map((e) => e.text).join(" and ")}` : r.count === 1 ? `one real root at x = ${r.pmText}` : "no real roots"
  }`;
  // Below the vertex when the parabola opens up (outside the U), above it when it opens down.
  const vertexLabelAttach = a > 0 ? "s" : "n";

  return (
    <MafsFrame viewBox={VIEW} ratio={(VIEW.y[1] - VIEW.y[0]) / (VIEW.x[1] - VIEW.x[0])} maxHeight={560} preserveAspectRatio="contain" label={label} testId="quad-main">
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines: 1, labels: evenLabels }} yAxis={{ lines: 1, labels: evenLabels }} />

      {state.showAxis && (
        <>
          <Line.Segment point1={[h, VIEW.y[0]]} point2={[h, VIEW.y[1]]} color={cssVar("input")} style="dashed" weight={2} opacity={0.8} />
          <Label at={[h, a > 0 ? 5 : -5]} text={`x = ${n(h)}`} color="input" attach={h > 3 ? "w" : "e"} dist={6} />
        </>
      )}

      <Plot.OfX y={(x) => f(state, x)} color={cssVar("curve")} weight={3} />

      {state.showPair && (
        <>
          <Line.Segment point1={[h - state.d, pairY]} point2={[pairX, pairY]} color={cssVar("output")} style="dashed" weight={2} />
          <Point x={h - state.d} y={pairY} color={cssVar("output")} />
          <Label at={[h - state.d, pairY]} text={`(${n(h - state.d)}, ${n(pairY)})`} color="output" attach="w" dist={12} />
          {!isEnabled("dragPair") && <Point x={pairX} y={pairY} color={cssVar("output")} />}
          <Label at={[pairX, pairY]} text={`(${n(pairX)}, ${n(pairY)})`} color="output" attach="e" dist={12} />
        </>
      )}

      {state.showRoots &&
        r.count === 2 &&
        r.values.map((x, i) =>
          inView([x, 0]) ? (
            <g key={i}>
              <Point x={x} y={0} color={cssVar("limit")} />
              <Label at={[x, 0]} text={`x${i === 0 ? "₁" : "₂"}`} color="limit" attach={a > 0 ? (i === 0 ? "sw" : "se") : i === 0 ? "nw" : "ne"} dist={8} />
            </g>
          ) : null,
        )}

      {!isEnabled("vertex") && <Point x={h} y={k} color={cssVar("point")} />}
      <Label at={vertex} text={`vertex (${n(h)}, ${n(k)})${state.showRoots && r.count === 1 ? ": the one root" : ""}`} color="point" attach={vertexLabelAttach} dist={18} />
      {isEnabled("vertex") && <MovablePoint point={vertex} color={cssVar("point")} constrain={snapHK} onMove={([x, y]) => update({ h: x, k: y })} />}
      {state.showPair && isEnabled("dragPair") && (
        <MovablePoint
          point={[pairX, pairY]}
          color={cssVar("output")}
          constrain={([x]) => {
            const d = roundTo(clamp(Math.abs(x - h), D_RANGE[0], D_RANGE[1]), HK_STEP);
            return [h + d, f(state, h + d)];
          }}
          onMove={([x]) => update({ d: x - h })}
        />
      )}
    </MafsFrame>
  );
}
