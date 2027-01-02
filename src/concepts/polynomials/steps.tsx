import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { big, num } from "@/lib/math/terms";
import { EXAMPLES, heightAt, initialState, leftOver, meetings, named, polyText, rootsOf, shareText, timesWord, worked, type PolyControl, type PolyState } from "./math";

type Step = GuidedStep<PolyState, PolyControl, keyof PolyState>;

/** Every first keyframe sets every field; steps override what they need. */
const scene = (over: Partial<PolyState>): PolyState => ({ ...initialState, a: 0.5, r1: -2, r2: 1, r3: 5, n: 3, level: 0, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

const SHAPES = ["a line, and it never turns", "a parabola, and it turns once", "it goes up, down and up again: 2 turns", "a W shape with 3 turns"];

export const steps: readonly Step[] = [
  {
    id: "powers",
    title: "Add some powers",
    body: (
      <>
        <p>
          Take powers of x, multiply each one by a number, and add them. What you get is a <strong>polynomial</strong>. The highest power in it is its <strong>degree</strong>.
        </p>
        <p>
          You know the first two already. Degree 1 is a line, and degree 2 is a parabola. With every degree there is room for one more turn: a cubic, which has degree 3, can turn twice. It can also turn less often. The
          curve of plain x³ never turns.
        </p>
      </>
    ),
    instruction: "Go through the degrees from 1 to 4.",
    notice: (s) => live(`${polyText(EXAMPLES[s.deg])} has degree ${s.deg}: ${SHAPES[s.deg - 1]}.`),
    enter: [{ to: scene({ look: "powers", deg: 1 }), durationMs: 0, holdMs: 900 }, { to: { deg: 2 }, durationMs: 0, holdMs: 900 }, { to: { deg: 3 }, durationMs: 0 }],
    controls: ["deg"],
  },
  {
    id: "product",
    title: "A product shows its roots",
    body: (
      <>
        <p>
          A <strong>root</strong> is a place where the height is 0. In a long sum you can&rsquo;t see the roots. In a product you can, because a product is 0 exactly when one of its factors is 0.
        </p>
        <Formula display tex={(c) => `\\begin{aligned} &(x + 2)(x - 1)(x - 5) = 0 \\\\ &\\text{at } x = ${c("input", "-2")},\\ ${c("input", "1")},\\ ${c("input", "5")} \\end{aligned}`} />
        <p>Watch the signs. The factor x + 2 is 0 at minus 2. If you multiply the three factors out, you get x³ first, and then lower powers. So this is a cubic.</p>
      </>
    ),
    instruction: "Move along the axis and watch the three factors.",
    notice: (s) => live(`At ${named("x", s.x)} the factors give ${worked(s, s.x)}.${s.r1 === s.x || s.r2 === s.x || s.r3 === s.x ? " One factor is 0, so this is a root." : ""}`),
    enter: [{ to: scene({ look: "roots", a: 1, x: 3 }), durationMs: 0, holdMs: 900 }, { to: { x: 1 }, durationMs: 1400 }],
    controls: ["x"],
  },
  {
    id: "scale",
    title: "One number is still free",
    body: (
      <>
        <p>
          Three roots don&rsquo;t settle the curve yet. Put a number a in front. Every height is multiplied by a, and a height of 0 stays 0. So the roots stay where they are, and everything between them stretches.
        </p>
        <Formula display tex={(c) => `${c("output", "a")}\\,(x + 2)(x - 1)(x - 5)`} />
        <p>
          One more point settles it. At x = 0 the three factors give 2 · (−1) · (−5) = 10. The curve in the question is at height 5 there, so 10a = 5, and a = ½.
        </p>
      </>
    ),
    instruction: "Change a. Try a negative number too.",
    notice: (s) => live(`At x = 0 the curve is ${num(s.a).startsWith("≈") ? "≈" : "at"} ${big(heightAt(s, 0)).replace("≈ ", "")}. The roots are still −2, 1 and 5.`),
    enter: [{ to: scene({ look: "scale", a: 1 }), durationMs: 0, holdMs: 800 }, { to: { a: 0.5 }, durationMs: 1400 }],
    controls: ["a"],
  },
  {
    id: "predict",
    title: "Guess first: two roots meet",
    body: (
      <>
        <p>
          Now leave the question for a moment and play with the roots. The curve crosses the axis at 1 on its way down, and at 5 on its way up again. Push these two roots toward each other until they meet at 3.
        </p>
        <p>What does the curve do at 3?</p>
        <Predict options={["It crosses the axis", "It touches and turns back", "It comes off the axis"]} testId="predict-meet" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "Between 1 and 5 the curve is below the axis. What happens to that part when the two roots come closer?",
    enter: [{ to: scene({ look: "guess" }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "touch",
    title: "Two crossings cancel",
    body: (
      <>
        <p>
          It <strong>touches</strong>. Each factor changes its sign once, at its own root. At 1 the height goes from + to −, and at 5 back to +. When both changes happen in the same place, they undo each other.
        </p>
        <Formula display tex={(c) => `\\tfrac{1}{2}(x + 2)${c("input", "(x - 3)^2")}`} />
        <p>
          This is a <strong>double root</strong>, and a square is never negative. With three roots in one place there are three changes, so the sign does change. The curve crosses, but it lies flat on the axis as it does.
        </p>
      </>
    ),
    instruction: "Let two roots meet at 3, and then all three.",
    notice: (s) => {
      const places = new Set(rootsOf(s)).size;
      if (places === 1) return live("All three roots are at 3: below the axis on the left, above on the right. The sign changes, so the curve crosses.");
      if (places === 2) return live("Nothing is left of the part below the axis. There is a + on both sides of 3, so the curve touches and turns back.");
      const gap = s.r3 - s.r2;
      return live(Number.isInteger(s.r2) && Number.isInteger(s.r3) ? `Between ${num(s.r2)} and ${num(s.r3)} the curve is below the axis. That part is ${num(gap)} wide.` : "The roots are moving, and the parts between them change their width.");
    },
    enter: [{ to: scene({ look: "touch" }), durationMs: 0, holdMs: 900 }, { to: { r2: 3, r3: 3 }, durationMs: 2000 }],
    controls: ["meet"],
  },
  {
    id: "far",
    title: "Far out, only the top power counts",
    body: (
      <>
        <p>
          Near the roots every part of the sum matters. Far away the highest power wins, because it has one more factor x than the next one. At x = 100 our curve has about 96% of the height of ½x³ alone.
        </p>
        <p>
          So the top power decides how a curve ends. For an odd degree the two ends go in opposite directions. For an even degree they go the same way. A minus in front turns both around.
        </p>
      </>
    ),
    instruction: "Zoom out step by step.",
    notice: (s) => live(`At ${named("x", s.wide)} the curve is ${big(heightAt(s, s.wide)).startsWith("≈") ? "" : "at "}${big(heightAt(s, s.wide))} and ½x³ is ${big(0.5 * s.wide ** 3).startsWith("≈") ? "" : "at "}${big(0.5 * s.wide ** 3)}. That is ${shareText(s)} of it.`),
    enter: [{ to: scene({ look: "far", wide: 6 }), durationMs: 0, holdMs: 1000 }, { to: { wide: 20 }, durationMs: 1400, holdMs: 700 }, { to: { wide: 100 }, durationMs: 1600 }],
    controls: ["wide"],
  },
  {
    id: "level",
    title: "Slide a level line",
    body: (
      <>
        <p>
          Here is another cubic, x³ + 3x². How often does a level line meet it? The line at height 2 meets it three times. Push it up to 4, and two of these places run into each other at the top of the hill. Higher up only
          one is left.
        </p>
        <p>
          Once, twice or three times: no line meets a cubic more often. Meeting the level 2 means x³ + 3x² − 2 = 0, and that is a cubic too. So the question is why a cubic can&rsquo;t have a fourth root.
        </p>
      </>
    ),
    instruction: "Drag the line up and down.",
    notice: (s) => {
      const { count } = meetings(s);
      return live(`The line at ${named("height", s.level).replace("= ", "")} meets the curve ${timesWord(count)}.${s.level === 4 ? " It touches the top of the hill." : s.level === 0 ? " It touches the bottom of the valley." : ""}`);
    },
    enter: [{ to: scene({ look: "level", r1: -3, r2: 0, r3: 0, a: 1, level: -1 }), durationMs: 0, holdMs: 900 }, { to: { level: 2 }, durationMs: 1500, holdMs: 1100 }, { to: { level: 4 }, durationMs: 1000 }],
    controls: ["level"],
  },
  {
    id: "factor",
    title: "Every root takes one factor",
    body: (
      <>
        <p>
          A product shows its roots. It also works the other way around: if 1 is a root, then x − 1 is a factor, and you can divide it out.
        </p>
        <Formula display tex={(c) => `\\begin{aligned} &x^3 - 4x^2 - 7x + 10 \\\\ &\\quad = ${c("input", "(x - 1)")}\\,(x^2 - 3x - 10) \\end{aligned}`} />
        <p>
          What is left has one degree less. Each further root takes another factor: x + 2, then x − 5. After three roots only the number 1 is left, and it has no roots. So a polynomial of degree n has{" "}
          <strong>at most n roots</strong>.
        </p>
      </>
    ),
    instruction: "Take out the factors one at a time.",
    notice: (s) => live(s.out === 0 ? "Nothing is taken out yet: degree 3, with the roots −2, 1 and 5." : `${s.out === 1 ? "One factor is" : `${s.out === 2 ? "Two" : "Three"} factors are`} out. What is left is ${polyText(leftOver(s.out))}, and its degree is ${3 - s.out}.`),
    enter: [{ to: scene({ look: "factor", a: 1, out: 0 }), durationMs: 0, holdMs: 1200 }, { to: { out: 1 }, durationMs: 0 }],
    controls: ["out"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          The roots give three factors, and a cubic has no room for more. The point (0, 5) gives the ½. So there is only one such curve:
        </p>
        <Formula display tex={(c) => `\\begin{aligned} y &= \\tfrac{1}{2}(x + 2)(x - 1)(x - 5) \\\\ \\text{at } x = 3: \\; y &= \\tfrac{1}{2} \\cdot 5 \\cdot 2 \\cdot (-2) = ${c("output", "-10")} \\end{aligned}`} />
        <p>
          At x = 3 the height is <strong>−10</strong>: the curve is 10 below the axis. If you forget the ½, you get −20.
        </p>
      </>
    ),
    instruction: "Drag the dot to other places.",
    notice: (s) => live(`At ${named("x", s.x)}: ${worked(s, s.x)}.`),
    enter: [{ to: scene({ look: "answer", x: 0 }), durationMs: 0, holdMs: 900 }, { to: { x: 3 }, durationMs: 1500 }],
    controls: ["x"],
  },
];
