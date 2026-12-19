"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { Controls } from "./Controls";
import { challenges } from "./challenges";
import { interpolate, normalize, type DerivControl, type DerivKey, type DerivState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: DerivState = {
  fn: "square",
  a: 1,
  h: 1,
  showSecant: true,
  showTangent: true,
  showTriangle: true,
  showTrace: false,
  traceLo: 1,
  traceHi: 1,
};

export const derivative: ConceptDefinition<DerivState, DerivControl, DerivKey> = {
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
export default function DerivativeConcept() {
  return <ConceptPlayground definition={derivative} />;
}
