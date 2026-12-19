"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { interpolate, normalize, type QuadControl, type QuadState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: QuadState = {
  a: 1,
  h: 0,
  k: 0,
  showRoots: true,
  showAxis: true,
  showStandard: true,
  showFormula: false,
  showPair: false,
  d: 2,
};

export const quadratics: ConceptDefinition<QuadState, QuadControl> = {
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
export default function QuadraticsConcept() {
  return <ConceptPlayground definition={quadratics} />;
}
