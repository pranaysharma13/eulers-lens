import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { KIND, PASS_HEIGHT, VALLEY_HEIGHT, bendOf, gradientAt, initialState, kindAt, pointText, quadText, secondAt, testText, threeD, toward, type CriticalControl, type CriticalState } from "./math";

type Step = GuidedStep<CriticalState, CriticalControl, keyof CriticalState>;

/** The ground of the question, x² + 4xy + y², in 3D. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<CriticalState>): CriticalState => ({ ...initialState, cut: "none", test: false, ...over });
const VALLEY = { a: 1, b: 0, c: 1 } as const;
const SUMMIT = { a: -1, b: 0, c: -1 } as const;
const PASS = { a: 1, b: 0, c: -1 } as const;
const SIDE = threeD({ shape: "quad", b: 0 });

const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "flat",
    title: "Flat spots",
    body: (
      <>
        <p>
          On this land the height is x³ − 3x + y². Stand anywhere, and the tangent plane at your feet shows how the ground tilts there. At a few places it doesn&rsquo;t tilt at all: the gradient is (0, 0), and the plane is level.
        </p>
        <Formula display tex={(c) => `${c("vector", "\\nabla f")} = (3x^2 - 3,\\; 2y) = (0, 0)`} />
        <p>These are the flat spots, or <em>critical points</em>. Every summit and every valley floor on smooth ground is one.</p>
      </>
    ),
    instruction: "Move with the sliders. This land has two flat spots. Find both.",
    notice: (s) =>
      live(
        kindAt(s, s.p) === "slope"
          ? `At ${pointText(s.p)} the gradient is ${pointText(gradientAt(s, s.p))}, so the plane is tilted.`
          : `At ${pointText(s.p)} the gradient is (0, 0) and the plane is level. Is the ground here higher or lower than its surroundings?`,
      ),
    enter: [{ to: base({ shape: "lake", p: [0, 0], plane: true, ...threeD({ shape: "lake", b: 0 }) }), durationMs: 0 }],
    controls: ["p", "spin"],
  },
  {
    id: "shapes",
    title: "Three shapes",
    body: (
      <>
        <p>
          What can the ground look like around a flat spot? Three shapes come up again and again. In a <em>valley</em>, x² + y², it rises in every direction. At a <em>summit</em>, −x² − y², it falls in every direction.
        </p>
        <p>
          The third shape is new. On x² − y² the ground rises to the east and west, and it falls to the north and south. That is a mountain <em>pass</em>, also called a <em>saddle point</em>. A curve in the plane has nothing like it, because there you can only go left or right.
        </p>
      </>
    ),
    instruction: "Switch between the shapes, and turn each one.",
    notice: (s) => live(`${quadText(s)}: ${KIND[kindAt(s, s.p)]}.`),
    enter: [
      { to: base({ ...VALLEY, ...SIDE }), durationMs: 0, holdMs: 1300 },
      { to: { ...SUMMIT }, durationMs: 1800, holdMs: 1300 },
      { to: { ...PASS }, durationMs: 1800 },
    ],
    controls: ["shapes", "spin"],
  },
  {
    id: "map",
    title: "How to read them on a map",
    body: (
      <>
        <p>
          Now look straight down. Around a valley or a summit, the contour lines are closed rings. The rings alone don&rsquo;t say which of the two it is. You need the heights.
        </p>
        <p>
          A pass looks different. Two contour lines cross right at the flat spot. They have the height of the pass itself, and they split the map into four parts: higher, lower, higher, lower.
        </p>
      </>
    ),
    instruction: "Compare the shapes on the map.",
    notice: (s) => {
      const k = kindAt(s, s.p);
      return live(k === "pass" ? "Two lines cross at the flat spot. The level directions lie along them." : `Closed rings around ${k === "valley" ? "a valley" : "a summit"}. The other one would give exactly the same rings.`);
    },
    enter: [
      { to: base({ ...PASS, ...SIDE }), durationMs: 0, holdMs: 500 },
      { to: { yaw: 0, pitch: 90 }, durationMs: 1800 },
    ],
    controls: ["shapes", "view"],
  },
  {
    id: "predict",
    title: "Guess first: what about northwest?",
    body: (
      <>
        <p>
          Here is the flat spot of the question. You see only two cuts through the ground. To the east and west it rises like x², and to the north and south it rises like y². The rest is hidden.
        </p>
        <p>What does the ground do to the northwest?</p>
        <Predict options={["It rises too", "It stays level", "It falls"]} testId="predict-northwest" />
      </>
    ),
    instruction: "Pick an answer, then go on and see the ground.",
    notice: "Both cuts bend upward. Northwest lies exactly between two directions that rise.",
    enter: [{ to: base({ cut: "axes", hide: true }) }],
    controls: [],
  },
  {
    id: "turn",
    title: "Turn the cut around",
    body: (
      <>
        <p>
          It falls. The ground is x² + 4xy + y². Along both axes the mixed term 4xy is 0, so you don&rsquo;t see it there. To the northwest, where y = −x, it wins: x² − 4x² + x² = −2x². In direction θ, the cut bends by
        </p>
        <Formula display tex={(c) => `${c("input", "2 + 4\\sin 2\\theta")}`} />
        <p>
          That is the second derivative of the height along the cut. It is below 0 within 30° of the northwest, and within 30° of the southeast. At the edges, 105° and 165°, the ground stays level.
        </p>
      </>
    ),
    instruction: "Turn the cut with the slider, once around.",
    notice: (s) => {
      const v = bendOf(secondAt(s, s.p), s.dir);
      return live(`${toward(s.dir, true)} the bend is ${num(v)}: ${v > 0 ? "the ground rises" : v < 0 ? "the ground falls" : "the ground is exactly level"}. The blue areas are the directions that go down, a third of the whole turn.`);
    },
    enter: [
      { to: base({ cut: "one", bend: true, dir: 0 }), durationMs: 0, holdMs: 900 },
      { to: { dir: 135 }, durationMs: 3500 },
    ],
    controls: ["dir", "view", "spin"],
  },
  {
    id: "test",
    title: "One number decides",
    body: (
      <>
        <p>
          Do you have to try every direction? No. Take three second derivatives at the flat spot: the bend along x, the bend along y, and the mixed one, which you get by differentiating first for x and then for y. Combine them:
        </p>
        <Formula display tex={(c) => `D = ${c("basisI", "f_{xx}")}\\,${c("basisJ", "f_{yy}")} - f_{xy}^2`} />
        <p>
          If D is below 0, the ground bends up in some directions and down in others: a pass. If D is above 0, it bends the same way in all directions: a valley if <Formula tex={(c) => c("basisI", "f_{xx}")} /> is positive, a summit if it is negative. Here D = 2 · 2 − 4² = −12.
        </p>
      </>
    ),
    instruction: "Compare D for the four shapes.",
    notice: (s) => {
      const t = secondAt(s, s.p);
      return live(`${quadText(s)}: ${testText(t)}, ${KIND[kindAt(s, s.p)]}.`);
    },
    enter: [{ to: base({ cut: "axes", test: true }) }],
    controls: ["shapes", "spin"],
  },
  {
    id: "mixed",
    title: "Slide the mixed term",
    body: (
      <>
        <p>
          Start with the round valley x² + y², and slowly add a mixed term bxy. The two cuts along the axes never change. But the valley gets longer and longer toward the northwest and southeast, and its rings turn into long ovals.
        </p>
        <p>
          At b = 2 the ground is (x + y)². Its floor is level along a whole line, and D = 4 − b² is exactly 0. Push b any further, and the floor drops at both ends: the valley has become a pass.
        </p>
      </>
    ),
    instruction: "Slide b slowly past 2, and back.",
    notice: (s) => {
      const k = kindAt(s, [0, 0]);
      return live(`b = ${num(s.b)}: D = ${num(secondAt(s, [0, 0]).D)}. ${k === "valley" ? "Still a valley: every direction goes up." : k === "trough" ? "A flat floor: one line is level, and every other direction goes up." : "A pass: some directions go down."}`);
    },
    enter: [
      { to: base({ ...VALLEY, yaw: 0, pitch: 90 }), durationMs: 0, holdMs: 900 },
      { to: { b: 2 }, durationMs: 3000, holdMs: 1500 },
      { to: { b: 4 }, durationMs: 2500 },
    ],
    controls: ["b", "view"],
  },
  {
    id: "lake",
    title: "A lake finds the pass",
    body: (
      <>
        <p>
          Back to the first land, x³ − 3x + y². Its flat spots are a valley floor at (1, 0), 2 m below zero, and a pass at (−1, 0), 2 m above it. Fill the valley with water.
        </p>
        <p>
          The lake rises, and its shore is always a contour line. At 2 m, when it is 4 m deep, the shore closes exactly at the pass. The lake can&rsquo;t rise any further, because the water now runs over the pass to the west. A pass is the lowest way out of a valley.
        </p>
      </>
    ),
    instruction: "Fill and drain the lake with the slider. Look at it on the map too.",
    notice: (s) => live(s.water >= PASS_HEIGHT ? "At 2 m the lake is full. Its shore comes to a point at the pass, and there the water runs over." : s.water <= VALLEY_HEIGHT ? "The valley floor is at −2 m. No water yet." : `The water is at ${num(s.water)} m. Its shore is the ${num(s.water)} m contour line, and the pass is still ${num(PASS_HEIGHT - s.water)} m higher.`),
    enter: [
      { to: base({ shape: "lake", p: [1, 0], lake: true, water: -2, ...threeD({ shape: "lake", b: 0 }) }), durationMs: 0, holdMs: 700 },
      { to: { water: 2 }, durationMs: 4000 },
    ],
    controls: ["water", "view", "spin"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          No. The ground x² + 4xy + y² rises to the east, west, north and south, and still the flat spot is a pass: to the northwest and southeast it falls like −2x². Four directions are not enough.
        </p>
        <p>You need the mixed derivative as well. With it, one number is enough: D = 2 · 2 − 4² = −12 is below 0, so some directions go down.</p>
      </>
    ),
    instruction: "Turn the cut once more. Then go to Explore.",
    notice: (s) => live(`${toward(s.dir, true)} the bend is ${num(bendOf(secondAt(s, s.p), s.dir))}. Along the axes it is 2, and to the northwest it is −2.`),
    enter: [{ to: base({ cut: "one", bend: true, dir: 135 }) }],
    controls: ["dir", "spin"],
  },
];
