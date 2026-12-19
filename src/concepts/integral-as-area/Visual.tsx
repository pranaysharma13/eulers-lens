"use client";

import { Coordinates, MovablePoint, Plot, Point, Polygon, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { SignedRegion } from "@/components/SignedRegion";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar } from "@/lib/palette";
import { fmt, rel } from "@/lib/format";
import { INT_FUNCTIONS, boxOf, dxOf, samplePoint, snapBound, type IntegralControl, type IntegralState } from "./math";

export function Visual({ state, update, isEnabled }: ConceptViewProps<IntegralState, IntegralControl>) {
  const spec = INT_FUNCTIONS[state.fn];
  const { f, viewBox } = spec;
  const { a, b, n, rule } = state;
  const dx = dxOf(a, b, n);
  const width = viewBox.x[1] - viewBox.x[0];
  const canDrag = isEnabled("bounds");
  const thin = n > 60;
  const box = state.showBox ? boxOf(state.fn, a, b) : null;

  return (
    <MafsFrame viewBox={viewBox} ratio={0.75} maxHeight={460} label={`Graph of f(x) = ${spec.label} with the area from a to b`} testId="integral-main">
      <Coordinates.Cartesian xAxis={{ lines: spec.xStep }} yAxis={{ lines: spec.yStep }} />
      {state.showExact && <SignedRegion f={f} a={a} b={b} viewWidth={width} />}
      {state.showRects &&
        Array.from({ length: n }, (_, i) => {
          const xl = a + i * dx;
          const xs = samplePoint(a, b, n, i, rule);
          const h = f(xs);
          return (
            <Polygon
              key={i}
              points={[
                [xl, 0],
                [xl + dx, 0],
                [xl + dx, h],
                [xl, h],
              ]}
              color={cssVar("output")}
              fillOpacity={0.16}
              weight={thin ? 0.75 : 1.5}
              strokeStyle={h < 0 ? "dashed" : "solid"}
            />
          );
        })}
      {state.showRects &&
        n <= 32 &&
        Array.from({ length: n }, (_, i) => {
          const xs = samplePoint(a, b, n, i, rule);
          return <Point key={`s${i}`} x={xs} y={f(xs)} color={cssVar("output")} svgCircleProps={{ r: 3.5 }} />;
        })}
      {box && (
        <>
          <Polygon
            points={[
              [a, box.y0],
              [b, box.y0],
              [b, box.y1],
              [a, box.y1],
            ]}
            color={cssVar("highlight")}
            fillOpacity={0}
            weight={2}
            strokeStyle="dashed"
          />
          <Text x={(a + b) / 2} y={box.y1} attach="n" attachDistance={8} size={14}>
            {`box area ${rel(box.area)} ${fmt(box.area).text}`}
          </Text>
        </>
      )}
      <Plot.OfX y={f} color={cssVar("curve")} weight={3} />
      {/* Bound labels sit a little inside the bottom edge (Mafs text attached at an edge gets clipped). */}
      <Text x={a} y={viewBox.y[0] + 0.06 * (viewBox.y[1] - viewBox.y[0])} color={cssVar("input")} size={15}>
        a
      </Text>
      <Text x={b} y={viewBox.y[0] + 0.06 * (viewBox.y[1] - viewBox.y[0])} color={cssVar("input")} size={15}>
        b
      </Text>
      {canDrag ? (
        <>
          <MovablePoint
            point={[a, 0]}
            color={cssVar("input")}
            constrain={([x]) => [snapBound(state.fn, x), 0]}
            onMove={([x]) => update({ a: snapBound(state.fn, x) })}
          />
          <MovablePoint
            point={[b, 0]}
            color={cssVar("input")}
            constrain={([x]) => [snapBound(state.fn, x), 0]}
            onMove={([x]) => update({ b: snapBound(state.fn, x) })}
          />
        </>
      ) : (
        <>
          <Point x={a} y={0} color={cssVar("input")} />
          <Point x={b} y={0} color={cssVar("input")} />
        </>
      )}
    </MafsFrame>
  );
}
