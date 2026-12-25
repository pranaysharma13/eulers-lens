"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { interpolate, normalize, type CoordControl, type CoordState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps, TARGET } from "./steps";
import { Visual } from "./Visual";

const initialState: CoordState = {
  p: [3, 2],
  q: [-2, 1],
  target: TARGET,
  fine: false,
  showGuides: true,
  showQuadrants: true,
  showReflections: false,
  showQ: false,
  showMidpoint: false,
  showTarget: false,
};

export const coordinatePlane: ConceptDefinition<CoordState, CoordControl> = {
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
export default function CoordinatePlaneConcept() {
  return <ConceptPlayground definition={coordinatePlane} />;
}
