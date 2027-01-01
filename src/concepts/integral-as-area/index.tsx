"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { Controls } from "./Controls";
import { challenges } from "./challenges";
import { interpolate, normalize, type IntegralControl, type IntegralState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: IntegralState = {
  fn: "square",
  a: 0,
  b: 2,
  n: 8,
  rule: "mid",
  showRects: true,
  showExact: true,
  showBox: false,
  showGap: false,
  slide: 1,
  showLevel: false,
};

export const integralAsArea: ConceptDefinition<IntegralState, IntegralControl> = {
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
export default function IntegralAsAreaConcept() {
  return <ConceptPlayground definition={integralAsArea} />;
}
