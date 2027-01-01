"use client";

import { Coordinates, MovablePoint, Point, Polygon, Text } from "mafs";
import { useState } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Toggle } from "@/components/controls/Toggle";
import { pair } from "@/lib/math/terms";
import { cssVar } from "@/lib/palette";
import { SIZE, START, average, fourth, moveCorner, type Pt, type Triangle } from "./balance";

/** With a space that doesn't break, so that a pair never runs over two lines. */
const list = (p: Pt) => pair(p[0], p[1]).replace(/ /g, "\u00a0");

/** A cardboard triangle with corners to drag. A fourth corner on one side changes the average, but not the cardboard. */
export default function BalancePicture() {
  const [corners, setCorners] = useState<Triangle>(START);
  const [extra, setExtra] = useState(false);
  const middle = average(corners);
  const d = fourth(corners);
  const four = average([...corners, d]);
  return (
    <div className="flex flex-col gap-4" data-testid="balance-picture" data-corners={JSON.stringify(corners)}>
      <MafsFrame
        viewBox={{ x: [-0.8, SIZE + 0.8], y: [-0.8, SIZE + 0.8] }}
        ratio={0.85}
        maxHeight={400}
        preserveAspectRatio="contain"
        label={`A cardboard triangle with the corners ${corners.map(list).join(", ")}. It balances at ${list(middle)}${extra ? `. With a fourth corner at ${list(d)}, the average of the corners is ${list(four)}` : ""}`}
        testId="balance-frame"
      >
        <Coordinates.Cartesian xAxis={{ lines: 1, labels: (v) => (v > 0 && v <= SIZE ? v : "") }} yAxis={{ lines: 1, labels: (v) => (v > 0 && v <= SIZE ? v : "") }} />
        <Polygon points={corners.map(([x, y]): [number, number] => [x, y])} color={cssVar("input")} fillOpacity={0.22} weight={2.5} />
        {extra && (
          <>
            <Point x={d[0]} y={d[1]} color={cssVar("secant")} />
            <Point x={four[0]} y={four[1]} svgCircleProps={{ r: 7, style: { fill: "none", stroke: cssVar("output"), strokeWidth: 2.5 } }} />
          </>
        )}
        <Point x={middle[0]} y={middle[1]} color={cssVar("point")} svgCircleProps={{ r: 4 }} />
        {!extra && (
          <Text x={middle[0]} y={middle[1] - 0.45} size={13} svgTextProps={{ className: "mafs-shadow" }}>
            balances here
          </Text>
        )}
        {corners.map((p, i) => (
          <MovablePoint key={i} point={[p[0], p[1]]} color={cssVar("input")} constrain={(q) => moveCorner(corners, i, q)[i] as [number, number]} onMove={(q) => setCorners((t) => moveCorner(t, i, q))} />
        ))}
      </MafsFrame>
      <Toggle label="Mark the middle of one side as a fourth corner" checked={extra} onChange={setExtra} testId="toggle-fourth" />
      <p className="el-notice rounded-lg px-3 py-2.5 text-sm" role="status" data-testid="balance-notice">
        {extra
          ? `The cardboard is the same, so it still balances at ${list(middle)}, the filled dot. But the average of the four corners is ${list(four)}, the ring.`
          : `The average of the three corners is ${list(middle)}. That is where the triangle balances.`}
      </p>
    </div>
  );
}
