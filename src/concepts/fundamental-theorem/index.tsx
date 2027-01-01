"use client";

import { ConceptPlayground } from "@/components/ConceptPlayground";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { Controls } from "./Controls";
import { challenges } from "./challenges";
import { interpolate, normalize, type FtcControl, type FtcKey, type FtcState } from "./math";
import { meta } from "./meta";
import { Readouts } from "./Readouts";
import { Sandbox } from "./Sandbox";
import { steps } from "./steps";
import { Visual } from "./Visual";

const initialState: FtcState = {
  fn: "square",
  a: 0,
  x: 1.5,
  dx: 0.25,
  showStrip: true,
  showTangent: true,
  showTrace: false,
  showStack: false,
  C: 0,
  traceLo: 1.5,
  traceHi: 1.5,
};

export const fundamentalTheorem: ConceptDefinition<FtcState, FtcControl, FtcKey> = {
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
export default function FundamentalTheoremConcept() {
  return <ConceptPlayground definition={fundamentalTheorem} />;
}
