/** slug → client component. Only the concept page imports this. */
import type { ComponentType } from "react";
import DerivativeConcept from "@/concepts/derivative";
import MatrixTransformationConcept from "@/concepts/matrix-transformation";
import type { RegisteredSlug } from "./registry";

// Typed by RegisteredSlug: a missing or extra entry fails the TypeScript build.
export const CONCEPT_COMPONENTS: Record<RegisteredSlug, ComponentType> = {
  derivative: DerivativeConcept,
  "matrix-transformation": MatrixTransformationConcept,
};
