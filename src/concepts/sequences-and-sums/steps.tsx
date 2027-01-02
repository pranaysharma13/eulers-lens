import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { big } from "@/lib/math/terms";
import { halfSum, halfText, initialState, stairs, term, termWork, type SeqControl, type SeqState } from "./math";

type Step = GuidedStep<SeqState, SeqControl, keyof SeqState>;

/** Every first keyframe sets every field; steps override what they need. */
const scene = (over: Partial<SeqState>): SeqState => ({ ...initialState, kind: "add", first: 1, d: 1, q: 2, n: 5, fit: 0, why: false, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "steps",
    title: "Steady steps",
    body: (
      <>
        <p>
          A <strong>sequence</strong> is a list of numbers in a fixed order. Each number in it is a <strong>term</strong>. In 3, 7, 11, 15 you always add 4. That is an <em>arithmetic</em> sequence, and its dots lie on a
          line.
        </p>
        <p>What is the 10th term? You start at the first, so you take 9 steps, not 10:</p>
        <Formula display tex={(c) => `${c("point", "3")} + 9 \\cdot ${c("input", "4")} = ${c("output", "39")}`} />
        <p>To get to term n you take n − 1 steps.</p>
      </>
    ),
    instruction: "Add more terms and count the steps.",
    notice: (s) => live(s.n === 1 ? "Term 1 is the start: 3, with no step at all." : `Term ${s.n} is ${termWork(s, s.n)}. That takes ${s.n - 1} ${s.n === 2 ? "step" : "steps"}.`),
    enter: [{ to: scene({ look: "steps", first: 3, d: 4, n: 1 }), durationMs: 0, holdMs: 600 }, { to: { n: 5 }, durationMs: 2400 }],
    controls: ["n"],
  },
  {
    id: "factors",
    title: "Steady factors",
    body: (
      <>
        <p>
          Now multiply instead. 3, 6, 12, 24 doubles at every step. This is a <em>geometric</em> sequence, and its dots lie on a curve of exponential growth.
        </p>
        <Formula display tex={(c) => `\\text{term } n = ${c("point", "3")} \\cdot ${c("input", "2")}^{n-1}`} />
        <p>
          The exponent is n − 1 for the same reason as before: that is how many steps you take from the first term. Nearly everything on this page is about these two kinds. Most of it is about adding up their terms.
        </p>
      </>
    ),
    instruction: "Add more terms and watch the steps grow.",
    notice: (s) => live(s.n === 1 ? "Term 1 is the start: 3, not doubled yet." : `Term ${s.n} is ${termWork(s, s.n)}. The last step added ${term(s, s.n) - term(s, s.n - 1)}.`),
    enter: [{ to: scene({ look: "factors", kind: "times", first: 3, n: 1 }), durationMs: 0, holdMs: 600 }, { to: { n: 5 }, durationMs: 2400 }],
    controls: ["n"],
  },
  {
    id: "predict",
    title: "Guess first: how many blocks?",
    body: (
      <>
        <p>
          Back to the staircase. The first column has 1 block and the last one has 40. Each column has one more than the one before. So you need 1 + 2 + 3 and so on, up to 40.
        </p>
        <p>Don&rsquo;t add it up. Look at the picture and guess.</p>
        <Predict options={["Below 1,000", "1,000 to 2,000", "Above 2,000"]} testId="predict-blocks" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "A full square of 40 by 40 blocks would have 1,600. How much of it does the staircase fill?",
    enter: [{ to: scene({ look: "guess", n: 40 }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "pair",
    title: "Two staircases make a rectangle",
    body: (
      <>
        <p>
          Take a second staircase, turn it upside down and put it on top. A short column meets a long one, and every pair has the same height: 1 + 40, 2 + 39, 3 + 38. That makes a rectangle, 40 wide and 41 high.
        </p>
        <Formula display tex={(c) => `${c("area", "1 + 2 + \\dots + 40")} = \\frac{40 \\cdot 41}{2} = 820`} />
        <p>
          This works for every sequence with steady steps. First plus last is the height of the rectangle, so the sum is the number of terms times the average of the first and the last.
        </p>
      </>
    ),
    instruction: "Put the second staircase on top. Then change the number of columns.",
    notice: (s) => live(s.fit === 1 ? `${s.n} columns, each ${s.n + 1} high: ${big(s.n * (s.n + 1))} blocks in two staircases, ${big(stairs(s.n))} in one.` : "The second staircase is as big as the first. It fits exactly into what is missing."),
    enter: [{ to: scene({ look: "pair", n: 40 }), durationMs: 0, holdMs: 800 }, { to: { fit: 1 }, durationMs: 1800 }],
    controls: ["fit", "n"],
  },
  {
    id: "double",
    title: "A sum of doublings",
    body: (
      <>
        <p>With steady factors the trick is another one. Add up 1 + 2 + 4 + 8 + 16. You get 31, and that is one less than the next doubling, 32.</p>
        <p>
          It is no accident. Put the missing 1 in front: 1 + 1 makes 2. With the 2 it makes 4, with the 4 it makes 8, and so on until the end. So the whole sum plus 1 is the next doubling.
        </p>
        <Formula display tex={(c) => `${c("area", "1 + 2 + 4 + \\dots + 2^{9}")} = 2^{10} - 1 = 1023`} />
      </>
    ),
    instruction: "Add more doublings.",
    notice: (s) => live(`With ${s.n} ${s.n === 1 ? "term" : "terms"} the sum is ${big(2 ** s.n - 1)}, and the next doubling is ${big(2 ** s.n)}. Exactly 1 is missing.`),
    enter: [{ to: scene({ look: "double", kind: "times", n: 1 }), durationMs: 0, holdMs: 700 }, { to: { n: 5 }, durationMs: 2400 }],
    controls: ["n"],
  },
  {
    id: "half",
    title: "A factor below 1",
    body: (
      <>
        <p>
          Now each piece is half as long as the one before: 1 + 1/2 + 1/4 + 1/8. You can add more pieces forever. But the sum never gets past 2, because each piece fills only half of the gap that is still there.
        </p>
        <Formula display tex={(c) => `${c("area", "1 + \\tfrac{1}{2} + \\tfrac{1}{4} + \\dots + \\tfrac{1}{2^{n-1}}")} = 2 - \\tfrac{1}{2^{n-1}}`} />
        <p>
          With enough pieces you get as close to 2 as you like. In this sense the whole endless sum <strong>is</strong> 2.
        </p>
      </>
    ),
    instruction: "Add more pieces and watch the gap.",
    notice: (s) => live(`With ${s.n} ${s.n === 1 ? "piece" : "pieces"} the sum is ${halfSum(s.n).text}. The gap up to 2 is ${halfText(s.n - 1)}, as long as the last piece.`),
    enter: [{ to: scene({ look: "half", kind: "times", q: 0.5, n: 1 }), durationMs: 0, holdMs: 700 }, { to: { n: 5 }, durationMs: 2400 }],
    controls: ["n"],
  },
  {
    id: "differences",
    title: "Look at the differences",
    body: (
      <>
        <p>
          Some lists have neither steady steps nor steady factors. Then look at the steps themselves. 1, 4, 9, 16 grow by 3, 5 and 7. And these grow by 2 each time.
        </p>
        <p>
          You can see it in a square. The next square has one more border around two sides, and each border is 2 blocks longer than the last. So the odd numbers add up to squares:
        </p>
        <Formula display tex={(c) => `1 + 3 + 5 + 7 = ${c("area", "4^2")}`} />
        <p>
          If the differences <em>of the differences</em> stay the same, and aren&rsquo;t 0, the rule is a polynomial of degree 2.
        </p>
      </>
    ),
    instruction: "Make the square bigger, one border at a time.",
    notice: (s) => live(s.n === 1 ? "The first square is a single block." : `From ${(s.n - 1) ** 2} to ${s.n ** 2} the square grows by ${2 * s.n - 1}. The next border has ${2 * s.n + 1} blocks.`),
    enter: [{ to: scene({ look: "diff", n: 1 }), durationMs: 0, holdMs: 700 }, { to: { n: 5 }, durationMs: 2600 }],
    controls: ["n"],
  },
  {
    id: "collapse",
    title: "A sum that collapses",
    body: (
      <>
        <p>
          Here is a sum that looks bad: 1/(1·2) + 1/(2·3) + 1/(3·4) and so on up to 1/(9·10). But every part is a small difference:
        </p>
        <Formula display tex="\frac{1}{2 \cdot 3} = \frac{1}{2} - \frac{1}{3}" />
        <p>
          Write them all like that, and each number that is taken away comes right back. Only the two ends are left: 1 − 1/10. The general idea is that small changes add up to the whole change. Calculus is built on it: that
          is what its fundamental theorem says about areas.
        </p>
      </>
    ),
    instruction: "Change the number of parts.",
    notice: (s) => live(`${s.n} ${s.n === 1 ? "part" : "parts"} together make 1 − 1/${s.n + 1} = ${s.n}/${s.n + 1}. ${s.n === 1 ? "There is nothing to cancel yet." : "Everything in between cancels."}`),
    enter: [{ to: scene({ look: "collapse", n: 1 }), durationMs: 0, holdMs: 700 }, { to: { n: 9 }, durationMs: 2800 }],
    controls: ["n"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          The staircase has <strong>820</strong> blocks. Two of them make a rectangle of 40 × 41 = 1,640, and you need half of it.
        </p>
        <p>
          The quick guess &ldquo;half of a 40 by 40 square&rdquo; gives 800. It is 20 short, because the staircase also has the blocks on the diagonal: 40 of them, and half of each is missing in that guess. With a
          hundred columns it would be 100 × 101 ÷ 2 = 5,050, and you could still do it in your head.
        </p>
      </>
    ),
    instruction: "Try staircases of other sizes.",
    notice: (s) => live(`${s.n} columns: ${s.n} × ${s.n + 1} ÷ 2 = ${big(stairs(s.n))} blocks.`),
    enter: [{ to: scene({ look: "answer", n: 40, fit: 1 }), durationMs: 0 }],
    controls: ["n"],
  },
];
