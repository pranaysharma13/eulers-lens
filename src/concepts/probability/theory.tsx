// Theory for the probability page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 4a math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { outcomes, type ProbState } from "./math";

export const theory: ConceptTheory<ProbState> = {
  answer: (
    <p>
      <strong>Yes, by exactly 1/36</strong> (≈ 2.778 percentage points). Of the 36 equally likely outcomes, 6 have a total of 7 and 5 have a total of 6. So
      P(7) = 6/36 = 1/6 and P(6) = 5/36.
    </p>
  ),

  definition: (
    <>
      <p>
        The <em>sample space</em> is the set of all possible outcomes, and an <em>event</em> A is any part of it. If there are finitely many
        outcomes and they are all equally likely, the probability of A is
      </p>
      <Formula display tex={(c) => `P(A) = \\frac{${c("area", "\\text{number of outcomes in } A")}}{\\text{number of outcomes in all}}.`} />
      <p>
        So a probability is never below 0 or above 1. The <em>complement</em> of A, &ldquo;not A&rdquo;, is everything outside A. Every
        outcome is in exactly one of the two, so P(not A) = 1 − P(A).
      </p>
    </>
  ),

  why: {
    title: "Why: adding events that overlap",
    collapsed: true,
    body: (
      <>
        <p>
          Take two events A and B, and count the outcomes that are in A or in B (or in both). Adding the two counts gets the outcomes in
          only one of them right, but it counts every outcome in both A and B twice. Take those away once:
        </p>
        <Formula display tex="P(A \text{ or } B) = P(A) + P(B) - P(A \text{ and } B)." />
        <p>
          With A = &ldquo;the first die is a six&rdquo; and B = &ldquo;the second die is a six&rdquo;, the overlap is the double six: 6/36 +
          6/36 − 1/36 = 11/36. If A and B can&rsquo;t both happen, there is no overlap and the probabilities simply add.
        </p>
        <p>
          The complement gives the same answer another way. &ldquo;No six at all&rdquo; leaves 5 faces for each die, so 5 · 5 = 25 outcomes,
          and 1 − 25/36 = 11/36.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A total of 10 or more",
      problem: <p>What is the probability that two dice add up to at least 10?</p>,
      solution: (
        <p>
          A total of 10 has 3 outcomes, 11 has 2 and 12 has 1. No roll has two totals, so just add: 6 outcomes, and 6/36 = 1/6. That is the
          same as the probability of a 7.
        </p>
      ),
      sandbox: { event: outcomes((a, b) => a + b >= 10), showTotals: true },
    },
    {
      title: "Doubles, or a total of 8",
      problem: <p>What is the probability of rolling a double or a total of 8?</p>,
      solution: (
        <p>
          There are 6 doubles, and 5 outcomes with a total of 8. The roll (4, 4) is both, so there are 6 + 5 − 1 = 10 outcomes: 10/36 = 5/18 ≈
          0.2778.
        </p>
      ),
      sandbox: { event: outcomes((a, b) => a === b || a + b === 8) },
    },
    {
      title: "Two coins",
      problem: <p>You flip two fair coins. What is the probability of at least one head?</p>,
      solution: (
        <p>
          The equally likely outcomes are HH, HT, TH and TT. Three of the four have a head, so it is 3/4. By the complement: only TT has none,
          and 1 − 1/4 = 3/4.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>&ldquo;There are 11 totals, so each one has probability 1/11.&rdquo;</>,
      fix: <>The rule needs outcomes that are equally likely. The 36 squares are, but the totals are not: 7 has six squares and 12 has one.</>,
    },
    {
      mistake: <>Adding the probabilities of events that overlap, such as 1/6 + 1/6 for at least one six in two rolls.</>,
      fix: <>Take the overlap away once: 11/36. With seven rolls, plain adding would even give 7/6, which is more than 1.</>,
    },
    {
      mistake: <>&ldquo;No 7 for the last ten rolls, so a 7 is due.&rdquo;</>,
      fix: <>Dice have no memory. On every new roll, all 36 squares are equally likely again, and a 7 has probability 1/6.</>,
    },
  ],

  check: [
    {
      question: <>What is the probability that the total of two dice is even?</>,
      answer: <>1/2. Whatever the first die shows, exactly 3 of the 6 faces of the second make the total even: 18 of the 36 outcomes.</>,
    },
    {
      question: <>What is the probability that two dice show different numbers?</>,
      answer: <>5/6. Six of the 36 outcomes are doubles, so 1 − 6/36 = 30/36 = 5/6.</>,
    },
    {
      question: <>Why can&rsquo;t you say that tomorrow it either rains or it doesn&rsquo;t, so the probability of rain is 1/2?</>,
      answer: <>Counting only works when the outcomes are equally likely, and nothing says that &ldquo;rain&rdquo; and &ldquo;no rain&rdquo; are.</>,
    },
  ],
};
