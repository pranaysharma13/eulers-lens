import type { Challenge } from "@/lib/concepts/types";
import type { NegState } from "./math";

// a and b are whole numbers from −10 to 10, so every check is exact.
export const challenges: readonly Challenge<NegState>[] = [
  {
    id: "gap-of-seven",
    // −1 and −8, −2 and −9, −3 and −10.
    prompt: "Find two negative numbers a and b with a − b = 7.",
    check: ({ a, b }) => a < 0 && b < 0 && a - b === 7,
  },
  {
    id: "sum-and-product",
    // 2 and −4, in either order.
    prompt: "Find a and b with a + b = −2 and a × b = −8.",
    check: ({ a, b }) => a + b === -2 && a * b === -8,
  },
  {
    id: "positive-product",
    // Both negative: −1 and −4, or −2 and −3.
    prompt: "Find a and b whose product is positive, although a + b = −5.",
    check: ({ a, b }) => a * b > 0 && a + b === -5,
  },
];
