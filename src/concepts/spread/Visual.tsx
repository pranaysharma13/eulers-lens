"use client";

import { Line, Polygon, useTransformContext, vec } from "mafs";
import { useState } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { DotRows, LineAxis } from "@/components/NumberLineDots";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar } from "@/lib/palette";
import { RANGE, VIEW_RATIO, eqFull, shape, shownA, signedText, squaredDistance, statsOf, viewFor, type SpreadControl, type SpreadState, type View } from "./math";

type Vec = [number, number];
type Props = ConceptViewProps<SpreadState, SpreadControl>;

const tallest = (xs: readonly number[]) => Math.max(...xs.map((x) => xs.filter((w) => w === x).length));
const minutes = (v: number) => `${v} minutes`;

function Picture({ state, update, isEnabled, view, hold }: Props & { view: View; hold: (v: View | null) => void }) {
  const { viewTransform } = useTransformContext();
  const px = (p: Vec): Vec => vec.transform(p, viewTransform) as Vec;
  const [left, y] = px([0, 0]);
  const unit = px([1, 0])[0] - left;
  const top = px([0, view.y[1]])[1];
  const bottom = px([0, view.y[0]])[1];
  const plane = (dy: number) => dy / unit;
  // Room for a stack of dots, clear of the names, the numbers and the range bracket.
  const room = Math.min(y - top - 14, bottom - 34 - y) - (state.showRange ? 32 : 0);
  /** How far from the line the range bracket is drawn, in pixels: clear of the tallest stack of dots and the distances. */
  const bracket = (xs: readonly number[]) => Math.min(Math.max(40, 18 * tallest(xs) + 12 + (state.showDistances ? 36 : 0)), room + 8);

  const A = shownA(state);
  const rows = [{ id: "A" as const, name: `Bus ${state.upper}`, xs: A, side: 1 }, ...(state.showB ? [{ id: "B" as const, name: "Bus B", xs: [...state.b], side: -1 }] : [])].map((r) => ({
    ...r,
    ...shape(r.xs),
    stats: statsOf(r.xs),
  }));

  const square = (mean: number, side: number, d: number): Vec[] => [[mean, 0], [mean + d, 0], [mean + d, side * Math.abs(d)], [mean, side * Math.abs(d)]];
  const labels: PlaneLabel[] = [];
  const dots: Vec[] = [];
  const free: PlaneLabel[] = [];
  for (const r of rows) {
    const s = r.side;
    const attach = s > 0 ? "n" : "s";
    for (const x of r.xs) dots.push([x, plane(s * 9)]);
    if (state.showRange) {
      const [lo, hi] = [Math.min(...r.xs), Math.max(...r.xs)];
      labels.push({ at: [(lo + hi) / 2, plane(s * bracket(r.xs))], text: `range ${r.stats.range}`, color: "input", attach, gap: 5, size: 15 });
    }
    const stack = tallest(r.xs);
    if (state.showDistances && r.stats.exact)
    {
      const spots = [...new Set(r.xs)].sort((p, q) => p - q);
      // Close neighbours take turns on two lines, so their numbers never run together.
      const crowded = spots.some((x, i) => i > 0 && (x - spots[i - 1]) * unit < 32);
      spots.forEach((x, i) => {
        const h = 12 + 18 * r.xs.filter((w) => w === x).length + (crowded && i % 2 === 1 ? 17 : 0);
        free.push({ at: [x, plane(s * h)], text: signedText(x, r.stats.mean), color: "area", attach, gap: 2, size: 14, optional: true });
      });
    }
    // The mean goes above (or below) the tallest stack when nothing else is drawn there.
    if (!state.showSquares && !state.showDistances && !state.showRange && !state.showSd)
      free.push({ at: [r.mean, plane(s * Math.max(42, 18 * stack + 8))], text: `mean ${r.stats.mean.rel === "≈" && r.stats.mean.den !== 1 ? "≈" : "="} ${r.stats.mean.decimal}`, color: "output", attach, gap: 3, size: 15 });
  }

  const width = view.x[1] - view.x[0];
  const canDrag = isEnabled("dragA") || isEnabled("dragB");
  const move = (row: string, i: number, v: number) => {
    if (!isEnabled(row === "A" ? "dragA" : "dragB")) return;
    update((s) =>
      row === "A"
        ? // A dragged trip fixes the shifted and stretched picture as the new data.
          { ...s, a: shownA(s).map((x, j) => (j === i ? v : x)), shift: 0, stretch: 1 }
        : { ...s, b: s.b.map((x, j) => (j === i ? v : x)) },
    );
  };

  return (
    <>
      {rows.map((r) => (
        <g key={r.id}>
          {state.showSquares && r.xs.map((x, i) => (Math.abs(x - r.mean) < 1e-9 ? null : <Polygon key={i} points={square(r.mean, r.side, x - r.mean)} color={cssVar("area")} fillOpacity={0.14} weight={1.75} />))}
          {state.showSd && r.sd > 0 && <Polygon points={square(r.mean, r.side, r.sd)} color={cssVar("vector")} fillOpacity={0.12} weight={3.5} />}
          <Line.Segment point1={[r.mean, plane(r.side * -14)]} point2={[r.mean, state.showSquares ? r.side * Math.max(...r.xs.map((x) => Math.abs(x - r.mean)), 0) : plane(r.side * (state.showDistances ? 22 : 40))]} color={cssVar("output")} weight={2.5} />
          {state.showRange && (
            <path
              d={(() => {
                const [lo, hi] = [px([Math.min(...r.xs), 0])[0], px([Math.max(...r.xs), 0])[0]];
                const h = y - r.side * bracket(r.xs);
                return `M${lo} ${h + r.side * 7}V${h}H${hi}V${h + r.side * 7}`;
              })()}
              style={{ fill: "none", stroke: cssVar("input"), strokeWidth: 2.5 }}
            />
          )}
        </g>
      ))}
      {/* Areas inside the squares, when there is room for them: in the outer corner, clear of the smaller squares. */}
      {state.showSquares &&
        rows.flatMap((r) =>
          r.stats.exact
            ? [...new Set(r.xs)].map((x) => {
                const d = x - r.mean;
                const area = squaredDistance(x, r.stats.mean);
                // With the distances on, a small square's area would run into them and read as one number (−1 and 1 as −11).
                const clear = state.showDistances ? 18 * r.xs.filter((w) => w === x).length + 68 : 30;
                if (Math.abs(d) * unit < clear || area.text.length * 8 + 14 > Math.abs(d) * unit) return null;
                const [cx, cy] = px([x, r.side * Math.abs(d)]);
                return (
                  <text key={`${r.id}${x}`} x={cx - Math.sign(d) * 6} y={cy + r.side * 12} fontSize={13} textAnchor={d > 0 ? "end" : "start"} dominantBaseline="central" className="mafs-shadow" style={{ fill: cssVar("area") }} pointerEvents="none" data-square={r.id}>
                    {area.text}
                  </text>
                );
              })
            : [],
        )}
      {/* Each row's name, with its SD in the color of the SD square: along the top edge, or just above the numbers. */}
      {rows.map((r) => (
        <text key={r.id} x={left + (view.x[0] * unit) + 10} y={r.side > 0 ? top + 16 : bottom - 38} fontSize={15} dominantBaseline="central" className="mafs-shadow" style={{ fill: cssVar("point") }} pointerEvents="none" data-caption={r.id}>
          {r.name}
          {state.showSd && r.stats.exact && (
            <tspan dx={12} style={{ fill: cssVar("vector") }}>
              SD {eqFull(r.stats.sd)}
            </tspan>
          )}
        </text>
      ))}
      <LineAxis view={view.x} every={width <= 13 ? 1 : width <= 40 ? 5 : 10} y={y} drop={bottom - y - 13} format={String} />
      <PlaneLabels items={[...labels, ...free]} view={{ x: view.x, y: [view.y[0] + plane(24), view.y[1]] }} points={dots} segments={[]} />
      <DotRows
        rows={rows.map((r) => ({ id: r.id, name: `${r.name}, trip`, values: r.xs, side: r.side as 1 | -1 }))}
        y={y}
        room={room}
        range={RANGE}
        step={1}
        describe={minutes}
        onMove={canDrag ? move : undefined}
        onDragChange={(on) => hold(on ? view : null)}
      />
    </>
  );
}

export function Visual(props: Props) {
  // The view keeps still while a dot is dragged, and fits the new squares when it is let go.
  const [held, setHeld] = useState<View | null>(null);
  const { state } = props;
  const view = held ?? viewFor(state);
  const text = (name: string, xs: readonly number[]) => {
    const s = statsOf(xs);
    return `${name}: ${[...xs].sort((a, b) => a - b).join(", ")} minutes, mean ${s.mean.text}, standard deviation ${s.sd.full}`;
  };
  const label = `Trips as dots on a line of minutes. ${text(`Bus ${state.upper}`, shownA(state))}.${state.showB ? ` ${text("Bus B", state.b)}.` : ""}`;
  return (
    <MafsFrame viewBox={view} ratio={VIEW_RATIO} minHeight={240} maxHeight={560} preserveAspectRatio="contain" label={label} testId="sp-main">
      <Picture {...props} view={view} hold={setHeld} />
    </MafsFrame>
  );
}
