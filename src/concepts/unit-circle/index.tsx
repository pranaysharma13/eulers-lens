"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { challenges } from "./challenges";
import { Controls } from "./Controls";
import { interpolate, normalize, type UCControl, type UCState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: UCState = {
  deg: 30,
  sweep: false,
  traced: 0,
  snap15: false,
  showTriangle: true,
  showTan: false,
  showWave: false,
  showRadian: false,
  showMirror: false,
  units: "deg",
};

export const unitCircle: ConceptDefinition<UCState, UCControl> = {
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
export default function UnitCircleConcept() {
  return <ConceptPlayground definition={unitCircle} />;
}
