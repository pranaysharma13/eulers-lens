"use client";

import type { ReactNode } from "react";
import { cssVar } from "@/lib/palette";
import type { Camera } from "@/lib/project3d";
import { SIDES, facing, sideEdge, type Surface } from "@/lib/surface";
import { PAPER, path, type Place } from "./kit";

interface Surface3DProps {
  surface: Surface;
  /** Where a point (x, y, z) goes on the screen. */
  at: Place;
  camera: Camera;
  /** Height of the underside. Sides that face the camera are drawn as walls down to here. */
  base?: number;
  /** Something flat at height h, such as a lake: painted between the layers below and above it, so the land hides it correctly. */
  sheet?: { h: number; node: ReactNode };
  testId?: string;
}

/** A surface as a block of land, or as a contour map when it is seen straight from above. See lib/surface.ts for the method. */
export function Surface3D({ surface, at, camera, base, sheet, testId }: Surface3DProps) {
  const { layers, lines } = surface;
  // On the map the shading steps back behind the contour lines.
  const thin = 1 - 0.55 * Math.min(1, Math.max(0, (camera.pitch - 60) / 30));
  const shade = (k: number) => `color-mix(in srgb, ${cssVar("curve")} ${((20 - k * 13) * thin).toFixed(1)}%, ${PAPER})`;
  const back = camera.pitch >= 90 ? [] : SIDES.filter((s) => !facing(s, camera));
  const front = base === undefined ? [] : SIDES.filter((s) => facing(s, camera));

  const items: { h: number; order: number; node: ReactNode }[] = [];
  layers.forEach((l, i) => {
    const d = l.outlines.map((loop) => path(loop.map(([x, y]) => at(x, y, l.h)), true)).join("");
    // On the sides turned away from you, the land between two layers would show as a jagged edge.
    const rim = back.flatMap((s) => l.strips[s].map((run) => path(run.map(([x, y, z]) => at(x, y, z)), true))).join("");
    const fill = shade(l.k);
    items.push({
      h: l.h,
      order: 0,
      node: (
        <g key={`a${i}`}>
          {rim && <path d={rim} style={{ fill, stroke: fill, strokeWidth: 0.6 }} />}
          <path d={d} style={{ fill, fillRule: "evenodd", stroke: fill, strokeWidth: 0.5 }} />
        </g>
      ),
    });
  });
  // One layer up, so that the next layer's edge doesn't cover half the width of a line close to it.
  const up = back.length === 0 ? surface.hi - surface.lo : layers.length > 1 ? layers[1].h - layers[0].h : 0;
  for (const { h, runs } of lines) {
    items.push({
      h: h + up,
      order: 1,
      node: <path key={`l${h}`} d={runs.map((run) => path(run.map(([x, y]) => at(x, y, h)))).join("")} style={{ fill: "none", stroke: cssVar("curve"), strokeWidth: 1.4, strokeLinejoin: "round" }} data-contour={h} />,
    });
  }
  if (sheet) items.push({ h: sheet.h, order: 2, node: <g key="sheet">{sheet.node}</g> });
  items.sort((a, b) => a.h - b.h || a.order - b.order);

  const wall = `color-mix(in srgb, ${cssVar("curve")} 30%, ${PAPER})`;
  return (
    <g data-testid={testId} data-yaw={camera.yaw.toFixed(2)} data-pitch={camera.pitch.toFixed(2)}>
      {items.map((it) => it.node)}
      {front.map((s) => {
        // Only where there is land above the underside.
        const edge = sideEdge(surface, s).map(([x, y, z]) => [x, y, Math.max(z, base!)] as const);
        if (edge.every(([, , z]) => z <= base! + 1e-9)) return null;
        const [a, b] = [edge[0], edge[edge.length - 1]];
        return <path key={s} d={path([...edge.map(([x, y, z]) => at(x, y, z)), at(b[0], b[1], base!), at(a[0], a[1], base!)], true)} style={{ fill: wall, stroke: cssVar("curve"), strokeWidth: 1, strokeLinejoin: "round" }} />;
      })}
    </g>
  );
}
