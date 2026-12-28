import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "slope-fields",
  title: "Slope fields: following the arrows of change",
  level: "advanced",
  order: 4,
  intuition: "If you know how fast something changes at every moment, you can follow the changes and see where it ends up.",
  summary: "Draw a small arrow for every possible slope, let a curve follow the arrows, and predict the temperature of a cup of tea, first by eye and then in small straight steps.",
  hook: "A cup of tea at 90 °C stands in a 20 °C room, and at every moment it cools at a rate of one tenth of the gap to the room per minute. How warm is it after 10 minutes?",
  prerequisites: ["derivative", "fundamental-theorem", "exponential-growth"],
  next: ["gradient", "vector-fields"],
  tags: ["differential equation", "slope field", "direction field", "euler's method", "initial value", "newton's law of cooling", "exponential decay", "solution curve", "equilibrium", "ode"],
} as const satisfies ConceptMeta;
