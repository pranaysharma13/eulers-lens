"use client";

import { cssVar } from "@/lib/palette";
import { outlines, sample, type Height, type Rect } from "@/lib/surface";
import { path, stroke, type Place, type Px } from "./kit";

/** A piece of a flat plane over a surface. Where the plane lies above the surface it is in front of it, elsewhere only its dashed edge shows. */
export function PlanePatch({ plane, f, rect, at, tolerance, testId }: { plane: Height; f: Height; rect: Rect; at: Place; tolerance: number; testId?: string }) {
  const on = (x: number, y: number): Px => at(x, y, plane(x, y));
  const whole = path([on(rect.x0, rect.y0), on(rect.x1, rect.y0), on(rect.x1, rect.y1), on(rect.x0, rect.y1)], true);
  const above = outlines(sample((x, y) => plane(x, y) - f(x, y), rect, 24), -tolerance).map((loop) => path(loop.map(([x, y]) => on(x, y)), true)).join("");
  return (
    <>
      <path d={whole} style={{ ...stroke("vector", 1.5, "3 4"), strokeOpacity: 0.7 }} />
      <path d={above} style={{ fill: cssVar("vector"), fillOpacity: 0.3, stroke: cssVar("vector"), strokeWidth: 1.75, strokeLinejoin: "round" }} data-testid={testId} />
    </>
  );
}
