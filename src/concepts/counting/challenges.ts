import type { Challenge } from "@/lib/concepts/types";
import { entry, type CountState } from "./math";

// Exact checks on whole numbers in Pascal's triangle.
const at = (s: CountState) => (s.view === "triangle" ? entry(s.n, s.k) : null);

export const challenges: readonly Challenge<CountState>[] = [
  {
    id: "ten",
    // 5 choose 2 or 5 choose 3. The other two tens, 10 choose 1 and 10 choose 9, are next to the edge.
    prompt: "In Pascal’s triangle, select a 10 that isn’t next to the 1s at the edge.",
    check: (s) => at(s) === 10 && s.k !== 1 && s.k !== s.n - 1,
  },
  {
    id: "over-100",
    // Row 9: 126, at k = 4 and k = 5. The biggest number in row 8 is 70.
    prompt: "Find the first row with a number over 100, and select that number.",
    check: (s) => s.n === 9 && (at(s) ?? 0) > 100,
  },
  {
    id: "twins",
    // The two middle numbers of an odd row, for example 10 and 10 in row 5.
    prompt: "Select a number whose right-hand neighbor is exactly the same.",
    check: (s) => at(s) !== null && s.k < s.n && entry(s.n, s.k + 1) === at(s),
  },
];
