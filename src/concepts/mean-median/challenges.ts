import type { Challenge } from "@/lib/concepts/types";
import { isMirrored, meanOf, medianOf, sum, type MMState } from "./math";

// Exact checks: amounts are whole dollars, and means and medians are compared as reduced fractions.
const settled = (s: MMState) => s.share === 0;

export const challenges: readonly Challenge<MMState>[] = [
  {
    id: "equal-lopsided",
    // For example 10, 20, 30, 35, 55: both are 30, but 10 and 55 are not equally far from it.
    prompt: "Make the mean equal the median, with at least four different amounts and a picture that isn’t its own mirror image.",
    check: (s) => {
      const [m, d] = [meanOf(s.values), medianOf(s.values)];
      return settled(s) && m.num === d.num && m.den === d.den && new Set(s.values).size >= 4 && !isMirrored(s.values);
    },
  },
  {
    id: "two-more",
    // For example 10, 20, 30, 40, 60: mean 32, median 30.
    prompt: "Make the mean exactly $2 more than the median.",
    check: (s) => {
      const [m, d] = [meanOf(s.values), medianOf(s.values)];
      return settled(s) && m.num * d.den === (d.num + 2 * d.den) * m.den;
    },
  },
  {
    id: "same-mean",
    // For example 10, 20, 35, 40, 95. Moving money from one friend to another keeps the mean.
    prompt: "With five friends, keep the mean at exactly $40 but make the median something other than $30.",
    check: (s) => {
      const d = medianOf(s.values);
      return settled(s) && s.values.length === 5 && sum(s.values) === 200 && !(d.num === 30 && d.den === 1);
    },
  },
];
