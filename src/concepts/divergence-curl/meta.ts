import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "divergence-curl",
  title: "Divergence and curl: spreading and spinning",
  level: "multivariable",
  order: 8,
  intuition: "Near every point, a flow can do two things to what floats in it: spread it out, which is divergence, and make it spin, which is curl.",
  summary: "Drop paddle wheels and patches of dye into a stream, a whirlpool, a spring and a bathtub drain. Some turn while they drift dead straight, and others circle without turning.",
  hook: "A stream flows dead straight, fastest in the middle and slower near the banks. Does a tiny paddle wheel that drifts along off-center turn?",
  prerequisites: ["vector-fields"],
  next: ["greens-theorem"],
  tags: ["multivariable calculus", "vector field", "divergence", "curl", "rotation", "circulation", "paddle wheel", "flow", "vortex", "source", "incompressible", "fluid"],
} as const satisfies ConceptMeta;
