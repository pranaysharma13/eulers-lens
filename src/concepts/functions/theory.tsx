// Theory for the functions page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the T3a math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { FnState } from "./math";
import { MirrorPicture, PayPicture, RoundPicture } from "./pictures";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<FnState> = {
  answer: (
    <p>
      No. Among the real numbers, both <strong>2 and −2</strong> square to 4. If you also know that the input was 0 or more,
      then it was exactly √4 = 2.
    </p>
  ),

  definition: (
    <>
      <p>
        A <em>function</em> f from a set A to a set B assigns to each x in A exactly one element of B, written f(x). The set A
        is the <em>domain</em>: the inputs f accepts. The <em>range</em> is the set of outputs that actually occur. On this
        page inputs and outputs are real numbers, and when only a formula is given, the domain is every real x for which the
        formula makes sense. The <em>graph</em> of f is the set of points
      </p>
      <Formula display tex={(c) => `(${c("input", "x")},\\ ${c("output", "f(x)")}) \\quad\\text{with } ${c("input", "x")} \\text{ in the domain.}`} />
      <p>
        If the outputs of f are inputs that g accepts, you can feed one into the other. The result is the{" "}
        <em>composition</em> g(f(x)). An <em>inverse</em> of f is a function f⁻¹ that undoes it: f⁻¹(f(x)) = x for every x in
        the domain of f. The domain of f⁻¹ is the range of f.
      </p>
      <p>
        If f sends a to b, then f⁻¹ sends b back to a. So every point (a, b) on the graph of f gives the point (b, a) on the graph of f⁻¹. Swapping the two numbers is the{" "}
        <Link href="/concepts/coordinate-plane#theory" className={link}>
          mirror in the line y = x
        </Link>
        . The graph of the inverse is the mirror image:
      </p>
      <MirrorPicture />
      <p>
        What happens to a graph when you change the formula, from f(x) to f(x) + 4 or to f(x − 2)? That is the page on{" "}
        <Link href="/concepts/graph-transformations" className={link}>
          moving and stretching graphs
        </Link>
        .
      </p>
    </>
  ),

  why: {
    title: "When can a function be undone?",
    collapsed: true,
    body: (
      <>
        <p>
          Claim: f has an inverse, defined on its range, exactly when no two different inputs share an output. Such a function
          is called <em>one-to-one</em>.
        </p>
        <p>
          Suppose two different inputs a and b share an output, f(a) = f(b) = y. An inverse would have to send y to a and also
          to b. That is two outputs for one input, so it isn&rsquo;t a function. No inverse exists.
        </p>
        <p>
          Now suppose no two inputs share an output. Take any y in the range. Some input gives y, and only one does. Send y to
          that input. This is one output for each y, so it is a function, and it undoes f by construction.
        </p>
        <p>
          For x² the inputs 2 and −2 share the output 4, so there is no inverse on all real numbers. Keep only x ≥ 0 and it
          becomes one-to-one: if 0 ≤ a &lt; b, then a² &lt; b². Its inverse is √x.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Domain and range",
      problem: <p>Find the domain and range of x², √x and 1/x.</p>,
      solution: (
        <p>
          x² accepts every real number, and its outputs are all y ≥ 0. √x accepts x ≥ 0 and its outputs are all y ≥ 0. 1/x
          accepts every x except 0. Its outputs are every y except 0, because 1/x = y is solved by x = 1/y when y ≠ 0 and by
          nothing when y = 0.
        </p>
      ),
      sandbox: { fn: "reciprocal", x: 0.5, traceLo: 0.5, traceHi: 0.5, showGraph: true, showTrace: true, showVLine: false, showTwin: false },
    },
    {
      title: "Order matters when you chain machines",
      problem: <p>Let f(x) = 2x + 1 and g(x) = x². Compare g(f(3)) with f(g(3)).</p>,
      solution: (
        <p>
          g(f(3)) = g(7) = 49, but f(g(3)) = f(9) = 19. Doubling and adding 1 before squaring is not the same as squaring
          first.
        </p>
      ),
    },
    {
      title: "A rule in pieces",
      problem: (
        <p>
          A shop charges $5 for delivery on orders under $50. From $50 on, delivery is free. Is what you pay a function of the order? And can you tell the order from what was paid?
        </p>
      ),
      solution: (
        <>
          <p>Yes, it is a function, in two pieces. Every order has exactly one total:</p>
          <Formula display tex={(c) => `${c("output", "T(x)")} = \\begin{cases} ${c("input", "x")} + 5 & \\text{if } 0 < ${c("input", "x")} < 50 \\\\ ${c("input", "x")} & \\text{if } ${c("input", "x")} \\ge 50 \\end{cases}`} />
          <PayPicture />
          <p>
            But T has no inverse. T(45) = 50 and T(50) = 50, so a total of $50 doesn&rsquo;t tell you the order, just as the 4 in the question doesn&rsquo;t tell you the input. And whoever orders for $49 pays
            $54. One more dollar would have saved 4. (More about such jumps:{" "}
            <Link href="/concepts/continuity" className={link}>
              continuity
            </Link>
            .)
          </p>
        </>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading f(x) as f times x.</>,
      fix: <>f(x) is one thing: the output of f for the input x. f(3) means &ldquo;put 3 into f&rdquo;.</>,
    },
    {
      mistake: <>Writing √4 = ±2.</>,
      fix: <>√4 is 2, because √ is a function and gives one output, the one that is 0 or more. The equation x² = 4 has two solutions, 2 and −2.</>,
    },
    {
      mistake: <>Taking f⁻¹(x) to mean 1/f(x).</>,
      fix: <>For f(x) = 2x + 1, f⁻¹(7) = 3, but 1/f(7) = 1/15. The first undoes f, the second divides by its output.</>,
    },
    {
      mistake: <>Believing that a graph can only meet the graph of its inverse on the line y = x.</>,
      fix: <>−1/x is its own inverse, so both graphs are the same curve and meet everywhere. Yet no point of it lies on y = x, because −1/x = x would need x² = −1.</>,
    },
  ],

  check: [
    {
      question: <>What is the domain of √(x − 1)?</>,
      answer: <>The root needs x − 1 ≥ 0, so the domain is x ≥ 1.</>,
    },
    {
      question: <>The curve x = y² is a parabola lying on its side. Is it the graph of a function of x?</>,
      answer: <>No. At x = 4 it passes through y = 2 and y = −2, so a vertical line meets it twice.</>,
    },
    {
      question: (
        <>
          A function is <em>even</em> if f(−x) = f(x) for every x in its domain, and <em>odd</em> if f(−x) = −f(x). What are x²,
          1/x and 2x + 1?
        </>
      ),
      answer: (
        <>
          x² is even, since (−x)² = x². 1/x is odd, since 1/(−x) = −1/x. 2x + 1 is neither: f(1) = 3 but f(−1) = −1, which is
          not 3 and not −3.
        </>
      ),
    },
  ],

  deeper: {
    methods: [
      {
        title: "Find the domain of a formula",
        body: (
          <>
            <p>Look for everything that could go wrong, and rule it out. In the formulas so far, two things can: dividing by 0, and the square root of a negative number. Take</p>
            <Formula display tex={(c) => `${c("output", "f(x)")} = \\frac{\\sqrt{6 - 2${c("input", "x")}}}{${c("input", "x")} - 1}`} />
            <p>
              The root needs 6 − 2x ≥ 0, so x ≤ 3. The denominator must not be 0, so x ≠ 1. Both must hold at once: the domain is every x ≤ 3 except 1. Note that x = 3 is allowed. √0 = 0 is fine, and 0
              divided by 2 is 0.
            </p>
          </>
        ),
      },
      {
        title: "Find the inverse",
        body: (
          <>
            <p>Write y = f(x) and solve for x. If every y from the range gives exactly one x, you have the inverse. If some y gives two, there is none until you shrink the domain.</p>
            <p>
              Example: y = 2x + 1 gives x = (y − 1)/2. So f⁻¹(y) = (y − 1)/2. Check it with f(3) = 7: (7 − 1)/2 = 3. The inverse undoes the last step first: take away 1, then halve.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>Let f(x) = x + 3 and g(x) = 2x. Find g(f(x)) and the function that undoes it.</>,
        answer: (
          <p>
            g(f(x)) = 2(x + 3) = 2x + 6. It adds 3, then doubles. To undo it, halve first and then take away 3: x/2 − 3. Check: (2x + 6)/2 − 3 = x. It is like shoes and socks: what went on last comes off
            first.
          </p>
        ),
      },
      {
        question: <>What is the domain of 1/√(x − 2)?</>,
        answer: <p>x &gt; 2. The root needs x ≥ 2. At x = 2 it is 0, and you can&rsquo;t divide by that, so 2 itself is out.</p>,
      },
      {
        question: <>Is |x|/x even, odd or neither? What does its graph look like?</>,
        answer: (
          <p>
            Odd. Its domain is every x except 0, and |−x|/(−x) = −|x|/x. To the right of 0 it is always 1, to the left always −1: two flat pieces with a jump between them.
          </p>
        ),
      },
      {
        question: <>Write (x + 1)² as the sum of an even function and an odd one.</>,
        answer: (
          <p>
            (x + 1)² = (x² + 1) + 2x. The first part is even, the second is odd. If you can&rsquo;t see the split, take the average of f(x) and f(−x). That is the even part, and the rest is odd. It works for
            every function on the whole line.
          </p>
        ),
      },
    ],
    aside: {
      title: "Home after three rounds",
      body: (
        <>
          <p>
            Here is a machine: add 1, flip (take 1 divided by it), change the sign. As a formula it is −1/(x + 1). Put in 1 and you get −1/2. Put that back in and you get −2. Once more, and you are back at
            1.
          </p>
          <RoundPicture />
          <p>
            Is 1 special? Try 2: it goes to −1/3, then to −3/2, and then to 2. Every number comes home after three rounds, except 0 and −1. Those two run into a division by 0. In general, two rounds turn x
            into −(x + 1)/x, and the third one gives x again.
          </p>
          <p>
            So two rounds of this machine undo one round: together they are its inverse. Without the &ldquo;add 1&rdquo;, −1/x is home after only two rounds.
          </p>
        </>
      ),
    },
  },
};
