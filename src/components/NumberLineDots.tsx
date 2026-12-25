"use client";

import { useTransformContext, vec } from "mafs";
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cssVar, type PaletteName } from "@/lib/palette";
import { MafsFrame } from "./MafsFrame";
import { PlaneLabels, type PlaneLabel } from "./PlaneLabels";

type Vec = [number, number];

/** Dot size, the pull of a press, and the gap between stacked dots, in pixels. */
const DOT_R = 7;
const GRAB_R = 24;
const STACK_GAP = 18;
/** The same for dots that carry a mark, which need room for it. */
const MARK_R = 10;
const MARK_GAP = 22;
const radiusOf = (row: DotRow) => (row.marks ? MARK_R : DOT_R);

/** Two values are in the same stack when they are equal, apart from float noise. */
const sameSpot = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** How high each dot sits in its stack (0 = on the line). `top`: the index that goes on top of its stack. */
export function stackLevels(values: readonly number[], top?: number): number[] {
  return values.map((v, i) =>
    values.reduce((n, w, j) => {
      if (j === i || !sameSpot(v, w)) return n;
      const below = i === top || (j !== top && j < i);
      return n + (below ? 1 : 0);
    }, 0),
  );
}

export interface DotRow {
  id: string;
  /** Name of one dot for screen readers; its number is added ("Friend 3"). */
  name: string;
  values: readonly number[];
  /** Where the dots are drawn while an animation runs. Default: at their values. */
  positions?: readonly number[];
  /** Stack heights to go with `positions`. */
  levels?: readonly number[];
  /** Stacks grow upward (1, default) or downward (−1) from the line. */
  side?: 1 | -1;
  color?: PaletteName;
  /** A short text inside each dot, such as the face of a die. The dots are drawn a little bigger. */
  marks?: readonly string[];
  /** Draws a ring around this dot (its index in `values`). */
  ring?: number;
}

interface DotRowsProps {
  rows: readonly DotRow[];
  /** The line's height in SVG pixels. */
  y: number;
  /** Pixels between the line and the middle of the lowest dot (default: just above the line). */
  lift?: number;
  /** Room for a stack, in pixels: tall stacks are squeezed to fit. */
  room: number;
  /** Allowed values and the grid they snap to. */
  range: readonly [number, number];
  step: number;
  /** "$20", "18 minutes". */
  describe: (v: number) => string;
  /** Makes the dots draggable. */
  onMove?: (row: string, index: number, value: number) => void;
  onDragChange?: (dragging: boolean) => void;
}

/**
 * Rows of dots on one number line. A press picks the nearest dot, so dots that sit close together on a
 * phone can still be told apart (a plain Mafs point grabs everything within 30 px). In a stack only the top
 * dot moves, since the dots in it are equal. Each movable dot is a slider for the keyboard and screen readers.
 */
export function DotRows({ rows, y, lift: givenLift, room, range, step, describe, onMove, onDragChange }: DotRowsProps) {
  const { viewTransform } = useTransformContext();
  const [lastMoved, setLastMoved] = useState<{ row: string; index: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ row: string; index: number; offset: number } | null>(null);
  const groupRef = useRef<SVGGElement>(null);

  const xPx = (v: number) => vec.transform([v, 0], viewTransform)[0];
  const snap = (v: number) => {
    const s = Math.round(Math.min(range[1], Math.max(range[0], v)) / step) * step;
    return Math.min(range[1], Math.max(range[0], s));
  };

  const drawn = rows.map((row) => {
    const top = lastMoved?.row === row.id ? lastMoved.index : undefined;
    const levels = row.levels ?? stackLevels(row.values, top);
    const highest = Math.max(1, ...levels);
    const r = radiusOf(row);
    const lift = givenLift ?? r + 2;
    const gap = Math.min(row.marks ? MARK_GAP : STACK_GAP, Math.max(4, (room - lift - r) / highest));
    return {
      row,
      dots: row.values.map((v, index) => ({
        v,
        index,
        x: xPx(row.positions?.[index] ?? v),
        y: y - (row.side ?? 1) * (lift + levels[index] * gap),
        isTop: !row.values.some((w, j) => sameSpot(v, w) && levels[j] > levels[index]),
      })),
    };
  });

  const move = (rowId: string, index: number, raw: number) => {
    const row = rows.find((r) => r.id === rowId);
    if (!row || !onMove) return;
    const v = snap(raw);
    setLastMoved({ row: rowId, index });
    if (!sameSpot(v, row.values[index])) onMove(rowId, index, v);
  };

  /** The pointer's place in SVG pixels. */
  const pointerAt = (e: PointerEvent<SVGGElement>): Vec | null => {
    const m = e.currentTarget.ownerSVGElement?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  };
  const valueAt = (px: number) => {
    const inverse = vec.matrixInvert(viewTransform);
    return inverse ? vec.transform([px, 0], inverse)[0] : 0;
  };

  const onPointerDown = (e: PointerEvent<SVGGElement>) => {
    if (e.button !== 0) return;
    const p = pointerAt(e);
    if (!p) return;
    const nearest = drawn
      .flatMap(({ row, dots }) => dots.filter((d) => d.isTop).map((d) => ({ ...d, row: row.id, far: Math.hypot(d.x - p[0], d.y - p[1]) })))
      .sort((a, b) => a.far - b.far)[0];
    if (!nearest) return;
    drag.current = { row: nearest.row, index: nearest.index, offset: nearest.v - valueAt(p[0]) };
    e.currentTarget.setPointerCapture(e.pointerId);
    groupRef.current?.querySelector<SVGGElement>(`[data-dot="${nearest.row}-${nearest.index}"]`)?.focus({ preventScroll: true });
    e.preventDefault();
    setDragging(true);
    onDragChange?.(true);
  };
  const onPointerMove = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    const p = d && pointerAt(e);
    if (d && p) move(d.row, d.index, valueAt(p[0]) + d.offset);
  };
  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    onDragChange?.(false);
  };

  const onKeyDown = (e: KeyboardEvent, row: string, index: number, v: number) => {
    const to: Partial<Record<string, number>> = {
      ArrowRight: v + step,
      ArrowUp: v + step,
      ArrowLeft: v - step,
      ArrowDown: v - step,
      PageUp: v + 5 * step,
      PageDown: v - 5 * step,
      Home: range[0],
      End: range[1],
    };
    const next = to[e.key];
    if (next === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    move(row, index, next);
  };

  const handlers = onMove ? { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag, onLostPointerCapture: endDrag } : {};
  return (
    <g ref={groupRef} {...handlers} data-dots="" data-dragging={dragging}>
      {drawn.flatMap(({ row, dots }) =>
        dots.map((d) => {
          const color = cssVar(row.color ?? "point");
          const r = radiusOf(row);
          const live = onMove !== undefined && d.isTop;
          const slider = live
            ? {
                role: "slider",
                tabIndex: 0,
                "aria-label": `${row.name} ${d.index + 1}`,
                "aria-valuemin": range[0],
                "aria-valuemax": range[1],
                "aria-valuenow": d.v,
                "aria-valuetext": describe(d.v),
                onKeyDown: (e: KeyboardEvent) => onKeyDown(e, row.id, d.index, d.v),
              }
            : { "aria-hidden": true };
          return (
            <g
              key={`${row.id}-${d.index}`}
              // MafsFrame keeps a touch that starts on .mafs-movable-point from scrolling the page.
              className={onMove ? "mafs-movable-point" : undefined}
              data-dot={`${row.id}-${d.index}`}
              data-value={d.v}
              {...slider}
              style={{ ["--movable-point-color" as string]: color, ...(dragging ? { cursor: "grabbing" } : {}) }}
            >
              {onMove && <circle cx={d.x} cy={d.y} r={GRAB_R} style={{ fill: "transparent" }} />}
              {live && <circle cx={d.x} cy={d.y} r={r + 5} style={{ fill: color, fillOpacity: 0.2 }} pointerEvents="none" />}
              {live && <circle cx={d.x} cy={d.y} r={r + 8} className="mafs-movable-point-focus" pointerEvents="none" />}
              {row.ring === d.index && <circle cx={d.x} cy={d.y} r={r + 3.5} style={{ fill: "none", stroke: cssVar("area"), strokeWidth: 3 }} pointerEvents="none" data-ring={d.index} />}
              <circle cx={d.x} cy={d.y} r={r} style={{ fill: color, stroke: "var(--mafs-bg)", strokeWidth: 1.5 }} pointerEvents="none" />
              {row.marks && (
                <text x={d.x} y={d.y + 0.5} fontSize={12} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--mafs-bg)" }} pointerEvents="none">
                  {row.marks[d.index]}
                </text>
              )}
            </g>
          );
        }),
      )}
    </g>
  );
}

/** Tick marks on a horizontal line at height `y`, with their numbers `drop` pixels below it. */
export function LineAxis({ view, every, y, drop = 26, format }: { view: readonly [number, number]; every: number; y: number; drop?: number; format: (v: number) => string }) {
  const { viewTransform } = useTransformContext();
  const xPx = (v: number) => vec.transform([v, 0], viewTransform)[0];
  const first = Math.ceil(view[0] / every - 1e-9);
  const last = Math.floor(view[1] / every + 1e-9);
  const marks = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => (first + i) * every);
  return (
    <g className="mafs-axis" aria-hidden="true">
      <line x1={xPx(view[0])} x2={xPx(view[1])} y1={y} y2={y} style={{ stroke: "var(--mafs-origin-color)", strokeWidth: 2 }} />
      {marks.map((v) => (
        <g key={v}>
          <line x1={xPx(v)} x2={xPx(v)} y1={y} y2={y + 6} style={{ stroke: "var(--mafs-origin-color)", strokeWidth: 1.5 }} />
          <text x={xPx(v)} y={y + drop} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--mafs-origin-color)" }} pointerEvents="none">
            {format(v)}
          </text>
        </g>
      ))}
    </g>
  );
}

/** The balance point: a triangle that holds the line up from below. */
export function BalanceMarker({ x, y, color = "output" }: { x: number; y: number; color?: PaletteName }) {
  const { viewTransform } = useTransformContext();
  const cx = vec.transform([x, 0], viewTransform)[0];
  return <polygon points={`${cx},${y + 1} ${cx - 9},${y + 16} ${cx + 9},${y + 16}`} style={{ fill: cssVar(color) }} pointerEvents="none" data-marker="mean" data-value={x} />;
}

interface NumberLineDotsProps extends Pick<DotRowsProps, "range" | "step" | "describe" | "onDragChange"> {
  /** The part of the number line in view, and the spacing of its numbers. */
  view: readonly [number, number];
  every: number;
  dots: DotRow;
  onMove?: (index: number, value: number) => void;
  /** Draws the balance triangle, with its label below the line. */
  mean?: { x: number; label: string };
  /** Draws a dashed line, with its label above the dots. */
  median?: { x: number; label: string };
  /** The distance of every dot from the mean, drawn above the dots with these labels. */
  distances?: readonly string[];
  /** For screen readers: what the picture shows right now. */
  label: string;
  testId?: string;
  children?: ReactNode;
}

/** Pixels kept free below the line (triangle, numbers, the mean's label) and above the dots (the median's label). */
const BELOW = 62;
const ABOVE = 30;

function DotsPicture({ view, every, dots, onMove, mean, median, distances, children, ...rest }: Omit<NumberLineDotsProps, "label" | "testId">) {
  const { viewTransform } = useTransformContext();
  const px = (p: Vec): Vec => vec.transform(p, viewTransform) as Vec;
  const [, top] = px([0, 1]);
  const [, bottom] = px([0, 0]);
  const y = bottom - BELOW;
  /** SVG height → the plane's own y, for PlaneLabels. */
  const planeY = (sy: number) => (bottom - sy) / (bottom - top);
  const labels: PlaneLabel[] = [];
  if (mean) labels.push({ at: [mean.x, planeY(y + 36)], text: mean.label, color: "output", attach: "s", gap: 2, size: 15 });
  if (median) labels.push({ at: [median.x, planeY(top + ABOVE)], text: median.label, color: "input", attach: "n", gap: 5, size: 15 });

  const levels = dots.levels ?? stackLevels(dots.values);
  const tallest = Math.max(0, ...levels);
  const space = y - top - ABOVE;
  // The distances share the room above the dots, one line each, nearest dot lowest.
  const from = y - Math.min(space * 0.6, DOT_R * 2 + 6 + (tallest + 0.5) * STACK_GAP);
  const order = dots.values.map((v, i) => ({ v, i })).sort((a, b) => Math.abs(a.v - (mean?.x ?? 0)) - Math.abs(b.v - (mean?.x ?? 0)));
  const gap = Math.min(26, (from - top - ABOVE) / Math.max(1, dots.values.length));

  return (
    <>
      {median && (
        <line x1={px([median.x, 0])[0]} x2={px([median.x, 0])[0]} y1={top + ABOVE} y2={y} style={{ stroke: cssVar("input"), strokeWidth: 2.5, strokeDasharray: "6 5" }} data-marker="median" data-value={median.x} />
      )}
      {distances && mean && (
        <g pointerEvents="none" data-testid="distances">
          <line x1={px([mean.x, 0])[0]} x2={px([mean.x, 0])[0]} y1={from - gap * dots.values.length + 4} y2={y} style={{ stroke: cssVar("output"), strokeWidth: 1.5 }} />
          {order.map(({ v, i }, rank) => {
            const h = from - rank * gap;
            const [a, b] = [px([mean.x, 0])[0], px([v, 0])[0]];
            const away = b >= a ? 1 : -1;
            // The number goes past the dot, or on the mean's side when there is no room before the edge.
            const wide = 9 * distances[i].length + 8;
            const fits = away > 0 ? b + wide < px([view[1], 0])[0] : b - wide > px([view[0], 0])[0];
            const toRight = away > 0 === fits;
            const labelX = (fits ? b : a) + (toRight ? 6 : -6);
            return (
              <g key={i}>
                <line x1={b} x2={b} y1={h} y2={y - DOT_R * 2} style={{ stroke: "var(--el-border)", strokeWidth: 1.5 }} />
                <line x1={a} x2={b} y1={h} y2={h} style={{ stroke: cssVar("area"), strokeWidth: 4 }} />
                {gap >= 13 && (
                  <text x={labelX} y={h} fontSize={14} textAnchor={toRight ? "start" : "end"} dominantBaseline="central" className="mafs-shadow" style={{ fill: cssVar("area") }}>
                    {distances[i]}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}
      <LineAxis view={view} every={every} y={y} format={rest.describe} />
      {mean && <BalanceMarker x={mean.x} y={y} />}
      <PlaneLabels items={labels} view={{ x: [view[0], view[1]], y: [0, 1] }} />
      {children}
      <DotRows {...rest} rows={[dots]} y={y} room={space} onMove={onMove && ((_, i, v) => onMove(i, v))} />
    </>
  );
}

/** A number line with stacked dots, and markers for their mean (a balance point) and median. */
export function NumberLineDots({ label, testId, ...picture }: NumberLineDotsProps) {
  return (
    <MafsFrame viewBox={{ x: [picture.view[0], picture.view[1]], y: [0, 1] }} ratio={0.62} minHeight={250} maxHeight={440} label={label} testId={testId}>
      <DotsPicture {...picture} />
    </MafsFrame>
  );
}
