import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "counting",
  title: "Counting: arrangements and choices",
  level: "probability-stats",
  order: 4,
  intuition: "To count without listing, multiply the options at every step, then divide by how many times you counted the same thing.",
  summary: "Count outfits, bookshelves and pizzas without listing them, and see why choosing 3 of 8 is the same as leaving out 5.",
  hook: "A pizza shop has 8 toppings. How many different pizzas have exactly 3 toppings, and is that more or fewer than pizzas with exactly 5?",
  prerequisites: ["probability"],
  next: ["binomial"],
  tags: ["combinatorics", "permutations", "combinations", "factorial", "binomial coefficient", "pascal's triangle", "n choose k", "multiplication principle"],
} as const satisfies ConceptMeta;
