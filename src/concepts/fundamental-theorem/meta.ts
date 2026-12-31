import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "fundamental-theorem",
  title: "The fundamental theorem of calculus",
  level: "calculus",
  order: 9,
  intuition:
    "If A(x) is the area under f from a fixed start up to x, then the rate at which that area grows is exactly f(x).",
  summary:
    "Sweep x and watch the area A(x) grow: its slope is always f(x), which is why antiderivatives compute areas.",
  hook: "A vertical line slides right, sweeping up the area under the curve of x squared as it goes. At the moment it passes x = 1.5, how fast is the swept area growing?",
  // Two stacked panels can't fit half a phone screen, so phones use the one-card stepper.
  phoneStory: "stepper",
  prerequisites: ["derivative", "integral-as-area", "mean-value-theorem"],
  next: ["substitution-and-parts", "slope-fields"],
  tags: ["calculus", "fundamental theorem", "FTC", "antiderivative", "accumulation", "integral", "derivative", "area"],
} as const satisfies ConceptMeta;
