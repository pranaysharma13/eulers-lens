"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { interpolate, normalize, type DetControl, type DetState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: DetState = {
  a: 2,
  b: 1,
  c: 0.5,
  d: 1.5,
  shape: "triangle",
  showGrid: true,
  showUnitSquare: true,
  showOrientation: true,
  showBox: false,
  snap: true,
};

export const determinant: ConceptDefinition<DetState, DetControl> = {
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
export default function DeterminantConcept() {
  return <ConceptPlayground definition={determinant} />;
}
