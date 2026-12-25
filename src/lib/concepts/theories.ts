/**
 * slug → Theory (server only). The concept page imports this; client code never does, so theory text
 * is prerendered into the HTML and never shipped in a client chunk. A concept without an entry shows
 * no Theory section, so concepts can be retrofitted one at a time.
 */
import "server-only";
import { theory as continuity } from "@/concepts/continuity/theory";
import { theory as coordinatePlane } from "@/concepts/coordinate-plane/theory";
import { theory as derivative } from "@/concepts/derivative/theory";
import { theory as dotProduct } from "@/concepts/dot-product/theory";
import { theory as functions } from "@/concepts/functions/theory";
import { theory as fundamentalTheorem } from "@/concepts/fundamental-theorem/theory";
import { theory as integralAsArea } from "@/concepts/integral-as-area/theory";
import { theory as limits } from "@/concepts/limits/theory";
import { theory as matrixMultiplication } from "@/concepts/matrix-multiplication/theory";
import { theory as pythagoreanTheorem } from "@/concepts/pythagorean-theorem/theory";
import { theory as quadratics } from "@/concepts/quadratics/theory";
import { theory as slope } from "@/concepts/slope/theory";
import { theory as unitCircle } from "@/concepts/unit-circle/theory";
import type { RegisteredSlug } from "./registry";
import type { ConceptTheory } from "./types";

export const THEORIES: Partial<Record<RegisteredSlug, ConceptTheory<unknown>>> = {
  limits,
  continuity,
  derivative,
  "integral-as-area": integralAsArea,
  "fundamental-theorem": fundamentalTheorem,

  // Phase 3b
  quadratics,
  "pythagorean-theorem": pythagoreanTheorem,
  "unit-circle": unitCircle,

  // Phase 3c
  "dot-product": dotProduct,
  "matrix-multiplication": matrixMultiplication,

  // T3a
  "coordinate-plane": coordinatePlane,
  functions,
  slope,
};
