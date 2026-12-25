// Theory for the mean and median page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the 4a math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { MMState } from "./math";

export const theory: ConceptTheory<MMState> = {
  answer: (
    <p>
      <strong>Not really.</strong> The mean is (9 · 20 + 200)/10 = 380/10 = $38, but nine of the ten friends have $20. The median is
      exactly $20, and it didn&rsquo;t change when the tenth friend joined.
    </p>
  ),

  definition: (
    <>
      <p>For n numbers x₁, x₂, …, xₙ, the <em>mean</em> is their sum divided by how many there are:</p>
      <Formula display tex={(c) => `${c("output", "\\bar{x}")} = \\frac{x_1 + x_2 + \\cdots + x_n}{n}.`} />
      <p>
        For the <em>median</em>, sort the numbers first. If n is odd, it is the one in the middle. If n is even, it is the mean of the
        two in the middle. At least half of the values are at or below it, and at least half are at or above it.
      </p>
      <p>
        The <em>mode</em> is the value that appears most often. There can be more than one. It also works for things you can&rsquo;t add
        or sort, such as favorite colors.
      </p>
    </>
  ),

  why: {
    title: "Why the mean balances, and what each center is best at",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>The distances cancel.</strong> Add up all the signed distances from the mean. The sum of the x&rsquo;s is n times the
          mean, by definition, so
        </p>
        <Formula display tex={(c) => `\\sum (x_i - ${c("output", "\\bar{x}")}) = \\sum x_i - n${c("output", "\\bar{x}")} = 0.`} />
        <p>
          <strong>The mean makes the total squared distance as small as possible.</strong> Pick any other center c, and write xᵢ − c
          as (xᵢ − x̄) + (x̄ − c). Square it and add up. The middle terms cancel, because the distances from x̄ add to 0:
        </p>
        <Formula display tex={(c) => `\\sum (x_i - c)^2 = \\sum (x_i - ${c("output", "\\bar{x}")})^2 + n(${c("output", "\\bar{x}")} - c)^2.`} />
        <p>The last part is never negative, and it is 0 only when c is the mean.</p>
        <p>
          <strong>The median makes the total plain distance as small as possible.</strong> Pair the smallest value with the largest, the
          second smallest with the second largest, and so on. For one pair, the two distances to c add up to at least the gap between
          them, and to exactly that gap when c lies between the two. The median lies between the two values of every pair (and on the
          leftover middle value when n is odd), so it is best for all of them at once.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Find the missing amount",
      problem: <p>Four friends have a mean of $25. Three of them have $10, $20 and $30. What does the fourth have?</p>,
      solution: <p>The total is 4 · 25 = 100, and the three have 10 + 20 + 30 = 60. The fourth has $40.</p>,
      sandbox: { values: [10, 20, 30, 40], showMean: true, showMedian: true },
    },
    {
      title: "Two groups of different sizes",
      problem: <p>A class of 10 averages 80 points on a test, and a class of 30 averages 60. What is the mean of all 40 students?</p>,
      solution: (
        <>
          <p>Go back to the totals: 10 · 80 + 30 · 60 = 800 + 1800 = 2600 points, so the mean is 2600/40 = 65.</p>
          <p>
            This is a <em>weighted mean</em>: each class counts as much as it has students. The result sits closer to 60 because that
            class is bigger.
          </p>
        </>
      ),
    },
    {
      title: "Everyone gets the same raise",
      problem: <p>Every friend in a group gets $10 more. What happens to the mean and the median?</p>,
      solution: (
        <p>
          Both go up by exactly 10. The total grows by 10n, so the mean grows by 10. The order of the friends doesn&rsquo;t change, so the
          middle one is still in the middle, with $10 more.
        </p>
      ),
      sandbox: { values: [20, 30, 40, 50, 110], showMean: true, showMedian: true },
    },
  ],

  pitfalls: [
    {
      mistake: <>Averaging two averages: (80 + 60)/2 = 70 for the two classes above.</>,
      fix: <>That only works when the groups are the same size. Add the totals and divide by everyone: 65.</>,
    },
    {
      mistake: <>Forgetting to sort: calling 2 the median of 9, 1, 2, 5, 8 because it is written in the middle.</>,
      fix: <>Put the numbers in order first: 1, 2, 5, 8, 9. The median is 5.</>,
    },
    {
      mistake: <>Expecting the median to be one of the values.</>,
      fix: <>With an even count it often isn&rsquo;t: the median of 10, 20, 30, 60 is 25. The mean often isn&rsquo;t one of them either.</>,
    },
  ],

  check: [
    {
      question: <>Five numbers have a mean of 12. You remove one of them, and it happens to be 12. What is the mean of the other four?</>,
      answer: <>Still 12. The total goes from 60 to 48, and 48/4 = 12. Taking a weight off the balance point doesn&rsquo;t tip the plank.</>,
    },
    {
      question: <>In a list of five different positive numbers, the largest is doubled. What happens to the mean and the median?</>,
      answer: <>The mean goes up, by a fifth of what was added. The median stays the same, because the middle number is still in the middle.</>,
    },
    {
      question: <>Can more than half of a group have less than the group&rsquo;s mean?</>,
      answer: <>Yes. In the story, nine out of ten friends have less than the mean of $38. It can&rsquo;t happen with the median.</>,
    },
  ],
};
