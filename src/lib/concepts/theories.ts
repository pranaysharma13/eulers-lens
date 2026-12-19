/**
 * slug → Theory (server only). The concept page imports this; client code never does, so theory text
 * is prerendered into the HTML and never shipped in a client chunk. A concept without an entry shows
 * no Theory section, so concepts can be retrofitted one at a time.
 */
import "server-only";
import { theory as derivative } from "@/concepts/derivative/theory";
import { theory as pythagoreanTheorem } from "@/concepts/pythagorean-theorem/theory";
import { theory as quadratics } from "@/concepts/quadratics/theory";
import { theory as unitCircle } from "@/concepts/unit-circle/theory";
import type { RegisteredSlug } from "./registry";
import type { ConceptTheory } from "./types";

export const THEORIES: Partial<Record<RegisteredSlug, ConceptTheory<unknown>>> = {
  derivative,

  // Phase 3b
  quadratics,
  "pythagorean-theorem": pythagoreanTheorem,
  "unit-circle": unitCircle,
};
