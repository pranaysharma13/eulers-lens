"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { interpolate, normalize, type MatrixControl, type MatrixState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: MatrixState = {
  a: 2,
  b: -1,
  c: 1,
  d: 1,
  progress: 1,
  showTransformedGrid: true,
  showUnitSquare: true,
  showSample: true,
  snap: true,
  sample: [2, 1],
};

export const matrixTransformation: ConceptDefinition<MatrixState, MatrixControl> = {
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
export default function MatrixTransformationConcept() {
  return <ConceptPlayground definition={matrixTransformation} />;
}
