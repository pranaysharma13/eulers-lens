import Link from "next/link";
import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { TRIOS, entry, namesOf, offOf, ordersOf, shownOn, type CountControl, type CountState } from "./math";

type Step = GuidedStep<CountState, CountControl, keyof CountState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<CountState>): CountState => ({
  view: "outfits",
  shirts: 3,
  trousers: 4,
  books: 4,
  block: 0,
  group: 0,
  on: [0, 1, 2],
  flip: 0,
  n: 8,
  k: 3,
  rows: 8,
  ...over,
});

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const steps: readonly Step[] = [
  {
    id: "outfits",
    title: "Three shirts, four trousers",
    body: (
      <p>
        You could list all the pizzas, but let&rsquo;s start with something smaller. You have 3 shirts and 4 pairs of trousers. How many
        outfits is that? Pick a shirt, and each shirt goes with any of the 4 trousers. That is 4 + 4 + 4, or 3 × 4 = 12. Follow any path
        down the tree and you have one outfit. When the choices come one after another, you <em>multiply</em>.
      </p>
    ),
    instruction: "Change the number of shirts and trousers and watch the bottom row of the tree.",
    notice: (s) => (
      <span data-testid="notice-live">
        One more shirt adds a whole new branch, not one new outfit. Right now: {plural(s.shirts, "shirt")} × {s.trousers} trousers ={" "}
        {plural(s.shirts * s.trousers, "outfit")}.
      </span>
    ),
    enter: [{ to: base({}) }],
    controls: ["clothes"],
  },
  {
    id: "books",
    title: "Four books on a shelf",
    body: (
      <>
        <p>
          Now put 4 books in a row. Any of the 4 can go first. That book is used up, so only 3 are left for the second place, then 2, then
          1. The tree gets less bushy at every level, but the rule is the same: multiply.
        </p>
        <Formula display tex={(c) => `4! = 4 \\cdot 3 \\cdot 2 \\cdot 1 = ${c("area", "24")}`} />
        <p>The exclamation mark is read &ldquo;4 factorial&rdquo;: the number of orders of 4 different things.</p>
      </>
    ),
    instruction: "Take books away and bring them back.",
    notice: (s) => (
      <span data-testid="notice-live">
        The last book never has a choice, so the last two rows are equally long. Right now: {plural(s.books, "book")}, {plural([1, 1, 2, 6, 24][s.books], "order")}.
      </span>
    ),
    enter: [{ to: base({ view: "books" }) }],
    controls: ["books"],
  },
  {
    id: "picks",
    title: "Three toppings, one after another",
    body: (
      <p>
        Back to the pizza shop. You call out three different toppings: 8 options for the first, 7 for the second, 6 for the third. That
        is 8 × 7 × 6 = 336 ways to order, and here they are, one dot each. The top row starts with mushroom, the next with olive, and so
        on. So are there 336 pizzas? Look at the six bigger dots before you say yes.
      </p>
    ),
    instruction: "Press “Another pizza” and find its six dots.",
    notice: (s) => (
      <span data-testid="notice-live">
        The six bigger dots are six different orders, but the same pizza: {ordersOf(s.block).join(", ")}. The kitchen can&rsquo;t tell them apart.
      </span>
    ),
    enter: [{ to: base({ view: "picks" }) }],
    controls: ["block"],
  },
  {
    id: "group",
    title: "Every pizza was counted six times",
    body: (
      <>
        <p>
          Three toppings can be called out in 3! = 6 orders. That is true for every pizza, so the 336 dots gather into blocks of exactly
          six, with none left over. One block is one pizza, and there are 56 blocks.
        </p>
        <Formula display tex={(c) => `C(8, 3) = \\frac{8 \\cdot 7 \\cdot 6}{3 \\cdot 2 \\cdot 1} = \\frac{336}{6} = ${c("area", "56")}`} />
        <p>Read C(8, 3) as &ldquo;8 choose 3&rdquo;: the ways to choose 3 of 8 when order doesn&rsquo;t matter.</p>
      </>
    ),
    instruction: "Send the dots back to their rows and gather them again.",
    notice: (s) => (
      <span data-testid="notice-live">
        {s.group === 1 ? "Now every pizza has its own block of 6: 56 × 6 = 336." : s.group === 0 ? "In rows, the six orders of one pizza are scattered: 8 × 42 = 336." : "The dots are on the move, and no dot is added or lost."}{" "}
        Outlined: {namesOf(TRIOS[s.block])}.
      </span>
    ),
    enter: [{ to: base({ view: "picks" }), holdMs: 600 }, { to: { group: 1 }, durationMs: 2400 }],
    controls: ["group", "block"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          Here are all 56 pizzas. Each has eight places around it, one per topping, and a filled place means that topping is on. Now the
          other half of the question: five toppings instead of three. There are more toppings to call out, so what happens to the number
          of pizzas?
        </p>
        <Predict options={["More than 56", "Fewer than 56", "Also 56"]} testId="predict-five" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. Every pizza here has 3 filled places and 5 empty ones.</span>,
    enter: [{ to: base({ view: "pizzas" }) }],
    controls: [],
  },
  {
    id: "flip",
    title: "Swap on and off",
    body: (
      <p>
        On every pizza, take off what is on and put on what is off. Three toppings become five, and not one pizza appears or disappears.
        Two different pizzas stay different, and swapping again brings the old ones back. So there are exactly as many pizzas with 5
        toppings as with 3: 56. Choosing the 5 to put on is the same job as choosing the 3 to leave off.
      </p>
    ),
    instruction: "Swap back and forth and keep your eye on the outlined pizza.",
    notice: (s) =>
      s.flip > 0 && s.flip < 1 ? (
        <span data-testid="notice-live">The toppings are swapping. The number of pizzas stays 56 all the time.</span>
      ) : (
        <span data-testid="notice-live">
          On the outlined pizza: {namesOf(shownOn(s))}. Left off: {namesOf(offOf(shownOn(s)))}.
        </span>
      ),
    enter: [{ to: base({ view: "pizzas" }), holdMs: 900 }, { to: { flip: 1 }, durationMs: 1800 }],
    controls: ["flip"],
  },
  {
    id: "triangle",
    title: "With garlic or without",
    body: (
      <p>
        Every pizza with 3 toppings either has garlic or it doesn&rsquo;t. With garlic, you choose 2 more from the other 7: 21 ways. Without
        it, you choose all 3 from the other 7: 35 ways. Together that is 56. The same argument works for every such number, so each one is
        the sum of the two above it, and the edges are always 1. This is <em>Pascal&rsquo;s triangle</em>. Row 8, place 3 is our pizza (count
        both from 0).
      </p>
    ),
    instruction: "Select other numbers and check that the two above add up.",
    notice: (s) => (
      <span data-testid="notice-live">
        {s.k > 0 && s.k < s.n
          ? `C(${s.n}, ${s.k}) = ${entry(s.n, s.k)}, and the two numbers above it are ${entry(s.n - 1, s.k - 1)} and ${entry(s.n - 1, s.k)}.`
          : `C(${s.n}, ${s.k}) = 1: there is only one way to choose ${s.k === 0 ? "nothing" : "everything"}.`}
      </span>
    ),
    enter: [{ to: base({ view: "triangle" }) }],
    controls: ["cell"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        There are 56 pizzas with exactly 3 toppings, and also 56 with exactly 5. In the triangle you can see it at a glance: every row reads
        the same from both ends. The dashed box is the mirror image of the one you selected. The most variety is in the middle, with 70
        pizzas that have 4 toppings.{" "}
        <Link href="/concepts/binomial" className="underline underline-offset-4">
          The page about coin flips
        </Link>{" "}
        uses this same triangle to say how likely 5 heads in 10 flips are.
      </p>
    ),
    instruction: "Walk along the bottom row and watch the dashed mirror image.",
    notice: (s) => (
      <span data-testid="notice-live">
        C({s.n}, {s.k}) = {entry(s.n, s.k)}
        {s.n - s.k === s.k ? ", right in the middle, so it is its own mirror image." : ` and C(${s.n}, ${s.n - s.k}) = ${entry(s.n, s.n - s.k)}.`}
      </span>
    ),
    enter: [{ to: base({ view: "triangle" }) }],
    controls: ["cell"],
  },
];
