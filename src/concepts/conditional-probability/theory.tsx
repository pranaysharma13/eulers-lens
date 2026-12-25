// Theory for the conditional probability page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 4b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { CondState } from "./math";

export const theory: ConceptTheory<CondState> = {
  answer: (
    <p>
      <strong>Exactly 1/12, about 8.333%.</strong> Of 1000 people, on average 10 are sick and 9 of them are flagged, while 990 are healthy and 99 of
      them are flagged. So 9 of the 108 flagged people are sick, and 9/108 = 1/12. This assumes that you are like a randomly chosen person: no
      symptoms, just a routine check.
    </p>
  ),

  definition: (
    <>
      <p>
        For events A and B with P(B) &gt; 0, the <em>conditional probability</em> of A given B is the share of B that is also in A:
      </p>
      <Formula display tex={(c) => `P(${c("output", "A")} \\mid B) = \\frac{P(${c("output", "A")} \\text{ and } B)}{P(B)}.`} />
      <p>
        Multiply by P(B) and you get the <em>multiplication rule</em>: P(A and B) = P(B) · P(A | B). First B has to happen, then A in the smaller
        world where B is true.
      </p>
      <p>
        A and B are <em>independent</em> when P(A and B) = P(A) · P(B). If P(B) &gt; 0, that is the same as P(A | B) = P(A): knowing B changes
        nothing about A.
      </p>
    </>
  ),

  why: {
    title: "Why: Bayes’ rule turns the question around",
    collapsed: true,
    body: (
      <>
        <p>
          We know how often the test flags sick people, P(flagged | sick). We want the reverse, P(sick | flagged). The step between them is that
          &ldquo;sick and flagged&rdquo; can be split in two ways:
        </p>
        <Formula display tex="\begin{aligned} P(B)\,P(A \mid B) &= P(A \text{ and } B) \\[4pt] &= P(A)\,P(B \mid A). \end{aligned}" />
        <p>Divide by P(B). This is <em>Bayes&rsquo; rule</em>, for P(A) and P(B) above 0:</p>
        <Formula display tex={(c) => `P(${c("output", "A")} \\mid B) = \\frac{P(${c("output", "A")})\\,P(B \\mid ${c("output", "A")})}{P(B)}.`} />
        <p>
          Everyone who is flagged is either sick or healthy, so P(B) is the sum of two parts: P(A) · P(B | A) + P(not A) · P(B | not A). With our
          numbers that is 0.01 · 0.9 + 0.99 · 0.1 = 0.009 + 0.099 = 0.108, and 0.009/0.108 = 1/12. Counting among 1000 people is the same
          calculation, multiplied by 1000.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Two dice, one of them seen",
      problem: <p>You roll two dice and see that the first one is even. What is the probability that the total is 8?</p>,
      solution: (
        <p>
          &ldquo;First die even&rdquo; leaves 18 of the 36 outcomes. In them, a total of 8 is (2, 6), (4, 4) or (6, 2): 3/18 = 1/6. Without the hint
          it was 5/36, so the hint made it a little more likely.
        </p>
      ),
    },
    {
      title: "Two aces",
      problem: <p>You draw two cards from a full deck of 52, without putting the first one back. What is the probability of two aces?</p>,
      solution: (
        <p>
          The first card is an ace with probability 4/52. Given that, 3 aces are left among 51 cards. Multiply: 4/52 · 3/51 = 1/221 ≈ 0.4525%. The two
          draws are not independent, because the first changes the deck.
        </p>
      ),
    },
    {
      title: "The same test in a clinic",
      problem: <p>In a clinic, 20% of the people who come in have the disease. The test is the same. What does a flag mean there?</p>,
      solution: (
        <p>
          Of 1000 visitors, 200 are sick and 180 of them are flagged. Of the 800 healthy ones, 80 are flagged. So 180/260 = 9/13 ≈ 69.23%. The test
          didn&rsquo;t change. The group did.
        </p>
      ),
      sandbox: { p: 20, d: 90, f: 10, gather: 1 },
    },
  ],

  pitfalls: [
    {
      mistake: <>Mixing up P(A | B) and P(B | A): &ldquo;90% of the sick are flagged, so a flag means 90% sick.&rdquo;</>,
      fix: <>They count the same people in different groups. Here one is 9/10 and the other is 1/12.</>,
    },
    {
      mistake: <>Taking &ldquo;90% accurate&rdquo; as one number.</>,
      fix: <>It hides two: how many sick people are found, and how many healthy people are flagged by mistake. You need both, and how common the disease is.</>,
    },
    {
      mistake: <>Multiplying P(A) · P(B) for any two events.</>,
      fix: <>That only works when they are independent. In general, use P(B) · P(A | B), as with the two aces.</>,
    },
  ],

  check: [
    {
      question: <>In the question, somebody is <em>not</em> flagged. What is the chance that they are sick anyway?</>,
      answer: <>1 sick person was missed, and 891 healthy people were cleared: 1/892 ≈ 0.1121%. That is far better news than the 1% before the test.</>,
    },
    {
      question: <>A and B are independent, with P(A) = 0.3 and P(B) = 0.5. What are P(A and B) and P(A | B)?</>,
      answer: <>P(A and B) = 0.3 · 0.5 = 0.15, and P(A | B) = 0.3, the same as P(A).</>,
    },
    {
      question: <>A fair coin has just landed heads five times in a row. What is the chance of heads on the next flip?</>,
      answer: <>1/2. The flips are independent, so knowing the first five changes nothing about the sixth.</>,
    },
  ],
};
