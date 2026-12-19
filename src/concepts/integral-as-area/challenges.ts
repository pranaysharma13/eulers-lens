import type { Challenge } from "@/lib/concepts/types";
import { riemannSum, type IntegralState } from "./math";

// Bounds are dragged on the 0.01 grid and n is a whole number, so the checks compare exact grid values.
const onSquare02 = (s: IntegralState) => s.fn === "square" && s.a === 0 && s.b === 2;

export const challenges: readonly Challenge<IntegralState>[] = [
  {
    id: "four-close",
    // With n = 4: left 1.75, right 3.75, midpoint 2.625; only the midpoint is within 0.05 of 8/3 (it is 1/24 off).
    prompt: "On x² over [0, 2], use only 4 rectangles and get within 0.05 of 8/3.",
    check: (s) => onSquare02(s) && s.n === 4 && Math.abs(riemannSum(s.fn, s.a, s.b, s.n, s.rule) - 8 / 3) < 0.05,
  },
  {
    id: "smallest-left-n",
    // Left sum error = 4/n − 4/(3n²): 0.10171… at n = 39 and 0.09917 at n = 40, and it falls as n grows.
    prompt: "On x² over [0, 2], find the smallest n for which the left sum is within 0.1 of 8/3.",
    check: (s) => onSquare02(s) && s.rule === "left" && s.n === 40,
  },
  {
    id: "signed-zero",
    // ∫ₐᵇ (x² − 1) dx = (b − a)(a² + ab + b² − 3)/3, so for a < b it is 0 exactly when a² + ab + b² = 3.
    // In hundredths (A = 100a, B = 100b, whole numbers): A² + AB + B² = 30000, e.g. [−2, 1] or [−1, 2].
    prompt: "On x² − 1, drag a and b so the parts above and below the axis cancel: signed area exactly 0.",
    check: (s) => {
      if (s.fn !== "squareMinusOne") return false;
      const A = Math.round(s.a * 100);
      const B = Math.round(s.b * 100);
      return A * A + A * B + B * B === 30000;
    },
  },
];
