// Theory for the matrix transformation page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the T3b math script.

import { Formula } from "@/components/Formula";
import { SmallMatrix } from "@/components/SmallMatrix";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { MatrixState } from "./math";

const SHOW = { progress: 1, showTransformedGrid: true, showSample: true, showUnitSquare: false } as const;

export const theory: ConceptTheory<MatrixState> = {
  answer: (
    <p>
      It lands exactly on <strong>(3, 3)</strong>, which is 2·(2, 1) + 1·(−1, 1): the same recipe as before, with the arrows&rsquo;
      new positions.
    </p>
  ),

  definition: (
    <>
      <p>
        A transformation T of the plane is <em>linear</em> if, for all vectors u and v and every number c, T(u + v) = T(u) + T(v)
        and T(cu) = cT(u). In pictures: the origin stays put, and grid lines of every spacing stay straight, parallel and evenly
        spaced (or collapse onto one line or point).
      </p>
      <p>
        A <em>2×2 matrix</em> A stores a linear transformation. Its first column is T(î) and its second is T(ĵ). The product of
        A and v = (x, y) is where v lands:
      </p>
      <Formula
        display
        tex={(k) =>
          `\\begin{bmatrix} ${k("basisI", "a")} & ${k("basisJ", "b")} \\\\ ${k("basisI", "c")} & ${k("basisJ", "d")} \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = x \\begin{bmatrix} ${k("basisI", "a")} \\\\ ${k("basisI", "c")} \\end{bmatrix} + y \\begin{bmatrix} ${k("basisJ", "b")} \\\\ ${k("basisJ", "d")} \\end{bmatrix} = \\begin{bmatrix} ${k("basisI", "a")}x + ${k("basisJ", "b")}y \\\\ ${k("basisI", "c")}x + ${k("basisJ", "d")}y \\end{bmatrix}.`
        }
      />
      <p>
        The matrix with columns î and ĵ leaves every vector alone. It is called the <em>identity</em>, I.
      </p>
    </>
  ),

  why: {
    title: "Why two landing spots decide everything",
    body: (
      <>
        <p>Every vector is v = xî + yĵ. If T is linear, it can be applied piece by piece:</p>
        <Formula display tex={(k) => `T(x\\hat\\imath + y\\hat\\jmath) = T(x\\hat\\imath) + T(y\\hat\\jmath) = x\\,${k("basisI", "T(\\hat\\imath)")} + y\\,${k("basisJ", "T(\\hat\\jmath)")}.`} />
        <p>
          The first step uses the rule for sums, the second the rule for multiples. The right side needs only T(î) and T(ĵ), so
          two linear transformations that agree on î and ĵ agree everywhere. And any two landing spots are allowed: the formula
          x·(column 1) + y·(column 2) always gives a linear transformation.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A quarter turn",
      problem: <p>Turn the plane 90° counter-clockwise. Where does (3, 1) land?</p>,
      solution: (
        <p>
          î turns to (0, 1) and ĵ turns to (−1, 0), so A = <SmallMatrix r1={[0, -1]} r2={[1, 0]} />. Then 3·(0, 1) + 1·(−1, 0) = (−1, 3).
        </p>
      ),
      sandbox: { a: 0, b: -1, c: 1, d: 0, sample: [3, 1], ...SHOW },
    },
    {
      title: "Swapping the arrows",
      problem: <p>Which matrix swaps î and ĵ, and what does it do to the plane?</p>,
      solution: (
        <p>
          Column 1 is ĵ and column 2 is î: A = <SmallMatrix r1={[0, 1]} r2={[1, 0]} />. It sends (x, y) to (y, x), for example (3, 1) to (1, 3). That is
          a mirror image across the line y = x.
        </p>
      ),
      sandbox: { a: 0, b: 1, c: 1, d: 0, sample: [3, 1], ...SHOW },
    },
    {
      title: "Landing on zero",
      problem: <p>Where does A = <SmallMatrix r1={[1, 2]} r2={["1/2", 1]} /> send (2, −1)?</p>,
      solution: (
        <p>
          2·(1, 1/2) − 1·(2, 1) = (2 − 2, 1 − 1) = (0, 0). A nonzero vector is sent to zero, because column 2 is twice column 1.
          So A can&rsquo;t be undone: (2, −1) and (0, 0) land on the same spot.
        </p>
      ),
      sandbox: { a: 1, b: 2, c: 0.5, d: 1, sample: [2, -1], ...SHOW },
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading the rows as landing spots.</>,
      fix: <>The columns are where î and ĵ land. In the question, reading rows would give 2·(2, −1) + 1·(1, 1) = (5, −1), which is wrong.</>,
    },
    {
      mistake: <>Expecting a matrix to shift the plane.</>,
      fix: <>A matrix always sends (0, 0) to 0·(column 1) + 0·(column 2) = (0, 0). A shift moves the origin, so no 2×2 matrix does it.</>,
    },
    {
      mistake: <>Thinking that straight lines alone make a transformation linear.</>,
      fix: <>A photo of a tiled floor keeps lines straight, but parallel edges can meet and far tiles look smaller. Linear needs parallel and even too.</>,
    },
  ],

  check: [
    {
      question: <>Where does the matrix from the question send (1, 1)?</>,
      answer: <>To 1·(2, 1) + 1·(−1, 1) = (1, 2).</>,
    },
    {
      question: <>Which matrix sends î to (0, 2) and ĵ to (3, 0)?</>,
      answer: <>The landing spots are the columns: <SmallMatrix r1={[0, 3]} r2={[2, 0]} />.</>,
    },
    {
      question: <>Two linear transformations both send (1, 0) to (4, 0) and (0, 1) to (0, 4). Can they differ somewhere else?</>,
      answer: <>No. Both send (x, y) to x·(4, 0) + y·(0, 4) = (4x, 4y), so they are the same transformation.</>,
    },
  ],
};
