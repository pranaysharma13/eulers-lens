"use client";

import type { CSSProperties, ReactNode } from "react";
import { cssVar } from "@/lib/palette";
import type { Camera, Vec3 } from "@/lib/project3d";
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
  /** Lines that lie on the surface, such as a cut. Where the land hides them, only a faint dotted line is left. */
  curves?: readonly { id: string; pts: readonly Vec3[]; style: CSSProperties }[];
  testId?: string;
}

/** A surface as a block of land, or as a contour map when it is seen straight from above. See lib/surface.ts for the method. */
export function Surface3D({ surface, at, camera, base, sheet, curves = [], testId }: Surface3DProps) {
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
  // A line on the surface is painted piece by piece, each piece right after the layers it lies on.
  const size = (surface.hi - surface.lo) / layers.length || 1;
  for (const c of curves) {
    let run: Vec3[] = [];
    let level = NaN;
    const flush = () => {
      if (run.length > 1) items.push({ h: surface.lo + level * size + up, order: 3, node: <path key={`${c.id}${items.length}`} d={path(run.map(([x, y, z]) => at(x, y, z)))} style={{ fill: "none", strokeLinecap: "round", strokeLinejoin: "round", ...c.style }} /> });
    };
    c.pts.forEach((p, i) => {
      if (i === 0) return;
      const k = Math.ceil((Math.max(p[2], c.pts[i - 1][2]) - surface.lo) / size);
      if (k !== level) {
        flush();
        run = [c.pts[i - 1]];
        level = k;
      }
      run.push(p);
    });
    flush();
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
      {back.length > 0 &&
        curves.map((c) => <path key={c.id} d={path(c.pts.map(([x, y, z]) => at(x, y, z)))} style={{ ...c.style, fill: "none", strokeWidth: 1.5, strokeDasharray: "1 5", strokeLinecap: "round", strokeOpacity: 0.8 }} data-curve={c.id} />)}
    </g>
  );
}
