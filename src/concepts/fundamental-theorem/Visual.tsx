"use client";

import { Coordinates, Line, MovablePoint, Plot, Point, Polygon, Text, useTransformContext, vec } from "mafs";
import { useMemo } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { SignedRegion } from "@/components/SignedRegion";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import { FTC_FUNCTIONS, MARK, STACK, accum, accumViewY, snapIn, stackViewY, type FtcControl, type FtcState } from "./math";

type Pt = [number, number];

function sliver(f: (x: number) => number, lo: number, hi: number): Pt[] {
  const pts: Pt[] = [[lo, 0]];
  for (let i = 0; i <= 24; i++) {
    const x = lo + ((hi - lo) * i) / 24;
    pts.push([x, f(x)]);
  }
  pts.push([hi, 0]);
  return pts;
}

/** Room (in pixels) the "(x, f(x))" label needs to the left of its point, tick labels included. */
const LABEL_ROOM_PX = 100;

/**
 * The "(x, f(x))" label, up and to the left of the point by default. When that would put it on the
 * y-axis and its tick labels (the point is just right of the axis), it moves below and to the right.
 */
function PointLabel({ x, fx }: { x: number; fx: number }) {
  const { viewTransform } = useTransformContext();
  const [px] = vec.transform([x, fx], viewTransform);
  const [axisPx] = vec.transform([0, fx], viewTransform);
  const gap = px - axisPx;
  const onAxis = gap >= 0 && gap < LABEL_ROOM_PX;
  const attach = onAxis ? (fx >= 0 ? "se" : "ne") : fx >= 0 ? "nw" : "sw";
  return (
    <Text x={x} y={fx} attach={attach} attachDistance={14} color={cssVar("output")} size={14}>
      (x, f(x))
    </Text>
  );
}

export function Visual({ state, update, isEnabled }: ConceptViewProps<FtcState, FtcControl>) {
  const spec = FTC_FUNCTIONS[state.fn];
  const { f } = spec;
  const { a, x, dx } = state;
  const fx = f(x);
  const A = accum(state.fn, a, x);
  const A2 = accum(state.fn, a, x + dx);
  const { showStack, C } = state;
  const [vy0, vy1] = useMemo(() => (showStack ? stackViewY(state.fn, a) : accumViewY(state.fn, a)), [state.fn, a, showStack]);
  const family = (c: number) => (t: number) => spec.F(t) + c;
  const width = spec.viewX[1] - spec.viewX[0];
  const roomForLabels = dx >= 0.06 * width;
  // Edge labels sit a little inside the frame (Mafs text attached at an edge gets clipped).
  const topSpan = spec.viewY[1] - spec.viewY[0];
  const bottomSpan = vy1 - vy0;

  return (
    <div className="flex flex-col gap-3">
      <MafsFrame
        viewBox={{ x: spec.viewX, y: spec.viewY }}
        ratio={0.55}
        minHeight={220}
        maxHeight={340}
        label={`Graph of f(x) = ${spec.label} with the area from a to x shaded`}
        testId="ftc-top"
      >
        <Coordinates.Cartesian xAxis={{ lines: spec.xStep }} yAxis={{ lines: spec.yStep }} />
        <SignedRegion f={f} a={a} b={x} viewWidth={width} />
        {state.showStrip && (
          <>
            {/* exact strip ΔA under the curve, and the rectangle f(x)·Δx that approximates it */}
            <Polygon points={sliver(f, x, x + dx)} color={cssVar("area")} fillOpacity={0.6} weight={1} />
            <Polygon
              points={[
                [x, 0],
                [x + dx, 0],
                [x + dx, fx],
                [x, fx],
              ]}
              color={cssVar("output")}
              fillOpacity={0}
              weight={2}
              strokeStyle="dashed"
            />
            {roomForLabels && (
              <Text x={x + dx} y={fx} attach={fx >= 0 ? "ne" : "se"} attachDistance={8} color={cssVar("output")} size={14}>
                f(x)·Δx
              </Text>
            )}
          </>
        )}
        <Plot.OfX y={f} color={cssVar("curve")} weight={3} />
        <Text x={spec.viewX[0] + 0.02 * width} y={spec.viewY[1] - 0.08 * topSpan} attach="e" color={cssVar("curve")} size={15}>
          f
        </Text>
        <Text x={a} y={spec.viewY[0] + 0.07 * topSpan} color={cssVar("input")} size={15}>
          a
        </Text>
        {isEnabled("a") ? (
          <MovablePoint
            point={[a, 0]}
            color={cssVar("input")}
            constrain={([v]) => [snapIn(state.fn, v), 0]}
            onMove={([v]) => update({ a: snapIn(state.fn, v) })}
          />
        ) : (
          <Point x={a} y={0} color={cssVar("input")} />
        )}
        {isEnabled("x") ? (
          <MovablePoint
            point={[x, fx]}
            color={cssVar("output")}
            constrain={([v]) => {
              const s = snapIn(state.fn, v, a);
              return [s, f(s)];
            }}
            onMove={([v]) => update({ x: snapIn(state.fn, v, a) })}
          />
        ) : (
          <Point x={x} y={fx} color={cssVar("output")} />
        )}
        <PointLabel x={x} fx={fx} />
      </MafsFrame>

      <MafsFrame
        viewBox={{ x: spec.viewX, y: [vy0, vy1] }}
        ratio={0.45}
        minHeight={180}
        maxHeight={280}
        label={showStack ? `The curves F(x) + C, all with the same slope at each x. One is picked out, with C = ${fmt(C).text}. The area function A(x) is the one that is 0 at a` : "Graph of the accumulation function A(x), the area from a to x"}
        testId="ftc-bottom"
      >
        <Coordinates.Cartesian xAxis={{ lines: spec.xStep }} yAxis={false} />
        <Line.Segment point1={[x, vy0]} point2={[x, vy1]} color={cssVar("curve")} opacity={0.35} style="dashed" weight={1.5} />
        {showStack && (
          <>
            {STACK.map((c) => (
              <Plot.OfX key={c} y={family(c)} color={cssVar("curve")} weight={1.25} opacity={0.35} />
            ))}
            <Plot.OfX y={family(C)} color={cssVar("secant")} weight={3} />
            {state.showTangent && <Line.PointSlope point={[x, spec.F(x) + C]} slope={fx} color={cssVar("slope")} weight={1.5} style="dashed" />}
            <Point x={x} y={spec.F(x) + C} color={cssVar("secant")} />
            {state.fn === "square" && (
              <>
                <Point x={MARK[0]} y={MARK[1]} color={cssVar("highlight")} svgCircleProps={{ r: 7, stroke: "var(--el-fg)", strokeWidth: 1.5 }} />
                <Text x={MARK[0]} y={MARK[1]} attach="nw" attachDistance={12} size={14}>
                  (−1, 2/3)
                </Text>
              </>
            )}
          </>
        )}
        {/* Without the trace, A from a up to x is drawn faintly so the point has context. */}
        {!state.showTrace && x > a && (
          <Plot.OfX y={(t) => accum(state.fn, a, t)} domain={[a, x]} color={cssVar("area")} weight={2} opacity={0.35} />
        )}
        {state.showTrace && state.traceHi > state.traceLo && (
          <Plot.OfX y={(t) => accum(state.fn, a, t)} domain={[state.traceLo, state.traceHi]} color={cssVar("area")} weight={3} />
        )}
        {state.showTangent && <Line.PointSlope point={[x, A]} slope={fx} color={cssVar("slope")} weight={2.5} style="dashed" />}
        {state.showStrip && (
          <>
            <Line.Segment point1={[x, A]} point2={[x + dx, A]} color={cssVar("input")} weight={2.5} />
            <Line.Segment point1={[x + dx, A]} point2={[x + dx, A2]} color={cssVar("area")} weight={2.5} />
            {roomForLabels && (
              <Text x={x + dx} y={(A + A2) / 2} attach="e" attachDistance={6} color={cssVar("area")} size={14}>
                ΔA
              </Text>
            )}
          </>
        )}
        <Point x={x} y={A} color={cssVar("area")} />
        <Text x={spec.viewX[0] + 0.02 * width} y={vy1 - 0.1 * bottomSpan} attach="e" color={cssVar("area")} size={15}>
          A(x)
        </Text>
        {showStack && (
          <Text x={spec.viewX[0] + 0.02 * width + 0.13 * width} y={vy1 - 0.1 * bottomSpan} attach="e" color={cssVar("secant")} size={15}>
            F(x) + C
          </Text>
        )}
      </MafsFrame>
    </div>
  );
}
