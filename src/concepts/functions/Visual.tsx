"use client";

import { Circle, Coordinates, Line, MovablePoint, Plot, Point, Text } from "mafs";
import { Formula } from "@/components/Formula";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt, texNum } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import { CHOICES, R, dotXs, outputOf, outputsOf, snapX, type FnControl, type FnState } from "./math";

/** The function machine: input x → rule → output. */
function Machine({ state }: { state: FnState }) {
  const c = CHOICES[state.fn];
  const out = outputOf(state.fn, state.x);
  const isCircle = state.fn === "circle";
  return (
    <div className="flex flex-col items-stretch gap-2 text-sm sm:flex-row sm:items-center" data-testid="machine" aria-label="Function machine">
      <div className="rounded-md border-2 px-3 py-2 text-center" style={{ borderColor: cssVar("input") }}>
        <span className="block text-xs text-muted">input</span>
        <Formula tex={(k) => `${k("input", "x")} = ${k("input", texNum(state.x))}`} />
      </div>
      <span aria-hidden="true" className="text-center text-muted">
        <span className="sm:hidden">↓</span>
        <span className="hidden sm:inline">→</span>
      </span>
      <div className="rounded-md border-2 border-border bg-bg px-3 py-2 text-center">
        <span className="block text-xs text-muted">{isCircle ? "relation" : "rule"}</span>
        <Formula tex={c.ruleTex} />
      </div>
      <span aria-hidden="true" className="text-center text-muted">
        <span className="sm:hidden">↓</span>
        <span className="hidden sm:inline">→</span>
      </span>
      <div className="min-w-0 flex-1 rounded-md border-2 px-3 py-2 text-center" style={{ borderColor: cssVar("output") }} data-testid="machine-out">
        <span className="block text-xs text-muted">{isCircle ? "outputs y" : "output"}</span>
        {out.kind === "none" ? (
          <span className="font-medium">not defined for this input</span>
        ) : (
          <Formula tex={(k) => `${k("output", isCircle ? "y" : `f(${texNum(state.x)})`)} = ${k("output", out.result)}`} />
        )}
        {out.kind === "two" && <span className="block text-xs text-muted">two outputs for one input</span>}
      </div>
    </div>
  );
}

export function Visual({ state, update, isEnabled }: ConceptViewProps<FnState, FnControl>) {
  const c = CHOICES[state.fn];
  const { x } = state;
  const ys = outputsOf(state.fn, x);
  const yLo = c.viewBox.y[0];
  const yHi = c.viewBox.y[1];
  const inView = (y: number) => y >= yLo && y <= yHi;
  const dots = state.showTrace
    ? dotXs(state.traceLo, state.traceHi).flatMap((dx) => outputsOf(state.fn, dx).filter(inView).map((dy) => [dx, dy] as [number, number]))
    : [];
  const canDrag = isEnabled("x");

  return (
    <div className="flex flex-col gap-3">
      <Machine state={state} />
      <MafsFrame
        viewBox={c.viewBox}
        ratio={0.75}
        maxHeight={460}
        preserveAspectRatio={state.fn === "circle" ? "contain" : false}
        label={`Graph of ${c.label} with the input x = ${fmt(x).text} marked on the x-axis`}
        testId="fn-main"
      >
        <Coordinates.Cartesian xAxis={{ lines: 1 }} yAxis={{ lines: c.yStep }} />

        {state.showGraph &&
          c.fn &&
          c.pieces.map(([lo, hi], i) => <Plot.OfX key={i} y={c.fn!.f} domain={[lo, hi]} color={cssVar("curve")} weight={3} />)}
        {state.showGraph && state.fn === "circle" && <Circle center={[0, 0]} radius={R} color={cssVar("curve")} fillOpacity={0} weight={3} />}

        {state.showVLine && (
          <>
            <Line.Segment point1={[x, yLo]} point2={[x, yHi]} color={cssVar("secant")} weight={2} style="dashed" />
            <Text x={x} y={yHi - 0.06 * (yHi - yLo)} attach={x > 2 ? "w" : "e"} attachDistance={8} color={cssVar("secant")} size={13} svgTextProps={{ pointerEvents: "none" }}>
              {`vertical line x = ${fmt(x).text}`}
            </Text>
          </>
        )}

        {dots.map(([dx, dy]) => (
          <Point key={`${dx},${dy}`} x={dx} y={dy} color={cssVar("point")} opacity={0.75} svgCircleProps={{ r: 4 }} />
        ))}

        {ys.filter(inView).map((y, i) => (
          <g key={i}>
            {y !== 0 && <Line.Segment point1={[x, 0]} point2={[x, y]} color={cssVar("output")} weight={3} />}
            <Point x={x} y={y} color={cssVar("output")} />
          </g>
        ))}
        {ys.length === 0 && (
          <Text x={x} y={0} attach={x > 2 ? "nw" : "ne"} attachDistance={16} color={cssVar("output")} size={13} svgTextProps={{ pointerEvents: "none" }}>
            no output
          </Text>
        )}

        {canDrag ? (
          <MovablePoint point={[x, 0]} color={cssVar("input")} constrain={([px]) => [snapX(px), 0]} onMove={([px]) => update({ x: snapX(px) })} />
        ) : (
          <Point x={x} y={0} color={cssVar("input")} />
        )}
      </MafsFrame>
    </div>
  );
}
