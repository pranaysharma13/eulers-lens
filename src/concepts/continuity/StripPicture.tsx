"use client";

import { Coordinates, Line, MovablePoint, Point } from "mafs";
import { useState } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Label, PlaneLabels } from "@/components/PlaneLabels";
import { ResetButton } from "@/components/controls/Button";
import { fmt } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import { STRIP_AT, STRIP_START, STRIP_STEP, clamp, roundTo, stripFixed } from "./math";

const VIEW: { x: [number, number]; y: [number, number] } = { x: [-0.14, 1.1], y: [-0.14, 1.1] };
const snap = (y: number) => clamp(roundTo(y, STRIP_STEP), 0, 1);
const num = (v: number) => {
  const f = fmt(v, 3);
  return `${f.approx ? "≈\u00a0" : ""}${f.text}`;
};
const ring = { r: 9, style: { fill: "none", stroke: cssVar("limit"), strokeWidth: 2.5 } };

/** An elastic strip laid back on its ruler: where each point was against where it is now, and the points that didn't move. */
export default function StripPicture() {
  const [heights, setHeights] = useState<readonly number[]>(STRIP_START);
  const fixed = stripFixed(heights);
  const set = (i: number, y: number) => setHeights((h) => h.map((v, k) => (k === i ? snap(y) : v)));
  const places = fixed.map(([a, b]) => (a === b ? `at ${num(a)} m` : `everywhere from ${num(a)} m to ${num(b)} m`));

  return (
    <div className="flex flex-col gap-3" data-testid="strip-picture" data-heights={JSON.stringify(heights)}>
      <div className="mx-auto w-full max-w-md">
        <MafsFrame viewBox={VIEW} ratio={1} maxHeight={448} label="Where each point of the strip was, across, and where it is now, up" testId="strip-main">
          <Coordinates.Cartesian xAxis={{ lines: 0.25 }} yAxis={{ lines: 0.25, labels: () => "" }} />
          {/* The heights go to the left of the axis, where the strip never is. */}
          {STRIP_AT.slice(1).map((y) => (
            <Label key={y} at={[0, y]} text={String(y)} color="curve" attach="w" dist={7} size={13} />
          ))}
          <Line.Segment point1={[0, 0]} point2={[1, 1]} color={cssVar("input")} style="dashed" weight={2} />
          {STRIP_AT.slice(1).map((x, i) => (
            <Line.Segment key={x} point1={[STRIP_AT[i], heights[i]]} point2={[x, heights[i + 1]]} color={cssVar("curve")} weight={3} />
          ))}
          {fixed.map(([a, b]) =>
            a === b ? (
              <Point key={a} x={a} y={a} color={cssVar("limit")} svgCircleProps={ring} />
            ) : (
              <Line.Segment key={a} point1={[a, a]} point2={[b, b]} color={cssVar("limit")} weight={6} />
            ),
          )}
          {STRIP_AT.map((x, i) => (
            <MovablePoint key={x} point={[x, heights[i]]} color={cssVar("output")} constrain={([, y]) => [x, snap(y)]} onMove={([, y]) => set(i, y)} />
          ))}
          <PlaneLabels
            view={VIEW}
            points={STRIP_AT.map((x, i) => [x, heights[i]])}
            segments={STRIP_AT.slice(1).map((x, i) => [[STRIP_AT[i], heights[i]], [x, heights[i + 1]]] as const)}
            ticks={{ x: 0.25, y: 10 }}
            items={fixed.map(([a, b]) => ({ at: [(a + b) / 2, (a + b) / 2], text: "didn’t move", color: "limit" as const, attach: "se" as const, gap: 12, optional: true, solid: true }))}
          />
          <Label at={[0.62, 1.05]} text="up: where it is now (m)" color="output" />
          <Label at={[0.55, -0.11]} text="across: where it was (m)" color="input" />
        </MafsFrame>
      </div>
      <p className="el-notice rounded-lg px-3 py-2.5 text-sm" role="status" data-testid="strip-notice">
        {fixed.length === 1 ? "1 place" : `${fixed.length} separate places`} where the strip is back where it started: {places.join(", ")}. Try to get rid
        of the last one.
      </p>
      <div>
        <ResetButton onReset={() => setHeights(STRIP_START)} />
      </div>
    </div>
  );
}
