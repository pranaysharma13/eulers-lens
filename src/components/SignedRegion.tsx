"use client";

import { Polygon, Text } from "mafs";
import { signPieces } from "@/lib/math/functions";
import { cssVar } from "@/lib/palette";

type Pt = [number, number];

/** The region between the curve and the x-axis over [lo, hi], as a polygon. */
function regionPoints(f: (x: number) => number, lo: number, hi: number, samples = 64): Pt[] {
  const top: Pt[] = [];
  for (let i = 0; i <= samples; i++) {
    const x = lo + ((hi - lo) * i) / samples;
    top.push([x, f(x)]);
  }
  return [[lo, 0], ...top, [hi, 0]];
}

/**
 * Signed area: pieces above the axis are solid with a "+" label; pieces below are lighter,
 * dashed and labelled "−" (never color alone).
 */
export function SignedRegion({ f, a, b, viewWidth }: { f: (x: number) => number; a: number; b: number; viewWidth: number }) {
  return (
    <>
      {signPieces(f, a, b).map((p) => {
        const mid = (p.lo + p.hi) / 2;
        const positive = p.sign > 0;
        return (
          <g key={`${p.lo}-${p.hi}`}>
            <Polygon
              points={regionPoints(f, p.lo, p.hi)}
              color={cssVar("area")}
              fillOpacity={positive ? 0.3 : 0.14}
              weight={positive ? 2 : 1.5}
              strokeStyle={positive ? "solid" : "dashed"}
            />
            {p.hi - p.lo >= 0.07 * viewWidth && (
              <Text x={mid} y={f(mid) / 2} color={cssVar("area")} size={20}>
                {positive ? "+" : "−"}
              </Text>
            )}
          </g>
        );
      })}
    </>
  );
}

