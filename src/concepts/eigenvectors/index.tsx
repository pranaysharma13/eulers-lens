"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { interpolate, normalize, type EigenControl, type EigenState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: EigenState = {
  a: 3,
  b: 1,
  c: 0,
  d: 2,
  theta: Math.PI / 6,
  sweeping: false,
  showGrid: false,
  showLine: true,
  showEigenLines: true,
  magnet: true,
  snap: false,
};

export const eigenvectors: ConceptDefinition<EigenState, EigenControl> = {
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
export default function EigenvectorsConcept() {
  return <ConceptPlayground definition={eigenvectors} />;
}
