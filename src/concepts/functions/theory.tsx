// Theory for the functions page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the T3a math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { FnState } from "./math";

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
        the domain of f.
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
      title: "Undoing 2x + 1",
      problem: <p>Find the inverse of f(x) = 2x + 1 and check it on f(3) = 7.</p>,
      solution: (
        <p>
          Solve y = 2x + 1 for x: x = (y − 1)/2. There is exactly one x for each y, so f⁻¹(y) = (y − 1)/2. Check: (7 − 1)/2 =
          3. The inverse undoes the last step first: take away 1, then halve.
        </p>
      ),
      sandbox: { fn: "linear", x: 3, traceLo: 3, traceHi: 3, showGraph: true, showTrace: true, showVLine: false, showTwin: false },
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
      mistake: <>Rejecting x² as a function because 2 and −2 give the same output.</>,
      fix: <>Inputs may share an output. What a function can&rsquo;t do is give one input two outputs.</>,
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
};
