"use client";

import { Coordinates, MovablePoint, Plot, Point, Polygon, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { SignedRegion } from "@/components/SignedRegion";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar } from "@/lib/palette";
import { fmt, rel } from "@/lib/format";
import { INT_FUNCTIONS, averageOf, boxOf, dxOf, samplePoint, snapBound, type IntegralControl, type IntegralState } from "./math";

export function Visual({ state, update, isEnabled }: ConceptViewProps<IntegralState, IntegralControl>) {
  const spec = INT_FUNCTIONS[state.fn];
  const { f, viewBox } = spec;
  const { a, b, n, rule } = state;
  const dx = dxOf(a, b, n);
  const width = viewBox.x[1] - viewBox.x[0];
  const outward = (a <= b ? 0.035 : -0.035) * width;
  const nameY = 0.065 * (viewBox.y[1] - viewBox.y[0]);
  const canDrag = isEnabled("bounds");
  const thin = n > 60;
  const level = state.showLevel ? averageOf(state.fn, a, b) : null;
  const box = state.showBox ? boxOf(state.fn, a, b) : null;

  return (
    <MafsFrame viewBox={viewBox} ratio={0.75} maxHeight={460} label={`Graph of f(x) = ${spec.label} with the area from a to b`} testId="integral-main">
      <Coordinates.Cartesian xAxis={{ lines: spec.xStep }} yAxis={{ lines: spec.yStep }} />
      {state.showExact && <SignedRegion f={f} a={a} b={b} viewWidth={width} />}
      {state.showRects &&
        Array.from({ length: n }, (_, i) => {
          const xl = a + i * dx;
          const [hl, hr] = rule === "trap" ? [f(xl), f(a + ((i + 1) * (b - a)) / n)] : Array<number>(2).fill(f(samplePoint(a, b, n, i, rule)));
          return (
            <Polygon
              key={i}
              points={[
                [xl, 0],
                [xl + dx, 0],
                [xl + dx, hr],
                [xl, hl],
              ]}
              color={cssVar("output")}
              fillOpacity={0.16}
              weight={thin ? 0.75 : 1.5}
              strokeStyle={hl + hr < 0 ? "dashed" : "solid"}
            />
          );
        })}
      {state.showRects &&
        n <= 32 &&
        Array.from({ length: rule === "trap" ? n + 1 : n }, (_, i) => {
          const xs = rule === "trap" ? a + (i * (b - a)) / n : samplePoint(a, b, n, i, rule);
          return <Point key={`s${i}`} x={xs} y={f(xs)} color={cssVar("output")} svgCircleProps={{ r: 3.5 }} />;
        })}
      {state.showGap &&
        Array.from({ length: n }, (_, i) => {
          const from = a + i * dx;
          const x = from + state.slide * (b - dx - from);
          return (
            <Polygon
              key={`g${i}`}
              points={[
                [x, f(from)],
                [x + dx, f(from)],
                [x + dx, f(from + dx)],
                [x, f(from + dx)],
              ]}
              color={cssVar("slope")}
              fillOpacity={0.4}
              weight={thin ? 0.75 : 1.5}
            />
          );
        })}
      {level !== null && (
        <>
          <Polygon
            points={[
              [a, 0],
              [b, 0],
              [b, level],
              [a, level],
            ]}
            color={cssVar("slope")}
            fillOpacity={0.14}
            weight={2.5}
          />
          {/* Beside the y-axis at the top, where no graph, mark or axis number gets in its way. */}
          <Text x={-0.02 * width} y={viewBox.y[1] - 0.08 * (viewBox.y[1] - viewBox.y[0])} attach="w" attachDistance={4} color={cssVar("slope")} size={14}>
            {`average ${rel(level)} ${fmt(level).text}`}
          </Text>
        </>
      )}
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
      {/* The names of the two ends stand above the axis and outside the interval, so they never touch the axis numbers below it. */}
      <Text x={a - outward} y={nameY} color={cssVar("input")} size={15} svgTextProps={{ className: "mafs-shadow" }}>
        a
      </Text>
      <Text x={b + outward} y={nameY} color={cssVar("input")} size={15} svgTextProps={{ className: "mafs-shadow" }}>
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
