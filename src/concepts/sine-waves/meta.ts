import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "sine-waves",
  title: "Sine waves: height, speed and timing",
  level: "geometry-trig",
  order: 5,
  intuition: "Watch only the height of a point on a turning wheel, and it draws a sine wave.",
  summary: "Ride a Ferris wheel, draw your height over time, then change how tall, how fast and how late the wave is, and add two waves together.",
  hook: "A Ferris wheel is 40 m across, its center is 25 m above the ground, and it turns once every 8 minutes. How high is your car 1 minute after it leaves the bottom?",
  prerequisites: ["unit-circle", "functions", "graph-transformations"],
  next: ["complex-numbers", "fourier-series"],
  tags: ["trigonometry", "sine wave", "cosine", "amplitude", "period", "frequency", "phase", "phase shift", "beats", "superposition", "oscillation"],
} as const satisfies ConceptMeta;
