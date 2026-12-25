"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { interpolate, normalize, type DotControl, type DotState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

// Explore starts away from the story's arrows: (3, 1) and (1, 2) would already meet the
// "shadow as long as v" challenge (u·v = 5 = |v|²). Here u·v = 9, |v|² = 10, and cos θ = 9/√130 is not special.
const initialState: DotState = {
  u: [2, 3],
  v: [3, 1],
  same: false,
  showProjection: true,
  showAngle: true,
  snap: true,
};

export const dotProduct: ConceptDefinition<DotState, DotControl> = {
  meta,
  initialState,
  normalize,
  interpolate,
  Visual,
  Controls,
  Readouts,
  steps,
  Sandbox,
  challenges,
};

/** Client entry: wraps the typed definition, so the registry never needs `any`. */
export default function DotProductConcept() {
  return <ConceptPlayground definition={dotProduct} />;
}
