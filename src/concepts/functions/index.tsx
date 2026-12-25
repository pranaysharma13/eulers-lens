"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { interpolate, normalize, type FnControl, type FnState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: FnState = {
  fn: "linear",
  x: 1,
  traceLo: 1,
  traceHi: 1,
  showTrace: true,
  showGraph: false,
  showVLine: false,
  showTwin: false,
};

export const functionsConcept: ConceptDefinition<FnState, FnControl> = {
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
export default function FunctionsConcept() {
  return <ConceptPlayground definition={functionsConcept} />;
}
