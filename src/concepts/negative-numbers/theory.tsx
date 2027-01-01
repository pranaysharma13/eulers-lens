// Theory for the negative numbers page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the Fa math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { FoldPicture } from "./FoldPicture";
import type { NegState } from "./math";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<NegState> = {
  answer: (
    <p>
      Two hours ago it was <strong>1 °C</strong>. The temperature changes by −2 degrees an hour, and two hours ago is a time of −2 hours: −3 + (−2) ×
      (−2) = −3 + 4 = 1.
    </p>
  ),

  definition: (
    <>
      <p>
        Every number a has an <em>opposite</em>, written −a. It is the number you add to a to get 0, and it lies equally far from 0 on the other side:
      </p>
      <Formula display tex={(c) => `${c("input", "a")} + (-${c("input", "a")}) = 0`} />
      <p>
        The opposite of a negative number is positive: <span className="whitespace-nowrap">−(−5) = 5</span>. Subtracting b means adding its opposite, so a − b = a + (−b). The{" "}
        <em>absolute value</em> |a| is the distance from a to 0, and the distance between a and b is |a − b|:
      </p>
      <Formula display tex={(c) => `|${c("input", "a")}| = \\begin{cases} ${c("input", "a")} & \\text{if } ${c("input", "a")} \\ge 0 \\\\ -${c("input", "a")} & \\text{if } ${c("input", "a")} < 0 \\end{cases}`} />
      <p>One number is less than another when it lies further to the left on the line: −5 &lt; −2 &lt; 0 &lt; 1.</p>
      <p>
        Multiplying by a positive number keeps this order. Multiplying by a negative number <strong>reverses</strong> it, because left and right of 0 trade places. So 2 &lt; 3 turns into
        −2 &gt; −3. In general, if a &lt; b and c &lt; 0, then ac &gt; bc. This is why an{" "}
        <Link href="/concepts/inequalities" className={link}>
          inequality
        </Link>{" "}
        turns its sign around when you multiply it by a negative number.
      </p>
    </>
  ),

  why: {
    title: "Why a negative times a negative is positive",
    collapsed: true,
    body: (
      <>
        <p>
          For positive numbers, (a + b)c = ac + bc: a rows of c things and b more rows make a + b rows. This is the <em>distributive law</em>. Suppose we
          want it to stay true for all numbers. Then there is no choice left.
        </p>
        <p>
          <strong>First, times 0.</strong> Since 0 + 0 = 0,
        </p>
        <Formula display tex="0 \cdot b = (0 + 0) \cdot b = 0 \cdot b + 0 \cdot b" />
        <p>
          Take one <span className="whitespace-nowrap">0 · b</span> away from both sides, and <span className="whitespace-nowrap">0 = 0 · b</span> is left.
        </p>
        <p>
          <strong>Next, one minus sign.</strong> Add ab and (−a)b:
        </p>
        <Formula display tex="ab + (-a)b = (a + (-a))\,b = 0 \cdot b = 0" />
        <p>
          So (−a)b is what you add to ab to get 0. That is the opposite of ab: (−a)b = −(ab). In the same way, a(−b) = −(ab).
        </p>
        <p>
          <strong>Then, two.</strong> Use this rule with −b in place of b: (−a)(−b) = −(a(−b)) = −(−(ab)). The opposite of the opposite is the number
          itself, so
        </p>
        <Formula display tex="(-a)(-b) = ab" />
        <p>
          The half turn in the story is the same fact in a picture. Multiplying by −1 sends every number to its opposite, and doing that twice changes
          nothing.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "When was it exactly 0 °C?",
      problem: <p>It is −3 °C and has been falling by 2 degrees an hour. When was it 0 °C?</p>,
      solution: (
        <p>
          We need −3 + (−2) × t = 0, so (−2) × t has to be 3. That gives t = −1.5: one and a half hours ago. Check: (−2) × (−1.5) = 3, and −3 + 3 = 0.
        </p>
      ),
    },
    {
      title: "A day in winter",
      problem: <p>The lowest temperature of the day was −8 °C, and the highest was −1 °C. How big was the difference?</p>,
      solution: <p>−1 − (−8) = −1 + 8 = 7 degrees. Both numbers are negative, but the difference between them is not.</p>,
      sandbox: { view: "line", op: "sub", a: -1, b: -8, walk: 1, reach: 10 },
    },
    {
      title: "Three fees too many",
      problem: <p>An account stands at −30 dollars. The bank then takes back three fees of 5 dollars that it charged by mistake. Where does it stand now?</p>,
      solution: (
        <p>
          Each fee changed the balance by −5. Taking back three of them is −3 × (−5) = 15. So the balance is −30 + 15 = −15 dollars: still negative, but
          closer to 0.
        </p>
      ),
      sandbox: { view: "line", op: "mul", a: -3, b: -5, times: 1, reach: 20 },
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading −3² as (−3)².</>,
      fix: <>Without brackets the square comes first: −3² = −(3 × 3) = −9. With brackets, (−3)² = (−3) × (−3) = 9.</>,
    },
    {
      mistake: <>Using &ldquo;two minuses make a plus&rdquo; everywhere.</>,
      fix: <>It holds for products, and for taking away a negative number. But −3 − 4 is a walk to the left from −3, so it is −7.</>,
    },
    {
      mistake: <>Going from 2 &lt; 3 to −2 &lt; −3 by multiplying both sides by −1.</>,
      fix: <>The factor −1 turns the whole line around, so the order turns around too: −2 &gt; −3. The 3 was further right, so −3 is further left.</>,
    },
    {
      mistake: <>Reading −a as &ldquo;a negative number&rdquo;.</>,
      fix: <>−a is the opposite of a. If a = −4, then −a = 4.</>,
    },
  ],

  check: [
    {
      question: <>What is −6 − (−2)?</>,
      answer: <>−6 + 2 = −4. Undoing two steps to the left moves you two steps to the right.</>,
    },
    {
      question: <>Is (−1) × (−1) × (−1) positive or negative?</>,
      answer: <>Negative. Three half turns have the same effect as one, so the product is −1.</>,
    },
    {
      question: <>Two numbers are 5 apart, and one of them is −2. What can the other one be?</>,
      answer: <>3 or −7. There is one on each side: |3 − (−2)| = 5 and |−7 − (−2)| = 5.</>,
    },
  ],

  deeper: {
    methods: [
      {
        title: "Read |x − a| as a distance",
        body: (
          <>
            <p>
              |x − a| is how far x is from a. So |x − a| = r asks for the numbers at the distance r from a. For r &gt; 0 there are two of them, one on each side:
            </p>
            <Formula display tex={(c) => String.raw`\begin{gathered} |${c("input", "x")} - a| = r \\ \text{means } ${c("input", "x")} = a - r \ \text{ or }\ ${c("input", "x")} = a + r \end{gathered}`} />
            <p>For r = 0 only x = a fits. For r &lt; 0 nothing does, because a distance is never negative.</p>
            <p>
              Example: |x + 1| = 4. First write the plus as a minus: x + 1 = x − (−1). So x is 4 away from −1, and that gives −5 and 3.
            </p>
            <p>
              With a &ldquo;less than&rdquo; you get everything in between: |x + 1| &lt; 4 means −5 &lt; x &lt; 3.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>What is −1 + 2 − 3 + 4 − … − 99 + 100?</>,
        answer: (
          <p>
            50. Put the numbers in pairs: −1 + 2 = 1, −3 + 4 = 1, and so on to −99 + 100 = 1. The 100 numbers make 50 pairs.
          </p>
        ),
      },
      {
        question: <>You multiply five negative numbers. Is the result positive or negative? And with any other count?</>,
        answer: (
          <p>
            Negative. Two of them always make a positive number. Five are two pairs and one left over, and that one sets the sign. So an odd count gives a negative product and an even count a
            positive one.
          </p>
        ),
      },
      {
        question: <>Put −0.3, −1/3 and −0.33 in order, starting with the lowest.</>,
        answer: (
          <p>
            −1/3 &lt; −0.33 &lt; −0.3. Without the minus signs it is the other way around: 0.3 &lt; 0.33 &lt; 1/3, because 1/3 = 0.333… goes on. Multiplying by −1 reverses the order.
          </p>
        ),
      },
      {
        question: <>Which numbers are exactly twice as far from −4 as from 2?</>,
        answer: (
          <>
            <p>
              0 and 8. Between the two points the 6 steps split into 4 and 2, which gives 0. To the right of 2, a number that is d away from 2 is 6 + d away from −4. That is 2d when d = 6, so the number is 8.
            </p>
            <p>To the left of −4 every number is closer to −4 than to 2, so there is no third answer.</p>
          </>
        ),
      },
    ],
    aside: {
      title: "Folding the line",
      body: (
        <>
          <p>
            Take the number line as a strip of paper and fold it at 0, so that the left half lies on the right half. Now −3 lies on 3, and every number lies on its opposite. That is what |x| does: it
            keeps the distance from 0 and forgets the side.
          </p>
          <FoldPicture />
          <p>
            Draw |x| above every x and you get a V. To the right of 0 it goes up 1 for every step. To the left it does the same in the other direction. Right at the fold there is a sharp corner. And
            |x − 2| makes the same V, with the fold at 2. Why a minus moves it to the right is on the page about{" "}
            <Link href="/concepts/graph-transformations" className={link}>
              moving graphs
            </Link>
            .
          </p>
        </>
      ),
    },
  },
};
