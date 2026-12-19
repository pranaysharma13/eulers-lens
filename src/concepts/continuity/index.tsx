"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { Controls } from "./Controls";
import { challenges } from "./challenges";
import { STORY_TEMPS, interpolate, normalize, penEnd, type ContControl, type ContState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: ContState = {
  mode: "graph",
  fn: "hole",
  pen: penEnd("hole"),
  patchOn: false,
  patch: 1,
  lo: 1,
  hi: 2,
  temps: STORY_TEMPS,
};

export const continuity: ConceptDefinition<ContState, ContControl> = {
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
export default function ContinuityConcept() {
  return <ConceptPlayground definition={continuity} />;
}
