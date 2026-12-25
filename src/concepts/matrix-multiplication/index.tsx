"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { PRESETS, interpolate, normalize, type MMControl, type MMState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: MMState = {
  A: PRESETS.find((p) => p.id === "turn")!.m,
  B: PRESETS.find((p) => p.id === "shear")!.m,
  swap: false,
  progress: 2,
  showSquare: true,
  showGhost: false,
  entry: "11",
};

export const matrixMultiplication: ConceptDefinition<MMState, MMControl> = {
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
export default function MatrixMultiplicationConcept() {
  return <ConceptPlayground definition={matrixMultiplication} />;
}
