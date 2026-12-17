"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { Controls } from "./Controls";
import { interpolate, normalize, type VectorsControl, type VectorsState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: VectorsState = {
  u: [2, 1],
  v: [-1, 2],
  c: 1.5,
  s: 1,
  t: 1,
  target: [2.5, 3],
  showComponents: false,
  showScaled: false,
  showSum: true,
  showCombo: false,
  showSpan: false,
  snap: false,
};

export const vectors: ConceptDefinition<VectorsState, VectorsControl> = {
  meta,
  initialState,
  normalize,
  interpolate,
  Visual,
  Controls,
  Readouts,
  steps,
  Sandbox,
};

/** Client entry: wraps the typed definition, so the registry never needs `any`. */
export default function VectorsConcept() {
  return <ConceptPlayground definition={vectors} />;
}
