"use client";

import { Coordinates, Line, MovablePoint, Point, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import { VIEW, snapPoint, twoPoints, type SlopeControl, type SlopeState, type Vec } from "./math";

const n = (x: number) => fmt(x).text;
const addr = ([x, y]: Vec) => `(${n(x)}, ${n(y)})`;
/** Axis numbers on every second line, so they stay readable on a phone. */
const evenLabels = (v: number) => (v % 2 === 0 ? (v < 0 ? `−${-v}` : String(v)) : "");

function Label({ at, text, color, attach, dist = 10 }: { at: Vec; text: string; color: PaletteName; attach: "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"; dist?: number }) {
  return (
    <Text x={at[0]} y={at[1]} attach={attach} attachDistance={dist} color={cssVar(color)} size={14} svgTextProps={{ pointerEvents: "none" }}>
      {text}
    </Text>
  );
}

/** The rise/run triangle from A, going right by run, then up by rise. */
function Triangle({ a, run, rise, runText, riseText, slopeText }: { a: Vec; run: number; rise: number; runText: string; riseText: string; slopeText: string | null }) {
  const corner: Vec = [a[0] + run, a[1]];
  const tip: Vec = [a[0] + run, a[1] + rise];
  return (
    <>
      {run !== 0 && <Line.Segment point1={a} point2={corner} color={cssVar("input")} weight={3.5} />}
      {rise !== 0 && <Line.Segment point1={corner} point2={tip} color={cssVar("output")} weight={3.5} />}
      {run !== 0 && <Label at={[a[0] + run / 2, a[1]]} text={runText} color="input" attach={rise >= 0 ? "s" : "n"} dist={rise >= 0 ? 18 : 10} />}
      {rise !== 0 && <Label at={[corner[0], a[1] + rise / 2]} text={riseText} color="output" attach={run >= 0 ? "e" : "w"} dist={8} />}
      {slopeText && (
        <Label at={[a[0] + run / 2, a[1] + rise / 2]} text={slopeText} color="slope" attach={rise * run >= 0 ? "nw" : "ne"} dist={14} />
      )}
    </>
  );
}

export function Visual({ state, update, isEnabled }: ConceptViewProps<SlopeState, SlopeControl>) {
  const snap = (v: Vec) => snapPoint(v, state.fine);
  const isMb = state.mode === "mb";
  const tp = twoPoints(state.p1, state.p2);
  const label = isMb
    ? `The line y = ${n(state.m)}x + ${n(state.b)}`
    : tp.kind === "same"
      ? "Two equal points P₁ and P₂: no line"
      : `The line through P₁ ${addr(state.p1)} and P₂ ${addr(state.p2)}`;

  return (
    <MafsFrame viewBox={VIEW} ratio={(VIEW.y[1] - VIEW.y[0]) / (VIEW.x[1] - VIEW.x[0])} maxHeight={560} preserveAspectRatio="contain" label={label} testId="slope-main">
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines: 1, labels: evenLabels }} yAxis={{ lines: 1, labels: evenLabels }} />

      {isMb ? (
        <>
          <Line.PointSlope point={[0, state.b]} slope={state.m} color={cssVar("curve")} weight={3} />
          {state.showTriangle && <Triangle a={[0, state.b]} run={1} rise={state.m} runText="run = 1" riseText={`rise = ${n(state.m)}`} slopeText={null} />}
          <Point x={0} y={state.b} color={cssVar("area")} />
          <Label at={[0, state.b]} text={`(0, b) = ${addr([0, state.b])}`} color="area" attach={state.m >= 0 ? "se" : "ne"} dist={14} />
        </>
      ) : (
        <>
          {tp.kind === "line" && <Line.ThroughPoints point1={state.p1} point2={state.p2} color={cssVar("curve")} weight={3} />}
          {tp.kind === "vertical" && (
            <>
              <Line.Segment point1={[tp.x, VIEW.y[0]]} point2={[tp.x, VIEW.y[1]]} color={cssVar("curve")} weight={3} />
              <Label at={[tp.x, VIEW.y[1] - 1]} text={`x = ${n(tp.x)}: slope undefined`} color="curve" attach={tp.x > 4 ? "w" : "e"} dist={8} />
            </>
          )}
          {state.showTriangle && tp.kind !== "same" && (
            <Triangle
              a={state.p1}
              run={tp.kind === "line" ? tp.run : 0}
              rise={tp.rise}
              runText={`run = ${n(tp.kind === "line" ? tp.run : 0)}`}
              riseText={`rise = ${n(tp.rise)}`}
              slopeText={tp.kind === "line" ? `m = ${tp.m.text}` : null}
            />
          )}
          {state.showEquation && tp.kind === "line" && (
            <>
              <Point x={0} y={tp.b.value} color={cssVar("area")} />
              <Label at={[0, tp.b.value]} text="(0, b)" color="area" attach={tp.m.value >= 0 ? "se" : "ne"} dist={12} />
            </>
          )}
          {tp.kind === "same" && <Label at={state.p1} text="P₁ = P₂: no line" color="point" attach="se" dist={16} />}
          {!isEnabled("dragP1") && <Point x={state.p1[0]} y={state.p1[1]} color={cssVar("point")} />}
          {!isEnabled("dragP2") && <Point x={state.p2[0]} y={state.p2[1]} color={cssVar("point")} />}
          {tp.kind !== "same" && <Label at={state.p2} text={`P₂ ${addr(state.p2)}`} color="point" attach={state.p2[0] >= state.p1[0] ? "ne" : "nw"} dist={14} />}
          <Label at={state.p1} text={`P₁ ${addr(state.p1)}`} color="point" attach={state.p2[0] >= state.p1[0] ? "nw" : "ne"} dist={14} />
          {isEnabled("dragP1") && <MovablePoint point={state.p1} color={cssVar("point")} constrain={snap} onMove={(v) => update({ p1: v })} />}
          {isEnabled("dragP2") && <MovablePoint point={state.p2} color={cssVar("point")} constrain={snap} onMove={(v) => update({ p2: v })} />}
        </>
      )}
    </MafsFrame>
  );
}
