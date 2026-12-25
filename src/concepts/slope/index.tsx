"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { interpolate, normalize, type SlopeControl, type SlopeState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: SlopeState = {
  mode: "points",
  p1: [-1, -1],
  p2: [3, 2],
  m: 1,
  b: 0,
  fine: false,
  showTriangle: true,
  showEquation: true,
  other: null,
};

export const slope: ConceptDefinition<SlopeState, SlopeControl> = {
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
export default function SlopeConcept() {
  return <ConceptPlayground definition={slope} />;
}
