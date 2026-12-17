"use client";

import { Line } from "mafs";
import { add, norm, scale, type Vec } from "@/lib/math/linear2d";
import { cssVar, type PaletteName } from "@/lib/palette";

const K = Array.from({ length: 21 }, (_, i) => i - 10);

/**
 * The image of the integer grid under the matrix with columns c1 and c2 (or the grid of
 * combinations s·c1 + t·c2 for whole s, t). The line x = k maps to k·c1 + s·c2, and the
 * line y = k maps to s·c1 + k·c2. A zero column draws no lines in its family.
 */
export function TransformedGrid({
  c1,
  c2,
  color = "grid",
  opacity = 0.6,
}: {
  c1: Vec;
  c2: Vec;
  color?: PaletteName;
  opacity?: number;
}) {
  const tiny = 1e-9;
  return (
    <>
      {norm(c2) > tiny &&
        K.map((k) => (
          <Line.ThroughPoints
            key={`v${k}`}
            point1={scale(k, c1)}
            point2={add(scale(k, c1), c2)}
            color={cssVar(color)}
            weight={k === 0 ? 2.5 : 1.25}
            opacity={k === 0 ? Math.min(1, opacity * 1.5) : opacity}
          />
        ))}
      {norm(c1) > tiny &&
        K.map((k) => (
          <Line.ThroughPoints
            key={`h${k}`}
            point1={scale(k, c2)}
            point2={add(scale(k, c2), c1)}
            color={cssVar(color)}
            weight={k === 0 ? 2.5 : 1.25}
            opacity={k === 0 ? Math.min(1, opacity * 1.5) : opacity}
          />
        ))}
    </>
  );
}
