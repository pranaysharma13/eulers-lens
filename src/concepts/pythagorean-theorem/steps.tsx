import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { distance, hypotenuse, type PyControl, type PyState } from "./math";

type Step = GuidedStep<PyState, PyControl, keyof PyState>;

const n = (x: number) => fmt(x).text;
/** "c = 5", "c = √13 ≈ 3.606", "c ≈ 6.24". */
const named = (name: string, text: string) => (text.startsWith("≈") ? `${name} ${text}` : `${name} = ${text}`);

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<PyState>): PyState => ({
  mode: "triangle",
  a: 3,
  b: 4,
  C: 90,
  t: 0,
  p: [1, 1],
  q: [4, 5],
  showSquares: true,
  showUnits: true,
  ...over,
});

export const steps: readonly Step[] = [
  {
    id: "count",
    title: "Squares on the sides",
    body: (
      <p>
        Here is a right triangle with legs a = 3 and b = 4: the two sides that meet at the square corner. The third side,
        opposite the right angle, is the <em>hypotenuse</em> c. On each side sits a square made of that side. Count the
        small unit squares in each one.
      </p>
    ),
    instruction: "Count the unit squares in the blue, orange and violet squares.",
    notice: <span data-testid="notice-live">9 + 16 = 25: the two smaller squares together hold exactly as many unit squares as the big one, and 25 = 5², so c = 5.</span>,
    enter: [{ to: base({}) }],
    controls: [],
  },
  {
    id: "any-right-triangle",
    title: "Not just 3, 4, 5",
    body: (
      <>
        <p>
          Is that a lucky coincidence? Watch the legs change to 5 and 12, then to 1 and 1. Every time, the square on the
          hypotenuse has the same area as the other two squares together. For a right triangle that is the
          <em> Pythagorean theorem</em>:
        </p>
        <Formula display tex={(c) => `${c("input", "a^2")} + ${c("output", "b^2")} = ${c("area", "c^2")}`} />
      </>
    ),
    instruction: "Watch, then set your own legs with the sliders.",
    notice: (s) => {
      const h = hypotenuse(s.a, s.b, s.C);
      return (
        <span data-testid="notice-live">
          5, 12 gives 25 + 144 = 169 = 13², and 1, 1 gives c = √2 ≈ 1.414, which is not a whole number. Right now a² + b² ={" "}
          {h.sumText}, so {named("c", h.c.text)}.
        </span>
      );
    },
    enter: [
      { to: base({}) },
      { to: { a: 5, b: 12 }, durationMs: 1400, holdMs: 900 },
      { to: { a: 1, b: 1 }, durationMs: 1400 },
    ],
    controls: ["a", "b"],
  },
  {
    id: "proof-1",
    title: "Why it is always true",
    body: (
      <p>
        Counting squares only checks one triangle at a time. To be sure for every right triangle, take four copies of it
        and lay them inside a big square with side a + b, as in the picture. The four triangles leave a tilted square in
        the middle. Each side of that square is a hypotenuse, so its area is c².
      </p>
    ),
    instruction: "Find the four triangles and the tilted square between them.",
    notice: <span data-testid="notice-live">Big square minus four triangles: 7² − 4 · (3 · 4)/2 = 49 − 24 = 25, and that is c².</span>,
    enter: [{ to: base({ mode: "proof" }) }],
    controls: [],
  },
  {
    id: "proof-2",
    title: "Slide the same four triangles",
    body: (
      <p>
        Now slide the triangles without turning them. They pair up into two rectangles in opposite corners. The big
        square has not changed and neither have the triangles, so the uncovered area is still the same number. But now it
        is two squares: one with side a and one with side b.
      </p>
    ),
    instruction: "Watch the triangles slide, then drag the slider back and forth.",
    notice: (s) => (
      <span data-testid="notice-live">
        Same big square, same four triangles, so the same leftover area: c² = a² + b², here 25 = 9 + 16. Nothing in the
        argument used 3 and 4, so it works for every right triangle.{" "}
        {s.t === 0 ? "Right now: the tilted square, c²." : s.t === 1 ? "Right now: the two squares, a² + b²." : "Right now: the triangles are on their way."}
      </span>
    ),
    enter: [{ to: base({ mode: "proof" }) }, { to: { t: 1 }, durationMs: 2200 }],
    controls: ["t"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          The proof needed the square corner: four right triangles fit together into the big square. What if the corner
          is not square? Keep the legs 3 and 4 and open the angle between them to 120°. Will the third side&rsquo;s square
          be bigger than 25, smaller, or still 25?
        </p>
        <Predict options={["More than 25", "Less than 25", "Still 25"]} testId="predict-angle" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. At 90°, c² = 25.</span>,
    enter: [{ to: base({ showUnits: false }) }],
    controls: [],
  },
  {
    id: "open-the-angle",
    title: "Open and close the corner",
    body: (
      <>
        <p>
          Watch the angle C open to 120°, then close to 60°. Opening it pushes the ends apart, so c² grows past 25; closing
          it pulls them together. The exact rule is the <em>law of cosines</em>, and at 90° the extra term is 0 (cos 90° =
          0), which gives back a² + b² = c².
        </p>
        <Formula display tex={(c) => `${c("area", "c^2")} = ${c("input", "a^2")} + ${c("output", "b^2")} - 2ab\\cos C`} />
      </>
    ),
    instruction: "Watch, then move the angle slider.",
    notice: (s) => {
      const h = hypotenuse(s.a, s.b, s.C);
      return (
        <span data-testid="notice-live">
          At 120°, c² = 25 + 12 = 37 (c = √37 ≈ 6.083); at 60°, c² = 25 − 12 = 13 (c = √13 ≈ 3.606). Only 90° gives 25.
          Right now C = {s.C}° and c² {h.c2Exact ? `= ${h.c2Text}` : `≈ ${n(h.c2Value)}`}.
        </span>
      );
    },
    enter: [
      { to: base({ showUnits: false }) },
      { to: { C: 120 }, durationMs: 1600, holdMs: 900 },
      { to: { C: 60 }, durationMs: 2000 },
    ],
    controls: ["C"],
  },
  {
    id: "distance",
    title: "Distance between two points",
    body: (
      <p>
        The theorem also measures straight-line distance on a grid. To get from P to Q you go across Δx and up Δy, and
        those two moves are the legs of a right triangle. The straight path is its hypotenuse, so d = √(Δx² + Δy²). This
        is how lengths of vectors are measured later.
      </p>
    ),
    instruction: "Drag P and Q.",
    notice: (s) => {
      const d = distance(s.p, s.q);
      return (
        <span data-testid="notice-live">
          From (1, 1) to (4, 5): Δx = 3, Δy = 4, so d = √(9 + 16) = 5. Right now Δx² + Δy² = {d.dx2Text} + {d.dy2Text} = {d.sumText}, so{" "}
          {named("d", d.d.text)}.
        </span>
      );
    },
    enter: [{ to: base({ mode: "distance" }) }],
    controls: ["dragP", "dragQ"],
  },
  {
    id: "ladder",
    title: "Back to the ladder",
    body: (
      <p>
        The ladder, the ground and the wall make a right triangle. The foot is 3 m from the wall (leg a), the ladder is
        the hypotenuse (5 m), and the height up the wall is the unknown leg b. So b² = 5² − 3² = 25 − 9 = 16 and b = 4.
        Check it yourself: raise b until the ladder is exactly 5 m long.
      </p>
    ),
    instruction: "Move b until c = 5.",
    notice: (s) => {
      const h = hypotenuse(s.a, s.b, s.C);
      return (
        <span data-testid="notice-live">
          The ladder reaches exactly 4 m up the wall. Right now b = {n(s.b)} m, so the ladder would be {named("c", h.c.text)} m
          {h.c.exact && h.c.value === 5 ? ": exactly 5." : "."}
        </span>
      );
    },
    enter: [{ to: base({ b: 2, showSquares: false }) }],
    controls: ["b"],
  },
];
