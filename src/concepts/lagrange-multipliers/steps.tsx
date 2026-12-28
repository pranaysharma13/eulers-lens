import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { ahead, gradientAt, heightAt, heightOf, initialState, meets, placeOf, pointText, shiftOf, spotHere, topOf, type LagrangeControl, type LagrangeState } from "./math";

type Step = GuidedStep<LagrangeState, LagrangeControl, keyof LagrangeState>;

/** The trail x + y = 3 on the oval hill, seen as a map. Every first keyframe sets every field. */
const base = (over: Partial<LagrangeState>): LagrangeState => ({ ...initialState, t: -0.9, arrows: false, graph: false, ...over });
const NW = -0.9;
const SE = 1.9;

const live = (text: string) => <span data-testid="notice-live">{text}</span>;
/** "λ = −4", "λ ≈ −0.3333" */
const lambda = (v: number) => (num(v).startsWith("≈") ? `λ ${num(v)}` : `λ = ${num(v)}`);

export const steps: readonly Step[] = [
  {
    id: "trail",
    title: "A trail across the hill",
    body: (
      <>
        <p>
          The oval hill h = 12 − x² − 2y² is 12 m high, and one square of its map is 10 m wide. A straight trail crosses it from the northwest to the southeast. It consists of all places where
        </p>
        <Formula display tex={(c) => c("input", "x + y = 3")} />
        <p>It misses the summit. On the map, it comes closest at (1.5, 1.5), and there you see the summit at a right angle to the trail.</p>
      </>
    ),
    instruction: "Walk the trail with the slider, and watch which contour lines you cross.",
    notice: (s) => live(`You are at ${pointText(placeOf(s))}. ${s.t === 0 ? "This is the closest point to the summit." : `The closest point is still ${s.t < 0 ? "ahead of" : "behind"} you, if you walk to the southeast.`}`),
    enter: [
      { to: base({ tell: false }), durationMs: 0, holdMs: 500 },
      { to: { t: SE }, durationMs: 3500, holdMs: 400 },
      { to: { t: 0 }, durationMs: 1500 },
    ],
    controls: ["walk"],
  },
  {
    id: "predict",
    title: "Guess first: where are you highest?",
    body: (
      <>
        <p>You walk from the northwest to the southeast. First you go up, and later you go down again. When do you reach the highest point of the trail?</p>
        <Predict options={["Before the closest point", "Exactly there", "After it"]} testId="predict-top" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "The contour lines are ovals. Look at how they cross the trail near the closest point.",
    enter: [{ to: base({ tell: false, t: 0 }) }],
    controls: [],
  },
  {
    id: "after",
    title: "After it",
    body: (
      <>
        <p>At the closest point you are 5.25 m up. But you are still climbing. The top of the trail comes later, at (2, 1), and it is 6 m high. Put y = 3 − x into the formula for h to check:</p>
        <Formula display tex={(c) => `${c("output", "h")} = 12 - x^2 - 2(3-x)^2 = 6 - 3(x-2)^2`} />
        <p>The hill is longer from east to west. So going a little further east costs you less height than going south wins you.</p>
      </>
    ),
    instruction: "Walk past both points, and compare them on the graph.",
    notice: (s) => {
      const way = ahead(s);
      return live(`At ${pointText(placeOf(s))} you are ${num(heightOf(s))} m up. ${way === "level" ? "This is the highest point of the trail." : `Going southeast, you ${way === "up" ? "still climb" : "go down"}.`}`);
    },
    enter: [
      { to: base({ graph: true, t: NW }), durationMs: 0, holdMs: 600 },
      { to: { t: 0 }, durationMs: 2000, holdMs: 1200 },
      { to: { t: 0.5 }, durationMs: 1500 },
    ],
    controls: ["walk", "view", "spin"],
  },
  {
    id: "touch",
    title: "Crossing or touching",
    body: (
      <>
        <p>
          You can find the top without walking. Take a contour line low on the hill and raise it. At 3 m it crosses the trail at two places. Between them, the trail is higher than 3 m.
        </p>
        <p>
          Higher up, the two places move together. At 6 m they meet: the line only <em>touches</em> the trail. No higher line reaches it. So at the top, the trail runs along a contour line for a moment instead of crossing it.
        </p>
      </>
    ),
    instruction: "Raise the line until it just loses the trail.",
    notice: (s) => {
      const n = meets(s, s.level);
      return live(n === 2 ? `The ${num(s.level)} m line crosses the trail twice. Part of the trail is higher.` : n === 1 ? "The 6 m line touches the trail at (2, 1) and doesn’t cross it. That is the top." : `The ${num(s.level)} m line doesn’t reach the trail. The whole trail is lower.`);
    },
    enter: [
      { to: base({ line: "level", level: 3, closest: false, t: 0.5 }), durationMs: 0, holdMs: 1200 },
      { to: { level: 6 }, durationMs: 3500 },
    ],
    controls: ["level"],
  },
  {
    id: "arrows",
    title: "Two arrows in line",
    body: (
      <>
        <p>
          Now with arrows. The gradient <Formula tex={(c) => c("vector", "\\nabla h")} /> is at a right angle to the contour line. The trail is a contour line too, of g = x + y. Its gradient <Formula tex={(c) => `${c("input", "\\nabla g")} = (1, 1)`} /> is at a right angle to the trail, all the way along.
        </p>
        <p>At the top, trail and contour line have the same direction. So both arrows lie on one line, and one is a multiple of the other:</p>
        <Formula display tex={(c) => `${c("vector", "\\nabla h")} = \\lambda\\,${c("input", "\\nabla g")}`} />
        <p>The number λ (lambda) is called the <em>Lagrange multiplier</em>.</p>
      </>
    ),
    instruction: "Walk along the trail. Where do the arrows line up?",
    notice: (s) => {
      const here = spotHere(s);
      return live(here ? `At ${pointText(here.p)}, ∇h = ${pointText(gradientAt(s.hill, here.p))} is ${num(here.lambda)} times ∇g. Neither way along the trail goes up.` : `At ${pointText(placeOf(s))}, ∇h leans to the ${ahead(s) === "up" ? "southeast" : "northwest"} side, so walking that way takes you up.`);
    },
    enter: [
      { to: base({ arrows: true, t: -0.5, closest: false }), durationMs: 0, holdMs: 900 },
      { to: { t: 0.5 }, durationMs: 3000 },
    ],
    controls: ["walk"],
  },
  {
    id: "solve",
    title: "Solve it",
    body: (
      <>
        <p>That gives a recipe without a picture. The arrows line up, and the place is on the trail:</p>
        <Formula display tex={(c) => `\\begin{aligned} ${c("vector", "-2x")} &= \\lambda\\cdot ${c("input", "1")}\\\\ ${c("vector", "-4y")} &= \\lambda\\cdot ${c("input", "1")}\\\\ ${c("input", "x + y")} &= 3 \\end{aligned}`} />
        <p>The first two lines say that −2x = −4y, so x = 2y. With x + y = 3 this gives y = 1 and x = 2. Then λ = −4. This is the top you found on foot, and only this place solves all three equations.</p>
      </>
    ),
    instruction: "Try other places. The equations fail everywhere except at (2, 1).",
    notice: (s) => {
      const [gx, gy] = gradientAt(s.hill, placeOf(s));
      return live(`At ${pointText(placeOf(s))}: −2x = ${num(gx)} and −4y = ${num(gy)}. ${gx === gy ? "They are equal, so λ = −4 solves both." : "They differ, so no λ solves both."}`);
    },
    enter: [{ to: base({ arrows: true, t: 0.5, closest: false }) }],
    controls: ["walk", "next"],
  },
  {
    id: "loop",
    title: "A round trail",
    body: (
      <>
        <p>
          Now a round trail, 2 squares around (1, 0), so g = (x − 1)² + y² = 4. The same recipe finds four places: the arrows line up at 11 m, at 3 m, and twice at 2 m.
        </p>
        <p>
          The 11 m place is the highest point of the trail, and the two at 2 m are the lowest. The one at 3 m is only a small top: higher than the trail right beside it. So the equations just name candidates. Compare their heights to find the highest.
        </p>
      </>
    ),
    instruction: "Visit the four places with the button.",
    notice: (s) => {
      const here = spotHere(s);
      if (!here) return live(`At ${pointText(placeOf(s))} the arrows don’t line up. Height: ${num(heightOf(s))} m.`);
      return live(`At ${pointText(here.p)} the arrows line up, ${lambda(here.lambda)}. ${here.kind === "highest" ? "This is the highest point of the trail, 11 m." : here.kind === "lowest" ? "This is a lowest point of the trail, 2 m." : "This is a small top, 3 m: higher than the trail beside it, but not the highest point."}`);
    },
    enter: [
      { to: base({ trail: "loop", arrows: true, spots: true, graph: true, turn: 0 }), durationMs: 0, holdMs: 700 },
      { to: { turn: 360 }, durationMs: 6000, holdMs: 400 },
      { to: { turn: 0 }, durationMs: 0 },
    ],
    controls: ["next", "walk"],
  },
  {
    id: "worth",
    title: "What λ is worth",
    body: (
      <>
        <p>
          Back to the straight trail with λ = −4. This number has a meaning. Move the whole trail to the east, from x + y = 3 to x + y = 3.3. Then λ predicts how its top changes: −4 · 0.3 = −1.2 m.
        </p>
        <p>The real change is −1.26 m. For a move of only 0.03 squares, the prediction is −0.12 m and the real change −0.1206 m. So λ is the rate at which the best height changes with c.</p>
      </>
    ),
    instruction: "Compare the three moves with the buttons. Then try moves to the west.",
    notice: (s) => {
      const d = shiftOf(s.c);
      return live(d.move === 0 ? "The trail is where it was, and its top is at 6 m." : `Moved ${num(Math.abs(d.move))} squares to the ${d.move > 0 ? "east" : "west"}: λ predicts ${d.predicted > 0 ? "+" : ""}${num(d.predicted)} m, and the top really changes by ${d.real > 0 ? "+" : ""}${num(d.real)} m, to ${num(topOf(s).h)} m.`);
    },
    enter: [
      { to: base({ follow: true, t: 0.5, ghost: true, closest: false }), durationMs: 0, holdMs: 900 },
      { to: { c: 3.3 }, durationMs: 1800 },
    ],
    controls: ["shift"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          No. On the trail x + y = 3, the closest point (1.5, 1.5) is 5.25 m up, but the highest point is (2, 1), at 6 m. On a round hill, whose contour lines are circles around the summit, the closest point would also be the highest.
        </p>
        <p>What counts is where the trail touches a contour line. There ∇h and ∇g lie on one line.</p>
      </>
    ),
    instruction: "Switch to the round hill, and see the two points meet. Then go to Explore.",
    notice: (s) => {
      const top = topOf(s);
      return live(s.hill === "oval" ? `Oval hill: the highest point is ${pointText(top.p)}, ${num(top.h)} m. The closest one is only ${num(heightAt(s.hill, [1.5, 1.5]))} m up.` : `Round hill: the contour lines are circles, and ${pointText(top.p)} is both the closest and the highest point, ${num(top.h)} m.`);
    },
    enter: [{ to: base({ follow: true, t: 0.5, arrows: true, line: "under" }) }],
    controls: ["hill"],
  },
];
