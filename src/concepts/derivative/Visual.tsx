"use client";

import { Coordinates, Line, MovablePoint, Plot, Point, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar } from "@/lib/palette";
import { FUNCTIONS, snapA, type DerivControl, type DerivState } from "./math";

export function Visual({ state, update, isEnabled }: ConceptViewProps<DerivState, DerivControl>) {
  const spec = FUNCTIONS[state.fn];
  const { f, df } = spec;
  const { a, h } = state;
  const P: [number, number] = [a, f(a)];
  const Q: [number, number] = [a + h, f(a + h)];
  const corner: [number, number] = [a + h, f(a)];
  const showQ = state.showSecant || state.showTriangle;
  const dy = Q[1] - P[1];
  const canDrag = isEnabled("point");
  // When Q is very close to P the text labels would pile up; the readouts still show every value.
  const roomForLabels = Math.abs(h) >= 0.15;
  const mSec = dy / h;
  // In a narrow triangle "Δx = h" and "secant" would cover each other, so the first is short and on the outside, and the
  // second moves along the line, past Q.
  const narrow = Math.abs(h) < 0.14 * (spec.viewBox.x[1] - spec.viewBox.x[0]);
  const past = a + h + Math.sign(h) * 0.12 * (spec.viewBox.x[1] - spec.viewBox.x[0]);
  const secantAt: [number, number] = narrow ? [past, P[1] + mSec * (past - a)] : [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];

  return (
    <div className="flex flex-col gap-3">
      <MafsFrame
        viewBox={spec.viewBox}
        ratio={0.75}
        maxHeight={460}
        stageShare={state.showTrace ? 0.64 : 1}
        label={`Graph of f(x) = ${spec.label} with point P at x = a`}
        testId="deriv-main"
      >
        <Coordinates.Cartesian xAxis={{ lines: 1 }} yAxis={{ lines: spec.yStep }} />
        <Plot.OfX y={f} color={cssVar("curve")} weight={3} />
        {state.showTriangle && (
          <>
            <Line.Segment point1={P} point2={corner} color={cssVar("input")} weight={3} />
            <Line.Segment point1={corner} point2={Q} color={cssVar("output")} weight={3} />
            {roomForLabels && (
              <>
                <Text x={(P[0] + corner[0]) / 2} y={P[1]} attach={dy >= 0 === narrow ? "n" : "s"} attachDistance={narrow ? 11 : 16} color={cssVar("input")} size={15}>
                  {narrow ? "h" : "Δx = h"}
                </Text>
                <Text x={corner[0]} y={(corner[1] + Q[1]) / 2} attach={h >= 0 ? "e" : "w"} attachDistance={8} color={cssVar("output")} size={15}>
                  Δy
                </Text>
              </>
            )}
          </>
        )}
        {state.showSecant && (
          <>
            <Line.ThroughPoints point1={P} point2={Q} color={cssVar("secant")} weight={2.5} />
            {roomForLabels && (
              <Text x={secantAt[0]} y={secantAt[1]} attach={narrow ? (mSec >= 0 ? "ne" : "nw") : mSec >= 0 ? "nw" : "ne"} attachDistance={12} color={cssVar("secant")} size={14}>
                secant
              </Text>
            )}
          </>
        )}
        {state.showTangent && (
          <>
            <Line.PointSlope point={P} slope={df(a)} color={cssVar("slope")} weight={2.5} style="dashed" />
            <Text x={a} y={f(a)} attach="ne" attachDistance={20} color={cssVar("slope")} size={14}>
              tangent
            </Text>
          </>
        )}
        {showQ && (
          <>
            <Point x={Q[0]} y={Q[1]} color={cssVar("point")} />
            {roomForLabels && (
              <Text x={Q[0]} y={Q[1]} attach={h >= 0 ? "se" : "sw"} attachDistance={10} color={cssVar("point")} size={15}>
                Q
              </Text>
            )}
          </>
        )}
        {canDrag ? (
          <MovablePoint
            point={P}
            color={cssVar("point")}
            constrain={([x]) => {
              const s = snapA(state.fn, x);
              return [s, f(s)];
            }}
            onMove={([x]) => update({ a: snapA(state.fn, x) })}
          />
        ) : (
          <Point x={P[0]} y={P[1]} color={cssVar("point")} />
        )}
        <Text x={P[0]} y={P[1]} attach={h >= 0 ? "nw" : "ne"} attachDistance={18} color={cssVar("point")} size={15}>
          P
        </Text>
      </MafsFrame>

      {state.showTrace && (
        <MafsFrame
          viewBox={{ x: spec.viewBox.x, y: spec.traceY }}
          ratio={0.35}
          minHeight={150}
          maxHeight={220}
          stageShare={0.36}
          label={`Trace of the derivative f′(x) = ${spec.dtex.replace(/\\/g, "")}`}
          testId="deriv-trace"
        >
          <Coordinates.Cartesian xAxis={{ lines: 1 }} yAxis={{ lines: spec.traceYStep }} />
          <Line.Segment point1={[a, spec.traceY[0]]} point2={[a, spec.traceY[1]]} color={cssVar("curve")} opacity={0.4} style="dashed" weight={1.5} />
          {state.traceHi > state.traceLo && (
            <Plot.OfX y={df} domain={[state.traceLo, state.traceHi]} color={cssVar("slope")} weight={3} />
          )}
          <Point x={a} y={df(a)} color={cssVar("slope")} />
          <Text
            x={spec.viewBox.x[0] + 0.04 * (spec.viewBox.x[1] - spec.viewBox.x[0])}
            y={spec.traceY[1] - 0.14 * (spec.traceY[1] - spec.traceY[0])}
            attach="e"
            color={cssVar("slope")}
            size={14}
          >
            f′(x)
          </Text>
        </MafsFrame>
      )}
    </div>
  );
}
