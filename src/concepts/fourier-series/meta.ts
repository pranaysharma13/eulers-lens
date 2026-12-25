import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "fourier-series",
  title: "Fourier series: building waves from sine waves",
  level: "advanced",
  order: 3,
  intuition: "Add enough smooth sine waves in the right amounts, and they draw shapes that don't look smooth at all.",
  summary: "Build a square wave out of sine waves, meet the bump that never goes away, and find out how much of each sine wave a shape contains.",
  hook: "A signal jumps back and forth between −1 and 1 and stays flat in between. Sine waves have no jumps and no corners. Can you build the signal by adding up sine waves?",
  prerequisites: ["sine-waves", "integral-as-area", "dot-product"],
  next: [],
  tags: ["fourier", "fourier series", "square wave", "sawtooth", "triangle wave", "harmonics", "overshoot", "gibbs phenomenon", "orthogonal functions", "frequency", "signal", "pi/4"],
} as const satisfies ConceptMeta;
