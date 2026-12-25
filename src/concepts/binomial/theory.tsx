// Theory for the binomial page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈ or "about", and each one is checked by the 4c math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { BinState } from "./math";

export const theory: ConceptTheory<BinState> = {
  answer: (
    <p>
      <strong>Exactly 63/256 ≈ 24.61%, a little less than a quarter.</strong> Of the 2¹⁰ = 1024 equally likely sequences of 10 flips, C(10, 5) =
      252 have exactly 5 heads.
    </p>
  ),

  definition: (
    <>
      <p>
        Repeat the same yes-or-no try n times. Each try succeeds with probability p, and the tries are <em>independent</em>: none of them affects
        another. The number of successes X then has the <em>binomial distribution</em>. For k = 0, 1, …, n,
      </p>
      <Formula display tex={(c) => `P(X = k) = ${c("area", "C(n, k)")}\\, ${c("input", "p")}^k (1 - ${c("input", "p")})^{n-k}.`} />
      <p>Its mean and standard deviation are</p>
      <Formula display tex={(c) => `${c("output", "\\mu")} = n${c("input", "p")}, \\qquad ${c("vector", "\\sigma")} = \\sqrt{n${c("input", "p")}(1 - ${c("input", "p")})}.`} />
    </>
  ),

  why: {
    title: "Why the three formulas hold",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>The probability.</strong> Take one sequence with k successes and n − k failures. The tries are independent, so its probabilities
          multiply to pᵏ(1 − p)ⁿ⁻ᵏ, in whatever order they come. There are C(n, k) such sequences, one for each choice of the k places for the
          successes. Add them up.
        </p>
        <p>
          <strong>The mean.</strong> Write X = X₁ + … + Xₙ, where Xᵢ is 1 if try i succeeds and 0 if not. Then E(Xᵢ) = 1 · p + 0 · (1 − p) = p.
          Expected values add, so E(X) = np.
        </p>
        <p>
          <strong>The standard deviation.</strong> The variance is the expected squared distance from the mean. Let Dᵢ = Xᵢ − p, so that X − np = D₁
          + … + Dₙ. Squaring gives the terms Dᵢ² and the products DᵢDⱼ with i ≠ j. Tries i and j are independent, so E(DᵢDⱼ) = E(Dᵢ) · E(Dⱼ) = 0 ·
          0 = 0. Only the squares are left. For one try,
        </p>
        <Formula display tex={(c) => `E(D_i^2) = ${c("input", "p")}(1 - ${c("input", "p")})^2 + (1 - ${c("input", "p")})${c("input", "p")}^2 = ${c("input", "p")}(1 - ${c("input", "p")}).`} />
        <p>All n of them add up to np(1 − p), and the standard deviation is its square root.</p>
      </>
    ),
  },

  examples: [
    {
      title: "Pure guessing",
      problem: <p>A quiz has 5 questions with 4 choices each. You guess every answer at random. What is the chance of exactly 2 right?</p>,
      solution: (
        <p>
          n = 5 and p = 1/4, so P(2) = C(5, 2) · (1/4)² · (3/4)³ = 10 · 27/1024 = 135/512 ≈ 26.37%.
        </p>
      ),
      sandbox: { view: "bars", n: 5, p20: 5, k: 2, band: false },
    },
    {
      title: "At least one six",
      problem: <p>You roll a die 4 times. What is the chance of at least one six?</p>,
      solution: (
        <p>
          Adding P(1) through P(4) works, but the opposite is quicker. No six at all has chance (5/6)⁴ = 625/1296, so the answer is 671/1296 ≈
          51.77%.
        </p>
      ),
    },
    {
      title: "A hundred flips",
      problem: <p>How many heads do 100 fair flips give, and how far from that is typical?</p>,
      solution: (
        <p>
          The mean is 100 · 1/2 = 50 and the standard deviation is √(100 · 1/2 · 1/2) = √25 = 5. The range from 40 to 60 heads reaches two
          standard deviations to each side, and it holds about 96.48% of the probability.
        </p>
      ),
      sandbox: { view: "bars", n: 100, p20: 10, k: 50, band: true },
    },
  ],

  pitfalls: [
    {
      mistake: <>Leaving out C(n, k): &ldquo;5 heads in 10 flips has chance (1/2)¹⁰&rdquo;.</>,
      fix: <>That is the chance of one particular sequence, 1/1024. There are 252 sequences with 5 heads.</>,
    },
    {
      mistake: <>Thinking HHHHHHHHHH is rarer than HTTHTHHTHT.</>,
      fix: <>Each is one sequence with chance 1/1024. What is rare is the <em>slot</em> with 10 heads, because only one sequence leads to it.</>,
    },
    {
      mistake: <>Using the formula when the tries aren&rsquo;t independent.</>,
      fix: (
        <>
          Draw two cards from a full deck. The chance that both are red is 26/52 · 25/51 = 25/102 ≈ 24.51%, not 1/4: the first red card leaves fewer
          red ones.
        </>
      ),
    },
  ],

  check: [
    {
      question: <>What is the chance of exactly 3 heads in 5 fair flips?</>,
      answer: <>C(5, 3)/2⁵ = 10/32 = 5/16 = 31.25%.</>,
    },
    {
      question: <>What is the chance of no heads at all in 10 fair flips?</>,
      answer: <>1/1024 ≈ 0.09766%. Only one sequence, TTTTTTTTTT, does it.</>,
    },
    {
      question: <>You flip a fair coin 36 times. What are the mean and the standard deviation of the number of heads?</>,
      answer: <>The mean is 36 · 1/2 = 18, and the standard deviation is √(36 · 1/2 · 1/2) = √9 = 3.</>,
    },
  ],
};
