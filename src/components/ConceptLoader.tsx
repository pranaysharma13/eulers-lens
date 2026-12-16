"use client";

import { CONCEPT_COMPONENTS } from "@/lib/concepts/components";
import type { RegisteredSlug } from "@/lib/concepts/registry";

/** Renders one concept by slug. The server page passes only the slug (a string). */
export function ConceptLoader({ slug }: { slug: RegisteredSlug }) {
  const Concept = CONCEPT_COMPONENTS[slug];
  return <Concept />;
}
