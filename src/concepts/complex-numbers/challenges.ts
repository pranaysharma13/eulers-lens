import { mul, same } from "@/lib/math/complex";
import type { Challenge } from "@/lib/concepts/types";
import type { ComplexState } from "./math";

export const challenges: readonly Challenge<ComplexState>[] = [
  {
    id: "make-five",
    // z = 5/(2 + i) = 2 − i.
    prompt: "Choose Multiply and set w = 2 + i. Which z makes w·z exactly 5?",
    check: (s) => s.op === "mul" && same(s.w, [2, 1]) && same(mul(s.z, s.w), [5, 0]),
  },
  {
    id: "length-five",
    // 3 + 4i and the seven others with parts ±3 and ±4. In halves: (2a)² + (2b)² = 100.
    prompt: "Find a z that is exactly 5 long and lies on neither axis.",
    check: ({ z: [a, b] }) => a !== 0 && b !== 0 && (2 * a) ** 2 + (2 * b) ** 2 === 100,
  },
  {
    id: "square-root",
    // 2 − 2i and −2 + 2i.
    prompt: "Choose Powers of z and find a z with z² = −8i.",
    check: (s) => s.op === "pow" && s.n >= 2 && same(mul(s.z, s.z), [0, -8]),
  },
];
