"use client";

import { Coordinates, Line, MovablePoint, Plot, Point, Polygon, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import { LIM_FUNCTIONS, bandCenter, clamp, exactDelta, snapX, tableRows, type LimFnId, type LimitControl, type LimitState } from "./math";

/** An open circle: a value the graph approaches but never takes. */
const open = (color: PaletteName) => ({ r: 5.5, style: { fill: "var(--el-surface)", stroke: cssVar(color), strokeWidth: 2.5 } });

function Curve({ fn }: { fn: LimFnId }) {
  const s = LIM_FUNCTIONS[fn];
  const [x0, x1] = s.viewBox.x;
  const color = cssVar("curve");
  if (fn === "sign") {
    return (
      <>
        <Line.Segment point1={[x0, -1]} point2={[s.c, -1]} color={color} weight={3} />
        <Line.Segment point1={[s.c, 1]} point2={[x1, 1]} color={color} weight={3} />
        <Point x={s.c} y={-1} color={color} svgCircleProps={open("curve")} />
        <Point x={s.c} y={1} color={color} svgCircleProps={open("curve")} />
        {/* sgn(0) = 0 is defined: a closed dot */}
        <Point x={s.c} y={0} color={color} />
      </>
    );
  }
  if (s.kind === "far") return <Plot.OfX y={s.f} domain={[x0, x1]} color={color} weight={3} />;
  // Never sample x = c. For 1/x², stop where the curve leaves the view (clipped plot).
  const gap = fn === "blowup" ? 1 / Math.sqrt(s.viewBox.y[1] + 1) : 1e-9;
  return (
    <>
      <Plot.OfX y={s.f} domain={[x0, s.c - gap]} color={color} weight={3} />
      <Plot.OfX y={s.f} domain={[s.c + gap, x1]} color={color} weight={3} />
      {s.kind === "limit" && s.L !== null && <Point x={s.c} y={s.L} color={color} svgCircleProps={open("curve")} />}
    </>
  );
}

function LimitTable({ fn }: { fn: LimFnId }) {
  const { left, right } = tableRows(fn);
  const cell = (v: number) => {
    const f = fmt(v);
    return f.approx ? `≈ ${f.text}` : f.text;
  };
  const side = (title: string, rows: [number, number][], id: string) => (
    <table className="w-full text-sm tabular-nums" data-testid={`table-${id}`}>
      <caption className="pb-1 text-left text-xs font-medium text-muted">{title}</caption>
      <thead>
        <tr>
          <th scope="col" className="text-left font-medium" style={{ color: cssVar("input") }}>
            x
          </th>
          <th scope="col" className="text-right font-medium" style={{ color: cssVar("output") }}>
            f(x)
          </th>
        </tr>
      </thead>
      <tbody className="font-mono">
        {rows.map(([x, y]) => (
          <tr key={x} className="border-t border-border">
            <td className="py-0.5">{cell(x)}</td>
            <td className="py-0.5 text-right">{cell(y)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
  const { c, kind } = LIM_FUNCTIONS[fn];
  const far = kind === "far";
  return (
    // On phones the story stage is pinned at about 40% of the screen, so the table is hidden there (the beats
    // give the same numbers in "What to notice"). It always shows on laptops and in Explore.
    <div className="rounded-lg border border-border bg-surface p-3 max-lg:[.el-story-stage_&]:hidden" data-testid="limit-table">
      <div className={far ? undefined : "grid grid-cols-2 gap-4"}>
        {side(far ? "Farther and farther out" : `From the left (x < ${c})`, left, "left")}
        {!far && side(`From the right (x > ${c})`, right, "right")}
      </div>
      <p className="mt-2 text-xs text-muted">f is evaluated with its own formula. ≈ marks a rounded value.</p>
    </div>
  );
}

export function Visual({ state, update, isEnabled }: ConceptViewProps<LimitState, LimitControl>) {
  const spec = LIM_FUNCTIONS[state.fn];
  const { c, f, viewBox } = spec;
  const [x0, x1] = viewBox.x;
  const [y0, y1] = viewBox.y;
  const { x, eps } = state;
  const fx = f(x);
  const offTop = fx > y1;
  const yShown = clamp(fx, y0, y1);
  const center = bandCenter(state.fn);
  const far = spec.kind === "far";
  const showBand = state.showEpsDelta && center !== null;
  const delta = exactDelta(state.fn, eps);
  // For the jump, the window uses δ = |x − c|: drag x toward c to shrink it.
  const windowDelta = state.fn === "sign" ? Math.abs(x - c) : delta;
  const showWindow = showBand && windowDelta !== null;
  const roomForLabel = Math.abs(x - c) >= 0.08 * (x1 - x0);
  const canDrag = isEnabled("point");
  // Edge labels sit a little inside the frame (Mafs text attached at an edge gets clipped).
  const ySpan = y1 - y0;
  const xSpan = x1 - x0;
  // On the far-out graph the band is thin and the graph hugs it, so (x, f(x)) goes under the graph (and off the band's lower
  // edge), and the L label goes to the left end, away from the edge of the window.
  const farLabelY = (() => {
    const y = fx - 0.09 * ySpan;
    if (!showBand || center === null) return y;
    const edge = center - eps;
    return Math.abs(y - edge) < 0.045 * ySpan ? edge - 0.045 * ySpan : y;
  })();
  const levelLabel = far ? ({ x: 0.015 * xSpan, attach: "e" } as const) : ({ x: x1 - 0.01 * xSpan, attach: "w" } as const);

  return (
    <div className="flex flex-col gap-3">
      <MafsFrame viewBox={viewBox} ratio={0.75} maxHeight={460} label={far ? `Graph of f(x) = ${spec.label} from x = 0 to x = 20` : `Graph of f(x) = ${spec.label} near x = ${c}`} testId="limit-main">
        <Coordinates.Cartesian xAxis={{ lines: spec.xStep }} yAxis={{ lines: spec.yStep }} />
        {showBand && center !== null && (
          <>
            <Polygon
              points={[
                [x0, center - eps],
                [x1, center - eps],
                [x1, center + eps],
                [x0, center + eps],
              ]}
              color={cssVar("limit")}
              fillOpacity={0.14}
              weight={1.5}
              strokeStyle="dashed"
            />
            <Text x={levelLabel.x} y={center + eps + 0.06 * ySpan} attach={levelLabel.attach} color={cssVar("limit")} size={14}>
              {spec.kind === "jump" ? "0 ± ε" : "L ± ε"}
            </Text>
          </>
        )}
        {showWindow && windowDelta !== null && (
          <>
            <Polygon
              points={[
                [c - windowDelta, y0],
                [c + windowDelta, y0],
                [c + windowDelta, y1],
                [c - windowDelta, y1],
              ]}
              color={cssVar("input")}
              fillOpacity={0.1}
              weight={1.5}
              strokeStyle="dashed"
            />
            <Text x={c + windowDelta} y={y1 - 0.06 * ySpan} attach="e" attachDistance={6} color={cssVar("input")} size={14}>
              c ± δ
            </Text>
          </>
        )}
        {showBand && far && (
          <>
            {/* The window for x → ∞: everything beyond x. */}
            <Polygon
              points={[
                [x, y0],
                [x1, y0],
                [x1, y1],
                [x, y1],
              ]}
              color={cssVar("input")}
              fillOpacity={0.1}
              weight={0}
            />
            <Line.Segment point1={[x, y0]} point2={[x, y1]} color={cssVar("input")} style="dashed" weight={1.5} />
          </>
        )}
        {!showBand && (spec.kind === "limit" || far) && spec.L !== null && (
          <>
            <Line.Segment point1={[x0, spec.L]} point2={[x1, spec.L]} color={cssVar("limit")} opacity={0.6} style="dashed" weight={1.5} />
            <Text x={levelLabel.x} y={spec.L + 0.06 * ySpan} attach={levelLabel.attach} color={cssVar("limit")} size={14}>
              L = {spec.L}
            </Text>
          </>
        )}
        {!far && (
          <>
            <Line.Segment point1={[c, y0]} point2={[c, y1]} color={cssVar("input")} opacity={0.45} style="dashed" weight={1.5} />
            <Text x={c} y={y0 + 0.06 * ySpan} attach="e" attachDistance={6} color={cssVar("input")} size={14}>
              c = {c}
            </Text>
          </>
        )}

        <Curve fn={state.fn} />

        {/* Guide lines from the x-axis up to (x, f(x)) and across to the y-axis */}
        <Line.Segment point1={[x, 0]} point2={[x, yShown]} color={cssVar("input")} style="dashed" weight={2} />
        {!offTop && <Line.Segment point1={[0, fx]} point2={[x, fx]} color={cssVar("output")} style="dashed" weight={2} />}
        {offTop ? (
          <Text x={x} y={y1 - 0.06 * ySpan} attach={x < c ? "w" : "e"} attachDistance={8} color={cssVar("output")} size={14}>
            ↑ f(x) is above the view
          </Text>
        ) : (
          <>
            <Point x={x} y={fx} color={cssVar("output")} />
            {roomForLabel && (
              <Text x={x} y={far ? farLabelY : fx} attach={far ? (x > 4 ? "w" : "e") : x < c ? "nw" : "ne"} attachDistance={10} color={cssVar("output")} size={14}>
                (x, f(x))
              </Text>
            )}
          </>
        )}
        {canDrag ? (
          <MovablePoint
            point={[x, 0]}
            color={cssVar("input")}
            constrain={([px]) => [snapX(state.fn, px, x), 0]}
            onMove={([px]) => update({ x: snapX(state.fn, px, x) })}
          />
        ) : (
          <Point x={x} y={0} color={cssVar("input")} />
        )}
      </MafsFrame>
      {state.showTable && <LimitTable fn={state.fn} />}
    </div>
  );
}
