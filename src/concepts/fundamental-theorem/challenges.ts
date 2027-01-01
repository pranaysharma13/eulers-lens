import type { Challenge } from "@/lib/concepts/types";
import type { FtcState } from "./math";

// x and a are dragged on the 0.01 grid, so the checks compare whole hundredths.
const hundredths = (v: number) => Math.round(v * 100);

export const challenges: readonly Challenge<FtcState>[] = [
  {
    id: "lowest-area",
    // A(x) = x³/3 − x from a = 0: A′ = x² − 1 is negative on (0, 1) and positive after, so the lowest A is at x = 1.
    prompt: "On x² − 1 with the start at a = 0, put x where the area A(x) is lowest.",
    check: (s) => s.fn === "squareMinusOne" && hundredths(s.a) === 0 && hundredths(s.x) === 100,
  },
  {
    id: "through-the-point",
    // F(−1) + C = −1/3 + C, which is 2/3 exactly when C = 1.
    prompt: "On x², switch on “+ C” and choose C so that the curve goes through the marked point (−1, 2/3).",
    check: (s) => s.fn === "square" && s.showStack && s.C === 1,
  },
  {
    id: "seven-thirds",
    // A = (x³ − a³)/3 = 7/3 exactly when x³ − a³ = 7; in hundredths X³ − A³ = 7 000 000 (e.g. a = 1, x = 2).
    prompt: "On x², choose a and x so the area A is exactly 7/3.",
    check: (s) => {
      if (s.fn !== "square") return false;
      const A = hundredths(s.a);
      const X = hundredths(s.x);
      return X ** 3 - A ** 3 === 7_000_000;
    },
  },
];
