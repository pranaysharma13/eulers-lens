// Theory for moving and stretching graphs. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the A2 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { MoveState } from "./math";
import { ZoomPicture } from "./ZoomPicture";

const link = "underline underline-offset-4";

const MOVES: readonly { formula: string; what: string; point: string }[] = [
  { formula: "f(x) + k", what: "up by k (down if k < 0)", point: "(p,\\; q + k)" },
  { formula: "f(x - h)", what: "right by h (left if h < 0)", point: "(p + h,\\; q)" },
  { formula: "a\\,f(x)", what: "heights times a; upside down too if a < 0", point: "(p,\\; aq)" },
  { formula: "f(bx)", what: "widths divided by b; also mirrored left and right if b < 0", point: "(p/b,\\; q)" },
];

export const theory: ConceptTheory<MoveState> = {
  answer: (
    <p>
      At 9 am today it is <strong>15 °C</strong>. Today&rsquo;s temperature is f(t − 2) + 4, and at t = 9 that is f(7) + 4 = 11 + 4.
    </p>
  ),

  definition: (
    <>
      <p>Take a graph y = f(x) and a point (p, q) on it. Each change of the formula moves that point, and with it the whole graph:</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm" data-testid="moves-table">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 pr-3 font-medium">Formula</th>
              <th className="py-2 pr-3 font-medium">What the graph does</th>
              <th className="py-2 font-medium">(p, q) goes to</th>
            </tr>
          </thead>
          <tbody>
            {MOVES.map((m) => (
              <tr key={m.formula} className="border-b border-border/70 last:border-b-0">
                <td className="py-2 pr-3 whitespace-nowrap">
                  <Formula tex={m.formula} />
                </td>
                <td className="py-2 pr-3">{m.what}</td>
                <td className="py-2 whitespace-nowrap">
                  <Formula tex={m.point} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Here b is not 0. With a = −1 the graph is mirrored in the x-axis, and with b = −1 in the y-axis. All four moves together are
      </p>
      <Formula display tex={(c) => `y = ${c("output", "a")}\\,f\\big(${c("input", "b")}(x - ${c("input", "h")})\\big) + ${c("output", "k")}`} />
      <p>and the point (p, q) lands on</p>
      <Formula display tex={(c) => `\\left(${c("input", "\\frac{p}{b} + h")},\\;\\; ${c("output", "aq + k")}\\right)`} />
      <p>
        The graph of |f(x)| keeps everything on or above the x-axis, and mirrors what is below it upward. For some graphs two different moves give the same picture. On |x| a squeeze by 2 does the same as
        a stretch by 2, because |2x| = 2|x|.
      </p>
    </>
  ),

  why: {
    title: "Why the inside works backward",
    body: (
      <>
        <p>
          Say the old graph has the height q at p, so f(p) = q. Where does the new graph f(b(x − h)) have this height? Where the brackets contain p:
        </p>
        <Formula display tex={(c) => `${c("input", "b")}(x - ${c("input", "h")}) = p \\quad\\Longrightarrow\\quad x = \\frac{p}{${c("input", "b")}} + ${c("input", "h")}`} />
        <p>
          The formula subtracts h and multiplies by b. To find x you{" "}
          <Link href="/concepts/solving-equations" className={link}>
            solve an equation
          </Link>
          , so you undo both: divide by b, then add h. Outside there is nothing to solve. The height q is already there, and a and k simply act on it.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Where does one point land?",
      problem: (
        <p>
          The point (4, 3) lies on the graph of f. Which point does that give on the graph of 2f(x − 1) + 3?
        </p>
      ),
      solution: (
        <p>
          Across, x − 1 must be 4, so x = 5. Up, 2 · 3 + 3 = 9. So it gives (5, 9).
        </p>
      ),
    },
    {
      title: "Reading a V",
      problem: (
        <p>
          Where is the tip of y = ½|x + 3| − 1, and where does the graph cross the x-axis?
        </p>
      ),
      solution: (
        <p>
          x + 3 is x − (−3). So the V of |x| has moved 3 to the left and 1 down, and its tip is at (−3, −1). Its sides have the slopes ½ and −½. To climb back up by 1 they need 2 steps across, so the graph
          crosses the axis at −5 and −1.
        </p>
      ),
      sandbox: { look: "free", base: "vee", a: 0.5, b: 1, h: -3, k: -1, p: 2 },
    },
    {
      title: "A squeeze and a shift",
      problem: <p>How far to the right does f(2x − 6) move the graph of f?</p>,
      solution: (
        <p>
          Not by 6. First write the inside as b(x − h): 2x − 6 = 2(x − 3). So the graph is squeezed to half its width and then moved by 3. Check with the point at p = 0: 2x − 6 = 0 gives x = 3.
        </p>
      ),
      sandbox: { look: "free", base: "zigzag", a: 1, b: 2, h: 3, k: 0, p: 0 },
    },
  ],

  pitfalls: [
    {
      mistake: "“f(x + 3) moves the graph 3 to the right.”",
      fix: "It moves it 3 to the left. The height that was at 0 now appears where x + 3 = 0, and that is at −3.",
    },
    {
      mistake: "“f(2x) is twice as wide.”",
      fix: "It is half as wide. Everything happens at half the x.",
    },
    {
      mistake: "“f(2x − 6) is moved by 6.”",
      fix: "Take the 2 out first: f(2(x − 3)). The graph is moved by 3.",
    },
    {
      mistake: "“−f(x) and f(−x) are the same.”",
      fix: "−f(x) turns the graph upside down, f(−x) swaps left and right. For √x, the first goes down from 0 and the second runs to the left.",
    },
  ],

  check: [
    {
      question: "The graph of f goes through (2, 5). Name a point on the graph of f(x + 1) − 4.",
      answer: <p>(1, 1). x + 1 = 2 gives x = 1, and 5 − 4 = 1.</p>,
    },
    {
      question: "The graph of x² is moved 3 to the left and 2 up. What is its formula now?",
      answer: <p>y = (x + 3)² + 2. Its lowest point is at (−3, 2).</p>,
    },
    {
      question: "f has its zeros at 0 and 6. Where are the zeros of 5f(3x)?",
      answer: <p>At 0 and 2. Three times x must be 0 or 6. The 5 doesn&rsquo;t matter, because 5 · 0 = 0.</p>,
    },
  ],

  deeper: {
    methods: [
      {
        title: "Read a formula as a list of moves",
        body: (
          <>
            <p>
              To draw y = −2f(3x + 6) + 5, put the inside into the form b(x − h) first: 3x + 6 = 3(x + 2). Now b = 3, h = −2, a = −2 and k = 5. Then make the moves in this order, and it always comes out
              right:
            </p>
            <ol className="list-decimal space-y-1 pl-6">
              <li>Across: divide every x by 3, then go 2 to the left.</li>
              <li>Up and down: multiply every height by −2, then go 5 up.</li>
            </ol>
            <p>
              The two groups don&rsquo;t get in each other&rsquo;s way, because one only touches x and the other only touches y. Within a group the order matters: the factor comes first, then the shift.
            </p>
          </>
        ),
      },
      {
        title: "Trace a point back",
        body: (
          <>
            <p>
              Sometimes you know the new point and want the old one. Say (7, −3) lies on y = −2f(3(x + 2)) + 5. Just put it in and solve:
            </p>
            <Formula display tex="-3 = -2f(27) + 5 \quad\Longrightarrow\quad f(27) = 4" />
            <p>So it came from the point (27, 4) on the graph of f. This is also the safest way to check a picture: take one point and trace it back.</p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: "f is defined for x from 0 to 4, and its values go from −1 to 2. For which x is 3f(x/2) − 1 defined, and what values does it take?",
        answer: (
          <p>
            x/2 must lie between 0 and 4, so x goes from 0 to 8. The values go from 3 · (−1) − 1 = −4 to 3 · 2 − 1 = 5.
          </p>
        ),
      },
      {
        question: "For x², squeezing the graph sideways by 2 does the same as stretching it up by 4. Is that true for every graph?",
        answer: (
          <p>
            No. It works here because (2x)² = 4x². Take a graph whose top is 2 high. Squeezing it never changes that height, and stretching by 4 makes it 8. Or take x + 1: squeezed it is 2x + 1, and
            stretched it is 4x + 4.
          </p>
        ),
      },
      {
        question: "Which formula gives the mirror image of the graph of f in the upright line x = 3?",
        answer: (
          <p>
            f(6 − x). A number x and its mirror image have 3 in the middle, so they add up to 6. At x you must therefore read f at 6 − x. Check: at x = 3 nothing changes, and at x = 5 you read f(1).
          </p>
        ),
      },
      {
        question: "Move a graph 3 to the right and then mirror it in the y-axis. Or mirror it first and then move it 3 to the right. How do the results differ?",
        answer: (
          <p>
            The first gives f(−x − 3), the second f(−(x − 3)) = f(3 − x). Follow the point at 0: first it goes to 3 and is mirrored to −3. The other way around it stays at 0 and then goes to 3. So the two
            graphs have the same shape, 6 apart.
          </p>
        ),
      },
      {
        question: "You move the line y = 2x + 1 by 3 to the right. Somebody else gets the same line by moving it straight down. How far?",
        answer: (
          <p>
            By 6. Moved to the right it is 2(x − 3) + 1 = 2x − 5, and that is 2x + 1 − 6. With slope 2, a move to the right by 1 always equals a move down by 2. So from a moved line you can&rsquo;t tell which
            way it went.
          </p>
        ),
      },
    ],
    aside: {
      title: "All parabolas have one shape",
      body: (
        <>
          <p>
            4x² looks narrower than x². But it is exactly the same curve, seen from farther away. Take the graph of 4x² and zoom in 4 times, the same across and up. A point (x, y) then appears at (X, Y) =
            (4x, 4y), and
          </p>
          <Formula display tex={String.raw`Y = 4y = 4 \cdot 4x^2 = (4x)^2 = X^2.`} />
          <ZoomPicture />
          <p>
            The same works for every a &gt; 0: zoom in a times, and ax² turns into x². Two circles also differ only in size, and so do two squares. Two rectangles usually don&rsquo;t.
          </p>
        </>
      ),
    },
  },
};
