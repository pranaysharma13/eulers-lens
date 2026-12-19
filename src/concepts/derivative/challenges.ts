import type { Challenge } from "@/lib/concepts/types";
import type { DerivState } from "./math";

// Exact checks: a is on the 0.01 grid and h on the 0.01 grid or ±0.001 (see normalize), so
// working in thousandths as integers avoids floating-point noise.
const milli = (x: number) => Math.round(x * 1000);

export const challenges: readonly Challenge<DerivState>[] = [
  {
    id: "flat-secant",
    // Secant slope on x² is ((a + h)² − a²)/h = 2a + h, so it is 0 exactly when h = −2a (a ≠ 0).
    prompt: "On f(x) = x², tilt the secant until it is perfectly flat: secant slope exactly 0.",
    check: (s) => s.fn === "square" && 2 * milli(s.a) + milli(s.h) === 0,
  },
  {
    id: "flat-tangent",
    // f′(a) = 3a² − 3 = 0 exactly at a = ±1.
    prompt: "On f(x) = x³ − 3x, find a point where the tangent is horizontal.",
    check: (s) => s.fn === "cubic" && Math.abs(milli(s.a)) === 1000,
  },
  {
    id: "above-but-falling",
    // sin a > 0 and cos a < 0 exactly when π/2 < a < π (within the allowed a-range). Neither
    // boundary is on the 0.01 grid, so the strict sign tests are exact.
    prompt: "On f(x) = sin x, find a point where the curve is above the x-axis but going down.",
    check: (s) => s.fn === "sin" && Math.sin(s.a) > 0 && Math.cos(s.a) < 0,
  },
];
