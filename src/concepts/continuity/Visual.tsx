"use client";

import { Coordinates, Line, MovablePoint, Plot, Point, Polygon, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import {
  CONT_FUNCTIONS,
  TEMP_END,
  TEMP_RANGE,
  TEMP_START,
  TEMP_STEP,
  TEMP_TARGET,
  TEMP_TIMES,
  bisectF,
  bisectView,
  classify,
  clamp,
  clockText,
  roundTo,
  tempPoints,
  tempVisits,
  type BreakKind,
  type ContControl,
  type ContFnId,
  type ContState,
  type Temps,
} from "./math";

/** An open circle: a height the graph heads to but never takes. */
const open = (color: PaletteName) => ({ r: 5.5, style: { fill: "var(--el-surface)", stroke: cssVar(color), strokeWidth: 2.5 } });

/** Short on-graph label for what the pen did at c (fits a 390 px screen). */
function penLabel(kind: BreakKind, defined: boolean): string {
  if (kind === "removable") return defined ? "pen lifts: wrong value" : "pen lifts: hole";
  if (kind === "jump") return "pen lifts: jump";
  if (kind === "infinite") return "pen lifts: blow-up";
  return kind === "corner" ? "no lift (a corner)" : "no lift";
}

/** Pieces of f on [from, to], never sampling the break at c (and clipped near 1/x²'s spike). */
function Pieces({ fn, from, to, weight, opacity }: { fn: ContFnId; from: number; to: number; weight: number; opacity?: number }) {
  const s = CONT_FUNCTIONS[fn];
  const color = cssVar("curve");
  if (to <= from) return null;
  if (fn === "sign") {
    const parts: [number, number, number][] = [];
    if (from < 0) parts.push([from, Math.min(to, 0), -1]);
    if (to > 0) parts.push([Math.max(from, 0), to, 1]);
    return (
      <>
        {parts.map(([a, b, y]) => (
          <Line.Segment key={y} point1={[a, y]} point2={[b, y]} color={color} weight={weight} opacity={opacity} />
        ))}
      </>
    );
  }
  const gap = fn === "blowup" ? 1 / Math.sqrt(s.viewBox.y[1] + 1) : fn === "hole" ? 1e-9 : 0;
  if (gap === 0) return <Plot.OfX y={s.f} domain={[from, to]} color={color} weight={weight} opacity={opacity} />;
  return (
    <>
      {from < s.c - gap && (
        <Plot.OfX y={s.f} domain={[from, Math.min(to, s.c - gap)]} color={color} weight={weight} opacity={opacity} />
      )}
      {to > s.c + gap && <Plot.OfX y={s.f} domain={[Math.max(from, s.c + gap), to]} color={color} weight={weight} opacity={opacity} />}
    </>
  );
}

function GraphView({ state, update, isEnabled }: ConceptViewProps<ContState, ContControl>) {
  const s = CONT_FUNCTIONS[state.fn];
  const { c, viewBox } = s;
  const [x0, x1] = viewBox.x;
  const [y0, y1] = viewBox.y;
  const ySpan = y1 - y0;
  const info = classify(state.fn, state.patchOn, state.patch);
  const pen = state.pen;
  const passed = pen > c;
  // The pen tip: on the curve, or at f(c) exactly at c.
  const tipY = pen === c ? info.value : state.fn === "blowup" && Math.abs(pen) < 1e-9 ? null : s.f(pen);
  const tipVisible = tipY !== null && pen > x0 && tipY >= y0 && tipY <= y1;
  const canPatch = isEnabled("patch") && state.fn === "hole" && state.patchOn;

  return (
    <MafsFrame viewBox={viewBox} ratio={0.75} maxHeight={460} label={`Graph of f(x) = ${s.label}, traced by a pen`} testId="cont-graph">
      <Coordinates.Cartesian xAxis={{ lines: s.xStep }} yAxis={{ lines: s.yStep }} />
      <Line.Segment point1={[c, y0]} point2={[c, y1]} color={cssVar("input")} opacity={0.4} style="dashed" weight={1.5} />
      <Text x={c} y={y0 + 0.06 * ySpan} attach="e" attachDistance={6} color={cssVar("input")} size={14}>
        x = {c}
      </Text>

      {/* The whole graph, faint; then the part the pen has drawn. */}
      <Pieces fn={state.fn} from={x0} to={x1} weight={2} opacity={0.22} />
      <Pieces fn={state.fn} from={x0} to={pen} weight={3.5} />

      {/* Where the graph is heading (open) and the actual value (filled). */}
      {state.fn === "sign" && (
        <>
          <Point x={0} y={-1} color={cssVar("curve")} svgCircleProps={open("curve")} />
          <Point x={0} y={1} color={cssVar("curve")} svgCircleProps={open("curve")} />
        </>
      )}
      {info.kind === "removable" && info.limit !== null && (
        <Point x={c} y={info.limit} color={cssVar("limit")} svgCircleProps={open("limit")} />
      )}
      {(state.fn === "hole" || state.fn === "sign") && info.value !== null && !canPatch && (
        <Point x={c} y={info.value} color={cssVar("output")} />
      )}
      {canPatch && (
        <MovablePoint
          point={[c, state.patch]}
          color={cssVar("output")}
          constrain={([, y]) => [c, clamp(roundTo(y, 0.25), 0, 4)]}
          onMove={([, y]) => update({ patch: clamp(roundTo(y, 0.25), 0, 4) })}
        />
      )}

      {tipVisible && tipY !== null && <Point x={pen} y={tipY} color={cssVar("point")} />}
      {passed && (
        <Text
          x={c}
          y={y1 - 0.07 * ySpan}
          attach={c > (x0 + x1) / 2 ? "w" : "e"}
          attachDistance={8}
          size={13}
        >
          {penLabel(info.kind, info.value !== null)}
        </Text>
      )}
    </MafsFrame>
  );
}

function BisectView({ state }: { state: ContState }) {
  const { lo, hi } = state;
  const v = bisectView(lo, hi);
  const ySpan = v.y[1] - v.y[0];
  const xSpan = v.x[1] - v.x[0];
  const band = 0.025 * ySpan;
  const m = (lo + hi) / 2;
  const label = (x: number) => fmt(x).text;
  return (
    <MafsFrame
      viewBox={{ x: v.x, y: v.y }}
      ratio={0.75}
      maxHeight={460}
      label={`Graph of x² − 2 zoomed to the interval from ${label(lo)} to ${label(hi)}`}
      testId="cont-bisect"
    >
      <Coordinates.Cartesian xAxis={{ lines: v.xStep, labels: (x) => label(x) }} yAxis={false} />
      <Plot.OfX y={bisectF} domain={v.x} color={cssVar("curve")} weight={3} />
      <Polygon
        points={[
          [lo, -band],
          [hi, -band],
          [hi, band],
          [lo, band],
        ]}
        color={cssVar("input")}
        fillOpacity={0.35}
        weight={1.5}
      />
      <Line.Segment point1={[m, v.y[0]]} point2={[m, v.y[1]]} color={cssVar("highlight")} style="dashed" weight={1.5} opacity={0.7} />
      {[
        [lo, "a"],
        [hi, "b"],
      ].map(([x, name]) => {
        const px = x as number;
        const fx = bisectF(px);
        return (
          <g key={name as string}>
            <Line.Segment point1={[px, 0]} point2={[px, fx]} color={cssVar("output")} style="dashed" weight={2} />
            <Point x={px} y={fx} color={cssVar("output")} />
            <Text
              x={px}
              y={fx}
              attach={fx < 0 ? "s" : "n"}
              attachDistance={12}
              color={cssVar("output")}
              size={14}
            >
              {`${name}: ${fx < 0 ? "below" : fx > 0 ? "above" : "on"} the axis`}
            </Text>
          </g>
        );
      })}
      <Text x={m} y={v.y[1] - 0.06 * ySpan} attach={m < v.x[0] + 0.7 * xSpan ? "e" : "w"} attachDistance={6} size={13}>
        midpoint
      </Text>
    </MafsFrame>
  );
}

const TEMP_VIEW = { x: [5.55, 12.45] as [number, number], y: [2, 31] as [number, number] };

function TempView({ state, update, isEnabled }: ConceptViewProps<ContState, ContControl>) {
  const pts = tempPoints(state.temps);
  const visits = tempVisits(state.temps);
  const canDrag = isEnabled("temps");
  const [x0] = TEMP_VIEW.x;
  const setTemp = (i: number, y: number) => {
    const next = [...state.temps] as number[];
    next[i] = clamp(roundTo(y, TEMP_STEP), TEMP_RANGE[0], TEMP_RANGE[1]);
    update({ temps: next as unknown as Temps });
  };
  return (
    <MafsFrame
      viewBox={TEMP_VIEW}
      ratio={0.75}
      maxHeight={460}
      label="A morning's temperature from 6 a.m. to noon, with the 17 degree line"
      testId="cont-temp"
    >
      <Coordinates.Cartesian xAxis={{ lines: 1, labels: false, axis: false }} yAxis={{ lines: 5, labels: false, axis: false }} />
      {[6, 7, 8, 9, 10, 11, 12].map((h) => (
        <Text key={h} x={h} y={3.2} size={13} color="var(--mafs-origin-color)">
          {h === 12 ? "noon" : `${h}`}
        </Text>
      ))}
      {[5, 10, 15, 20, 25, 30].map((v) => (
        <Text key={v} x={x0 + 0.05} y={v} attach="e" size={13} color="var(--mafs-origin-color)">
          {`${v}°`}
        </Text>
      ))}
      <Line.Segment point1={[TEMP_VIEW.x[0], TEMP_TARGET]} point2={[TEMP_VIEW.x[1], TEMP_TARGET]} color={cssVar("highlight")} style="dashed" weight={2} />
      <Text x={TEMP_VIEW.x[1] - 0.05} y={TEMP_TARGET + 1.2} attach="w" size={14}>
        17 °C
      </Text>
      {pts.slice(0, -1).map((p, i) => (
        <Line.Segment key={i} point1={p} point2={pts[i + 1]} color={cssVar("curve")} weight={3.5} />
      ))}
      <Point x={TEMP_START.t} y={TEMP_START.T} color={cssVar("output")} />
      <Point x={TEMP_END.t} y={TEMP_END.T} color={cssVar("output")} />
      {TEMP_TIMES.map((t, i) =>
        canDrag ? (
          <MovablePoint
            key={t}
            point={[t, state.temps[i]]}
            color={cssVar("output")}
            constrain={([, y]) => [t, clamp(roundTo(y, TEMP_STEP), TEMP_RANGE[0], TEMP_RANGE[1])]}
            onMove={([, y]) => setTemp(i, y)}
          />
        ) : (
          <Point key={t} x={t} y={state.temps[i]} color={cssVar("output")} />
        ),
      )}
      {visits.map(([a, b], i) => {
        const time = clockText(a);
        return (
          <g key={i}>
            {b > a ? (
              <Line.Segment point1={[a, TEMP_TARGET]} point2={[b, TEMP_TARGET]} color={cssVar("highlight")} weight={6} />
            ) : (
              <Point x={a} y={TEMP_TARGET} color={cssVar("highlight")} />
            )}
            <Text x={a} y={TEMP_TARGET - 1.3} attach="s" size={12}>
              {`${time.approx ? "≈ " : ""}${time.text.replace(" a.m.", "")}`}
            </Text>
          </g>
        );
      })}
    </MafsFrame>
  );
}

export function Visual(props: ConceptViewProps<ContState, ContControl>) {
  if (props.state.mode === "bisect") return <BisectView state={props.state} />;
  if (props.state.mode === "temp") return <TempView {...props} />;
  return <GraphView {...props} />;
}
