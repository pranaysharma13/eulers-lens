import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "vector-fields",
  title: "Vector fields: does the route matter?",
  level: "multivariable",
  order: 7,
  intuition: "A vector field puts an arrow at every point, and along a route you add up how much the arrows go your way.",
  summary: "Steer toy boats through a whirlpool and add up how much the water helps. On a hill every route gives the same total. In a whirlpool it depends on the way you take.",
  hook: "Two boats cross a whirlpool, one around the north half and one around the south half, and the water is equally fast on both routes. Does it help them equally?",
  prerequisites: ["vectors", "dot-product", "gradient", "slope-fields"],
  next: ["divergence-curl"],
  tags: ["multivariable calculus", "vector field", "line integral", "work", "path independence", "conservative field", "potential", "whirlpool", "flow line", "gradient field", "force", "circulation"],
} as const satisfies ConceptMeta;
