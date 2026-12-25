// Theory for the eigenvectors page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every "=" here is exact (≈ marks rounded values), and each number is checked by the T3b math script.

import { Formula } from "@/components/Formula";
import { SmallMatrix } from "@/components/SmallMatrix";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { EigenState } from "./math";

const SHOW = { sweeping: false, showLine: true, showEigenLines: true, showGrid: false } as const;

export const theory: ConceptTheory<EigenState> = {
  answer: (
    <p>
      <strong>No.</strong> A quarter turn moves every arrow off its line. Other matrices keep some: <SmallMatrix r1={[2, 1]} r2={[1, 2]} /> keeps exactly
      two lines, stretched by 3 and by 1.
    </p>
  ),

  definition: (
    <>
      <p>
        Let A be a 2×2 matrix with real entries. A vector v ≠ 0 is an <em>eigenvector</em> of A with <em>eigenvalue</em> λ if
      </p>
      <Formula display tex={(k) => `A${k("vector", "v")} = ${k("eigen", "\\lambda")}${k("vector", "v")}.`} />
      <p>
        The eigenvalues are the solutions of the <em>characteristic equation</em>, where the <em>trace</em> tr A = a + d is the sum
        of the diagonal entries:
      </p>
      <Formula display tex={(k) => `\\det(A - ${k("eigen", "\\lambda")}I) = ${k("eigen", "\\lambda")}^2 - (\\operatorname{tr} A)\\,${k("eigen", "\\lambda")} + \\det A = 0.`} />
      <p>
        So the two eigenvalues, counted with repeats, add up to tr A and multiply to det A. Each real eigenvalue comes with at least
        one line of eigenvectors through the origin.
      </p>
    </>
  ),

  why: {
    title: "Why the determinant finds them",
    body: (
      <>
        <p>
          Av = λv says the same as (A − λI)v = 0. So the question is: when does a matrix B send some v ≠ 0 to zero? If det B ≠ 0, B
          can be undone, so only 0 lands on 0. If det B = 0, the columns of B lie on one line. Then either column 1 is 0, and
          B(1, 0) = 0, or column 2 is k times column 1, and B(k, −1) = 0.
        </p>
        <p>So λ is an eigenvalue exactly when det(A − λI) = 0. Multiplied out:</p>
        <Formula display tex={(k) => `\\begin{aligned} (a - ${k("eigen", "\\lambda")})&(d - ${k("eigen", "\\lambda")}) - bc \\\\[4pt] &= ${k("eigen", "\\lambda")}^2 - (a + d)${k("eigen", "\\lambda")} + (ad - bc). \\end{aligned}`} />
      </>
    ),
  },

  examples: [
    {
      title: "Two lines that aren’t at a right angle",
      problem: <p>Find the eigenvalues and eigenvectors of <SmallMatrix r1={[3, 1]} r2={[0, 2]} />.</p>,
      solution: (
        <p>
          The trace is 5 and the determinant 6, so λ² − 5λ + 6 = (λ − 3)(λ − 2) = 0. For λ = 3: (1, 0) goes to (3, 0). For λ = 2:
          (1, −1) goes to (3 − 1, −2) = (2, −2). The two lines meet at 45°.
        </p>
      ),
      sandbox: { a: 3, b: 1, c: 0, d: 2, theta: 0, ...SHOW },
    },
    {
      title: "Five steps in one",
      problem: <p>Apply A = <SmallMatrix r1={[2, 1]} r2={[1, 2]} /> five times to (1, 1). Where does it end up?</p>,
      solution: (
        <p>
          (1, 1) is an eigenvector with λ = 3, so each step just multiplies by 3. After five steps it is 3⁵·(1, 1) = (243, 243). No
          matrix multiplication needed.
        </p>
      ),
      sandbox: { a: 2, b: 1, c: 1, d: 2, theta: Math.PI / 4, ...SHOW },
    },
    {
      title: "The golden ratio in a matrix",
      problem: <p>Find the eigenvalues of <SmallMatrix r1={[1, 1]} r2={[1, 0]} />.</p>,
      solution: (
        <p>
          The trace is 1 and the determinant −1, so λ² − λ − 1 = 0 and λ = (1 ± √5)/2. That is ≈ 1.618, the golden ratio, and
          ≈ −0.618. This matrix sends (x, y) to (x + y, x), the rule that builds the Fibonacci numbers.
        </p>
      ),
      sandbox: { a: 1, b: 1, c: 1, d: 0, ...SHOW },
    },
  ],

  pitfalls: [
    {
      mistake: <>Counting the zero vector as an eigenvector.</>,
      fix: <>A·0 = λ·0 holds for every λ, so it says nothing. An eigenvector must not be zero. The eigenvalue may be: λ = 0 means the line is squashed to a point.</>,
    },
    {
      mistake: <>Looking for “the” eigenvector of an eigenvalue.</>,
      fix: <>Every nonzero multiple works too: if Av = λv, then A(cv) = λ(cv). What is special is the whole line.</>,
    },
    {
      mistake: <>Reading “no real eigenvectors” as “no eigenvalues”.</>,
      fix: <>The quarter turn has λ² + 1 = 0, whose solutions are the complex numbers i and −i. They just don&rsquo;t belong to any arrow in this plane.</>,
    },
  ],

  check: [
    {
      question: <>What are the eigenvalues of <SmallMatrix r1={[4, 1]} r2={[2, 3]} />?</>,
      answer: <>The trace is 7 and the determinant 12 − 2 = 10. So λ² − 7λ + 10 = (λ − 5)(λ − 2) = 0, and λ = 5 or 2.</>,
    },
    {
      question: <>Why does a real 2×2 matrix with a negative determinant always have two real eigenvalues?</>,
      answer: <>The discriminant is (tr A)² − 4·det A. The square is at least 0 and −4·det A is positive, so it is positive.</>,
    },
    {
      question: <>What are the eigenvectors of 2I?</>,
      answer: <>Every nonzero vector, with λ = 2, because (2I)v = 2v.</>,
    },
  ],
};
