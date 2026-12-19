"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { Controls } from "./Controls";
import { challenges } from "./challenges";
import { interpolate, normalize, type LimitControl, type LimitState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: LimitState = {
  fn: "hole",
  x: 0.5,
  eps: 0.5,
  showTable: true,
  showEpsDelta: false,
};

export const limits: ConceptDefinition<LimitState, LimitControl> = {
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
export default function LimitsConcept() {
  return <ConceptPlayground definition={limits} />;
}
