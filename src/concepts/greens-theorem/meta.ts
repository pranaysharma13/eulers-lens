import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "greens-theorem",
  title: "Green's theorem: the area from a walk around it",
  level: "multivariable",
  order: 9,
  intuition: "Add up a field along a closed walk, and you know how much curl lies inside, without ever going in.",
  summary: "Walk once around a field with five corners and read off its exact area. Cut it into small laps that cancel, move the point you measure from, and trace the edge with a machine that measures area.",
  hook: "You walk once around a field with five straight sides and note only where its corners are. Can you work out its exact area without ever stepping inside?",
  prerequisites: ["divergence-curl", "double-integrals"],
  next: [],
  tags: ["multivariable calculus", "green's theorem", "circulation", "curl", "area", "shoelace formula", "polygon", "surveying", "planimeter", "line integral", "double integral", "boundary", "stokes"],
} as const satisfies ConceptMeta;
