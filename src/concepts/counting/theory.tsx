// Theory for the counting page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the 4b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { CountState } from "./math";

export const theory: ConceptTheory<CountState> = {
  answer: (
    <p>
      <strong>56, and exactly as many with 5 toppings.</strong> C(8, 3) = (8 · 7 · 6)/(3 · 2 · 1) = 336/6 = 56, and C(8, 5) is the same number,
      because choosing 5 toppings to put on is choosing 3 to leave off.
    </p>
  ),

  definition: (
    <>
      <p>
        <strong>Multiplication rule.</strong> If a first choice has a options and, whichever you take, the second has b options, there are
        a · b ways to make both. It continues in the same way for more choices.
      </p>
      <p>
        <strong>Orders.</strong> n different things can be put in a row in n! = n · (n − 1) · … · 2 · 1 ways. We also set 0! = 1: there is one
        way to arrange nothing.
      </p>
      <p>
        <strong>Choices.</strong> The number of ways to choose k of n different things, when order doesn&rsquo;t matter and nothing is chosen
        twice, is
      </p>
      <Formula display tex={(c) => `${c("area", "C(n, k)")} = \\frac{n!}{k!\\,(n - k)!}, \\qquad 0 \\le k \\le n.`} />
      <p>It is also written as n above k in tall brackets, and read &ldquo;n choose k&rdquo;.</p>
    </>
  ),

  why: {
    title: "Why the formula, the mirror image and Pascal’s rule hold",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>The formula.</strong> Pick k things one after another: n · (n − 1) · … · (n − k + 1) ways, which is n!/(n − k)!. Every set of k
          things comes up once for each of its k! orders, so divide by k!.
        </p>
        <p>
          <strong>The mirror image.</strong> Match every choice of k things with the n − k things it leaves behind. Each choice has exactly one
          partner, so there are equally many of both:
        </p>
        <Formula display tex={(c) => `${c("area", "C(n, k)")} = ${c("area", "C(n, n - k)")}.`} />
        <p>
          <strong>Pascal&rsquo;s rule.</strong> Let 0 &lt; k &lt; n and mark one of the n things. A choice either contains it, and then the other k − 1
          come from the remaining n − 1, or it doesn&rsquo;t, and then all k do. No choice is in both groups, so
        </p>
        <Formula display tex={(c) => `${c("area", "C(n, k)")} = ${c("input", "C(n - 1, k - 1)")} + ${c("input", "C(n - 1, k)")}.`} />
      </>
    ),
  },

  examples: [
    {
      title: "A four-digit PIN",
      problem: <p>How many four-digit PINs are there, and how many have four different digits?</p>,
      solution: (
        <p>
          With repeats allowed, each place has 10 options: 10 · 10 · 10 · 10 = 10,000. With different digits, the options shrink: 10 · 9 · 8 · 7 =
          5040. So just over half of all PINs have no repeated digit. Order matters here (1234 is not 4321), so there is nothing to divide by.
        </p>
      ),
    },
    {
      title: "Two groups",
      problem: <p>A committee needs 2 of 5 teachers and 2 of 4 parents. How many committees are possible?</p>,
      solution: (
        <p>
          C(5, 2) = 10 pairs of teachers and C(4, 2) = 6 pairs of parents. Any pair goes with any other pair, so multiply: 10 · 6 = 60. Choosing 4
          of all 9 people freely would give C(9, 4) = 126.
        </p>
      ),
      sandbox: { view: "triangle", n: 5, k: 2 },
    },
    {
      title: "Two friends side by side",
      problem: <p>Five people line up for a photo. Two of them want to stand next to each other. How many line-ups work?</p>,
      solution: (
        <p>
          Glue the two together. Then there are 4 things to put in a row: 4! = 24 ways. The pair can stand in 2 orders, so 2 · 24 = 48, out of 5! =
          120 line-ups in all.
        </p>
      ),
      sandbox: { view: "books", books: 4 },
    },
  ],

  pitfalls: [
    {
      mistake: <>Forgetting to ask whether order matters: saying there are 336 pizzas.</>,
      fix: <>Would swapping two of your picks give a different result? For a PIN, yes. For a pizza, no, so divide by the number of orders.</>,
    },
    {
      mistake: <>Forgetting to ask whether things can repeat.</>,
      fix: <>10 · 10 · 10 · 10 is for digits that may repeat, and 10 · 9 · 8 · 7 for digits that may not. The formula for C(n, k) assumes no repeats.</>,
    },
    {
      mistake: <>Multiplying when the number of options depends on the earlier choice.</>,
      fix: <>If one shirt goes with 4 trousers and another only with 2, add the branches: 4 + 2 = 6. The rule needs the same number each time.</>,
    },
  ],

  check: [
    {
      question: <>Ten people all shake hands with each other once. How many handshakes is that?</>,
      answer: <>C(10, 2) = (10 · 9)/2 = 45. A handshake is a choice of two people, in no order.</>,
    },
    {
      question: <>What is C(20, 18), without a calculator?</>,
      answer: <>Leave out 2 instead of choosing 18: C(20, 2) = (20 · 19)/2 = 190.</>,
    },
    {
      question: <>How many pizzas can the shop make in all, with any number of toppings, including none?</>,
      answer: <>2⁸ = 256: each topping is on or off. It is also the sum of row 8: 1 + 8 + 28 + 56 + 70 + 56 + 28 + 8 + 1.</>,
    },
  ],
};
