import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "complex-numbers",
  title: "Complex numbers: turning with arithmetic",
  level: "advanced",
  order: 1,
  intuition: "Give every point of the plane a number, and multiplying becomes turning and stretching.",
  summary: "Add and multiply points of the plane, meet the number i that turns by a quarter, and watch 1 + i spiral its way to 16.",
  hook: "Turn the point (3, 1) a quarter turn counterclockwise around the origin, then turn it again. Where does it land, and can a single number do the turning?",
  prerequisites: ["unit-circle", "vectors"],
  next: ["eulers-formula"],
  tags: ["complex numbers", "imaginary", "i", "complex plane", "argand diagram", "modulus", "argument", "polar form", "conjugate", "rotation"],
} as const satisfies ConceptMeta;
