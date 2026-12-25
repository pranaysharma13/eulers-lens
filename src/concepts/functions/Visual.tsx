"use client";

import { Circle, Coordinates, Line, MovablePoint, Plot, Point } from "mafs";
import { Formula } from "@/components/Formula";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt, texNum } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import { CHOICES, R, dotXs, outputOf, outputsOf, snapX, type FnControl, type FnState } from "./math";

/** The function machine in one row: input x → rule → output. On phones it drops the captions and repeats, so the graph keeps its room. */
function Machine({ state }: { state: FnState }) {
  const c = CHOICES[state.fn];
  const out = outputOf(state.fn, state.x);
  const isCircle = state.fn === "circle";
  const box = "flex flex-col justify-center rounded-md border-2 px-2 py-1 text-center sm:px-3 sm:py-2";
  const caption = "text-xs text-muted max-sm:sr-only";
  const arrow = (
    <span aria-hidden="true" className="self-center text-muted">
      →
    </span>
  );
  return (
    <div className="flex items-stretch gap-1.5 whitespace-nowrap text-xs sm:gap-2 sm:text-sm" role="group" data-testid="machine" aria-label="Function machine">
      <div className={box} style={{ borderColor: cssVar("input") }}>
        <span className={caption}>input</span>
        <Formula tex={(k) => `${k("input", "x")} = ${k("input", texNum(state.x))}`} />
      </div>
      {arrow}
      <div className={`${box} border-border bg-bg`}>
        <span className={caption}>{isCircle ? "relation" : "rule"}</span>
        <Formula tex={c.ruleTex} />
      </div>
      {arrow}
      <div className={`${box} min-w-0 flex-1`} style={{ borderColor: cssVar("output") }} data-testid="machine-out">
        <span className={caption}>{isCircle ? "outputs y" : "output"}</span>
        {out.kind === "none" ? (
          <span className="font-medium">
            <span className="sm:hidden">not defined</span>
            <span className="max-sm:hidden">not defined for this input</span>
          </span>
        ) : (
          <>
            <Formula className="sm:hidden" tex={(k) => k("output", out.result)} />
            <Formula className="max-sm:hidden" tex={(k) => `${k("output", isCircle ? "y" : `f(${texNum(state.x)})`)} = ${k("output", out.result)}`} />
          </>
        )}
        {out.kind === "two" && <span className={caption}>two outputs for one input</span>}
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
  // The twin input −x of x², with the same output (drawn at the same height).
  const twin = state.showTwin && state.fn === "square" && x !== 0 ? { x: -x, y: ys[0] } : null;
  const outText = outputOf(state.fn, x);
  const canDrag = isEnabled("x");
  const labels: PlaneLabel[] = [
    ...(state.showVLine ? [{ at: [x, yHi - 0.06 * (yHi - yLo)], text: `vertical line x = ${fmt(x).text}`, color: "secant", attach: x > 1 ? "w" : "e", size: 13 } as PlaneLabel] : []),
    ...(twin && outText.kind !== "none"
      ? [x, twin.x].map((px): PlaneLabel => ({ at: [px, twin.y], text: `(${fmt(px).text}, ${outText.text})`, color: "output", attach: px > 0 ? "e" : "w", size: 13 }))
      : []),
    ...(ys.length === 0 ? [{ at: [x, 0], text: "no output", color: "output", attach: x > 2 || x < 0 ? "nw" : "ne", size: 13, gap: 14 } as PlaneLabel] : []),
  ];

  return (
    <div className="flex flex-col gap-2 sm:gap-3">
      <Machine state={state} />
      <MafsFrame
        viewBox={c.viewBox}
        ratio={0.75}
        maxHeight={460}
        stageShare={0.88}
        preserveAspectRatio={state.fn === "circle" ? "contain" : false}
        label={`Graph of ${c.label} with the input x = ${fmt(x).text} marked on the x-axis`}
        testId="fn-main"
      >
        <Coordinates.Cartesian xAxis={{ lines: 1 }} yAxis={{ lines: c.yStep }} />

        {state.showGraph &&
          c.fn &&
          c.pieces.map(([lo, hi], i) => <Plot.OfX key={i} y={c.fn!.f} domain={[lo, hi]} color={cssVar("curve")} weight={3} />)}
        {state.showGraph && state.fn === "circle" && <Circle center={[0, 0]} radius={R} color={cssVar("curve")} fillOpacity={0} weight={3} />}

        {state.showVLine && <Line.Segment point1={[x, yLo]} point2={[x, yHi]} color={cssVar("secant")} weight={2} style="dashed" />}

        {dots.map(([dx, dy]) => (
          <Point key={`${dx},${dy}`} x={dx} y={dy} color={cssVar("point")} opacity={0.75} svgCircleProps={{ r: 4 }} />
        ))}

        {twin && (
          <>
            <Line.Segment point1={[x, twin.y]} point2={[twin.x, twin.y]} color={cssVar("output")} weight={1.5} style="dashed" />
            <Line.Segment point1={[twin.x, 0]} point2={[twin.x, twin.y]} color={cssVar("output")} weight={3} />
            <Point x={twin.x} y={twin.y} color={cssVar("output")} />
            <Point x={twin.x} y={0} color={cssVar("input")} />
          </>
        )}

        {ys.filter(inView).map((y, i) => (
          <g key={i}>
            {y !== 0 && <Line.Segment point1={[x, 0]} point2={[x, y]} color={cssVar("output")} weight={3} />}
            <Point x={x} y={y} color={cssVar("output")} />
          </g>
        ))}

        <PlaneLabels items={labels} view={c.viewBox} ticks={{ x: 1, y: c.yStep }} points={twin ? [[x, 0], [x, twin.y], [twin.x, 0], [twin.x, twin.y]] : [[x, 0]]} segments={state.showVLine ? [[[x, yLo], [x, yHi]]] : []} />

        {canDrag ? (
          <MovablePoint point={[x, 0]} color={cssVar("input")} constrain={([px]) => [snapX(px), 0]} onMove={([px]) => update({ x: snapX(px) })} />
        ) : (
          <Point x={x} y={0} color={cssVar("input")} />
        )}
      </MafsFrame>
    </div>
  );
}
