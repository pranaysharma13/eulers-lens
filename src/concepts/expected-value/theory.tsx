// Theory for the expected value page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈ or "about", and each one is checked by the 4b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { EvState } from "./math";

export const theory: ConceptTheory<EvState> = {
  answer: (
    <p>
      <strong>No, not for the money: you lose 1/6 of a dollar per game on average</strong>, about 17 cents. A win leaves you $4 up with
      probability 1/6 and a loss $1 down with probability 5/6, so E = 4/6 − 5/6 = −1/6. A prize of exactly $6 makes the game fair.
    </p>
  ),

  definition: (
    <>
      <p>
        Suppose a random number X can take the values x₁, x₂, …, xₙ, with probabilities p₁, p₂, …, pₙ that add up to 1. Its <em>expected value</em>{" "}
        is
      </p>
      <Formula display tex={(c) => `${c("output", "E(X)")} = x_1 p_1 + x_2 p_2 + \\cdots + x_n p_n.`} />
      <p>
        It is a weighted mean, and so a balance point: every value sits at its place on the line and weighs as much as it is likely. If all n values
        are equally likely, it is the ordinary mean.
      </p>
      <p>
        <strong>Why call it an average?</strong> In a long run of games, value x₁ should come up in about p₁ of them, x₂ in about p₂, and so on. Then
        the average per game is about x₁p₁ + … + xₙpₙ. That is the idea, not a proof. A later page makes it precise.
      </p>
    </>
  ),

  why: {
    title: "Why expected values add, shown for two dice",
    collapsed: true,
    body: (
      <>
        <p>
          Roll two dice and call the results X and Y. The 36 outcomes weigh 1/36 each, so E(X + Y) is the sum of (x + y)/36 over all of them.
          Split every term into its x part and its y part, and add the parts separately:
        </p>
        <Formula display tex={(c) => `\\begin{aligned} ${c("output", "E(X + Y)")} &= \\sum \\frac{x + y}{36} \\\\[4pt] &= \\sum \\frac{x}{36} + \\sum \\frac{y}{36} \\\\[4pt] &= ${c("output", "E(X)")} + ${c("output", "E(Y)")}. \\end{aligned}`} />
        <p>
          In the first sum, each face x appears with 6 different y&rsquo;s, so it weighs 6/36 = 1/6, and the sum is 3.5. The second works the same
          way. Together that is 7.
        </p>
        <p>
          Nothing here needed the dice to be independent, only that every outcome has a weight and that sums can be rearranged. Take the bottom of
          the first die instead of a second die. Opposite faces add up to 7, so the total is always 7, and 3.5 + 3.5 is still right.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A raffle",
      problem: <p>A raffle sells 100 tickets for $2 each. One ticket wins $100. What is a ticket worth to you, on average?</p>,
      solution: (
        <p>
          The prize is worth 100 · 1/100 = $1 per ticket, and you pay $2. The expected value is 1 − 2 = −$1. The organizer takes in $200 and pays out
          $100.
        </p>
      ),
    },
    {
      title: "Insurance",
      problem: <p>With probability 1/100 you will lose $2000 this year. Insurance against it costs $30. Is it a bad deal?</p>,
      solution: (
        <p>
          Without insurance you lose 2000 · 1/100 = $20 on average, so the insurance costs $10 more than the average loss. It can still be sensible:
          you pay a small, certain amount to avoid a rare loss that you might not be able to afford.
        </p>
      ),
    },
    {
      title: "Ten coin flips",
      problem: <p>How many heads do you expect in 10 flips of a fair coin?</p>,
      solution: (
        <p>
          One flip gives 1 head with probability 1/2 and 0 otherwise, so its expected value is 1/2. Add ten of them: 10 · 1/2 = 5. No list of 1024
          outcomes is needed.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading the expected value as the most likely result.</>,
      fix: <>It may never happen at all. In the $1 game the most likely result is −1, and −1/6 is impossible.</>,
    },
    {
      mistake: <>Forgetting what you paid: 5 · 1/6 ≈ $0.83 is positive, so the game looks good.</>,
      fix: <>Take off the $1 ticket: 5/6 − 1 = −1/6.</>,
    },
    {
      mistake: <>Treating two games with the same expected value as the same game.</>,
      fix: <>Winning or losing $1 on a coin flip and winning or losing $1000 on it both have expected value 0. The spread is very different.</>,
    },
  ],

  check: [
    {
      question: <>You pay $1 and win if a die shows 5 or 6. What prize makes the game fair?</>,
      answer: <>$3. You win with probability 2/6 = 1/3, and 3 · 1/3 = 1, the price of the ticket.</>,
    },
    {
      question: <>You play the $1 game from the question 12 times. What is your expected total?</>,
      answer: <>12 · (−1/6) = −2 dollars, because expected values add. The actual total can be anywhere from −$12 to +$48.</>,
    },
    {
      question: <>What is the expected value of a fair die with four faces, numbered 1 to 4?</>,
      answer: <>(1 + 2 + 3 + 4)/4 = 10/4 = 2.5, halfway between the lowest and the highest face.</>,
    },
  ],
};
