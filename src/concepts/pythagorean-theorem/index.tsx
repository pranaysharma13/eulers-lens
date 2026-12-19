"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { interpolate, normalize, type PyControl, type PyState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: PyState = {
  mode: "triangle",
  a: 3,
  b: 4,
  C: 90,
  t: 0,
  p: [1, 1],
  q: [4, 3],
  showSquares: true,
  showUnits: true,
};

export const pythagoreanTheorem: ConceptDefinition<PyState, PyControl> = {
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
export default function PythagoreanTheoremConcept() {
  return <ConceptPlayground definition={pythagoreanTheorem} />;
}
