"use client";

import { useState } from "react";
import { Slider } from "@/components/controls/Slider";
import { useElementSize } from "@/lib/hooks/useElementSize";
import { cssVar } from "@/lib/palette";
import { ZOOMS, envelope, zoomedSwings } from "./zoom";

const d = (pts: readonly (readonly [number, number])[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(4)} ${(-y).toFixed(4)}`).join("");

/** The window |x| ≤ 1/z, |y| ≤ 1/z around (0, 0), drawn on [−1, 1]². */
function Pane({ power, z }: { power: 1 | 2; z: number }) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  const { fillTo, points } = zoomedSwings(power, z, Math.max(60, size.width / 2));
  // Outline of the filled part: along the top of the swings and back along the bottom. The bottom mirrors the top.
  const top = Array.from({ length: 41 }, (_, i): [number, number] => {
    const u = -fillTo + (2 * fillTo * i) / 40;
    return [u, envelope(power, z, Math.abs(u))];
  });
  const bottom = top.map(([u, v]): [number, number] => [u, -v]).reverse();
  // sin is odd: x · sin(π/x) looks the same on both sides, x² · sin(π/x) is upside down on the left.
  const left = points.map(([u, v]): [number, number] => [-u, power === 1 ? v : -v]);
  const name = power === 1 ? "x · sin(π/x)" : "x² · sin(π/x)";
  const stroke = { fill: "none", strokeWidth: 2, vectorEffect: "non-scaling-stroke" as const, strokeLinejoin: "round" as const };
  return (
    <figure className="min-w-0">
      <div ref={ref} className="el-stage aspect-square w-full overflow-hidden border border-border bg-surface">
        <svg viewBox="-1 -1 2 2" className="block h-full w-full" role="img" aria-label={`${name} near 0, zoomed in ${z} times`} data-testid={`zoom-pane-${power}`} data-fill={fillTo}>
          <path d="M-1 0H1M0 -1V1" style={{ ...stroke, stroke: cssVar("grid"), strokeWidth: 1, opacity: 0.5 }} />
          {power === 1 ? (
            <path d="M-1 -1L1 1M-1 1L1 -1" style={{ ...stroke, stroke: cssVar("secant"), strokeWidth: 1.5 }} strokeDasharray="5 5" />
          ) : null}
          <path d={`${d(top)}${d(bottom).replace("M", "L")}Z`} style={{ fill: cssVar("curve"), stroke: cssVar("curve"), strokeWidth: 1, vectorEffect: "non-scaling-stroke" }} />
          {points.length > 0 && (
            <>
              <path d={d(points)} style={{ ...stroke, stroke: cssVar("curve") }} />
              <path d={d(left)} style={{ ...stroke, stroke: cssVar("curve") }} />
            </>
          )}
          {power === 2 && <path d="M-1 0H1" style={{ ...stroke, stroke: cssVar("slope") }} strokeDasharray="8 6" />}
        </svg>
      </div>
      <figcaption className="mt-2 text-center text-sm font-medium">{name}</figcaption>
    </figure>
  );
}

/** x · sin(π/x) and x² · sin(π/x) side by side, both with the value 0 at 0, under one zoom slider. */
export default function ZoomPicture() {
  const [k, setK] = useState(0);
  const z = ZOOMS[k];
  return (
    <div className="flex flex-col gap-4" data-testid="zoom-picture" data-zoom={z}>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        <Pane power={1} z={z} />
        <Pane power={2} z={z} />
      </div>
      <Slider label="Zoom in on (0, 0)" value={k} min={0} max={ZOOMS.length - 1} step={1} onChange={(v) => setK(Math.round(v))} display={`×${z}`} valueText={`${z} times`} testId="zoom-slider" />
      <p className="el-notice rounded-lg px-3 py-2.5 text-sm" role="status" data-testid="zoom-notice">
        Both windows are {z === 1 ? "2" : `2/${z}`} wide and high. On the left the curve still swings between the lines y = x and y = −x, as at every zoom. On
        the right it stays within {z === 1 ? "a window’s half height" : `1/${z} of the window’s half height`} of its tangent, the axis. Where the swings are too
        fine to draw, the space between them is filled in.
      </p>
    </div>
  );
}
