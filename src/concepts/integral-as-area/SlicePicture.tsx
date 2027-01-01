"use client";

import { Coordinates, MovablePoint, Plot, Point, Polygon } from "mafs";
import { useState } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { num } from "@/lib/math/terms";
import { cssVar } from "@/lib/palette";
import { slice, snapEnd } from "./slice";

const sq = (x: number) => x * x;

/** A slice of the parabola and the triangle in it. Both ends of the cut can be dragged along the curve. */
export default function SlicePicture() {
  const [p, setP] = useState(-1);
  const [q, setQ] = useState(1.5);
  const { mid, slice: area, triangle } = slice(p, q);
  const arc = Array.from({ length: 49 }, (_, i): [number, number] => {
    const x = p + ((q - p) * i) / 48;
    return [x, sq(x)];
  });
  return (
    <div className="flex flex-col gap-4" data-testid="slice-picture" data-p={p} data-q={q}>
      <MafsFrame viewBox={{ x: [-2.8, 2.8], y: [-0.7, 4.6] }} ratio={0.75} maxHeight={380} label={`The parabola y = x², cut by a straight line from x = ${num(p)} to x = ${num(q)}, with a triangle inside the slice`} testId="slice-frame">
        <Coordinates.Cartesian xAxis={{ lines: 1 }} yAxis={{ lines: 1 }} />
        <Polygon points={arc} color={cssVar("area")} fillOpacity={0.22} weight={2} />
        <Polygon points={[[p, sq(p)], [mid, sq(mid)], [q, sq(q)]]} color={cssVar("output")} fillOpacity={0.25} weight={2} />
        <Plot.OfX y={sq} color={cssVar("curve")} weight={3} />
        <Point x={mid} y={sq(mid)} color={cssVar("output")} svgCircleProps={{ r: 4.5 }} />
        <MovablePoint point={[p, sq(p)]} color={cssVar("input")} constrain={([x]) => [snapEnd(x, "p", q), sq(snapEnd(x, "p", q))]} onMove={([x]) => setP(snapEnd(x, "p", q))} />
        <MovablePoint point={[q, sq(q)]} color={cssVar("input")} constrain={([x]) => [snapEnd(x, "q", p), sq(snapEnd(x, "q", p))]} onMove={([x]) => setQ(snapEnd(x, "q", p))} />
      </MafsFrame>
      <p className="el-notice rounded-lg px-3 py-2.5 text-sm" role="status" data-testid="slice-notice">
        Slice: {num(area)}. Triangle: {num(triangle)}. Slice ÷ triangle = 4/3, wherever you cut.
      </p>
    </div>
  );
}
