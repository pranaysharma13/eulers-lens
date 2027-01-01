import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { eq, num, tidy } from "@/lib/math/terms";
import { between, bothSides, fits, initialState, signWord, together, verdict, within, type FitControl, type FitState } from "./math";

type Step = GuidedStep<FitState, FitControl, keyof FitState>;

/** Every first keyframe sets every field; steps override what they need. */
const scene = (over: Partial<FitState>): FitState => ({ ...initialState, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "try",
    title: "Try a few",
    body: (
      <>
        <p>
          Is 3 bigger than its square? No, 3² = 9. Negative numbers don&rsquo;t work either: −2 is below 0, and (−2)² = 4 is above it. And 1 is exactly as big as 1².
        </p>
        <p>
          But 1/2 works: its square is only 1/4. So the answer to our question isn&rsquo;t one number. An <strong>inequality</strong> like x &gt; x² is true for some numbers and false for others. To solve it
          means to find <em>all</em> numbers that fit.
        </p>
      </>
    ),
    instruction: "Drag x. Where does its square lie to the left of it?",
    notice: (s) => live(verdict(s.x)),
    enter: [{ to: scene({ look: "try", x: 3 }), durationMs: 0, holdMs: 1100 }, { to: { x: -2 }, durationMs: 1700, holdMs: 1100 }, { to: { x: 0.5 }, durationMs: 1300 }],
    controls: ["x"],
  },
  {
    id: "both-sides",
    title: "The same on both sides",
    body: (
      <>
        <p>
          Start with an easier one: x + 3 &gt; 5. With an equation you may take the same number away from both sides. Here you may too. Everything on the line moves together, so what was on the right stays on
          the right.
        </p>
        <Formula display tex={(c) => `x + 3 - ${c("input", "3")} > 5 - ${c("input", "3")} \\;\\;\\Longrightarrow\\;\\; x > 2`} />
        <p>
          All numbers above 2 fit, and 2 itself doesn&rsquo;t. The picture shows that with an <strong>open dot</strong>. For x ≥ 2 the end would count as well, and the dot would be filled.
        </p>
      </>
    ),
    instruction: "Subtract more or less. Which amount leaves x alone?",
    notice: (s) => live(s.d === 0 ? "Nothing subtracted yet: x + 3 > 5." : `Both sides less ${num(s.d)}: ${bothSides(s.d)}.${s.d === 3 ? " Now x stands alone." : ""}`),
    enter: [{ to: scene({ look: "both", d: 0 }), durationMs: 0, holdMs: 700 }, { to: { d: 3 }, durationMs: 1800 }],
    controls: ["d"],
  },
  {
    id: "half-turn",
    title: "The half turn",
    body: (
      <>
        <p>
          Multiplying both sides by a positive number also keeps the order. A negative number does not. Times −1 is a half turn around 0, and a half turn swaps left and right. So 2 &lt; 5, but −2 &gt; −5.
        </p>
        <p>That is why the sign flips when you multiply or divide by a negative number:</p>
        <Formula display tex={(c) => `\\begin{aligned} 3 - 2x &> 7 \\\\ -2x &> 4 \\\\ x &\\mathrel{${c("slope", "<")}} -2 \\end{aligned}`} />
        <p>Check with one number: for x = −3 the left side is 9, and 9 is bigger than 7.</p>
      </>
    ),
    instruction: "Turn the two numbers, and turn them back.",
    notice: "Before the turn, 5 is on the right of 2. After it, −5 is on the left of −2. Every pair of numbers changes places like this, so < becomes >.",
    enter: [{ to: scene({ look: "turn" }), durationMs: 0, holdMs: 800 }, { to: { turn: 1 }, durationMs: 2000 }],
    controls: ["turn"],
  },
  {
    id: "within",
    title: "Within 2 of 3",
    body: (
      <>
        <p>
          The <strong>size</strong> |x| is how far x is from 0. In the same way |x − 3| is how far x is from 3. So you can read |x − 3| &lt; 2 as a sentence: x is less than 2 away from 3.
        </p>
        <Formula display tex={(c) => `|x - ${c("point", "3")}| < ${c("input", "2")} \\iff ${c("area", "1 < x < 5")}`} />
        <p>
          Go 2 to the left and 2 to the right, and everything in between fits. People say the same as &ldquo;3, give or take 2&rdquo;.
        </p>
      </>
    ),
    instruction: "Drag the middle, then the right end.",
    notice: (s) => live(`${within(s)} means ${between(tidy(s.a - s.r), tidy(s.a + s.r))}. The ends are ${eq(s.r).startsWith("≈") ? "" : "exactly "}${num(s.r)} away, so they don’t count.`),
    enter: [{ to: scene({ look: "within", a: 3, r: 0.5 }), durationMs: 0, holdMs: 500 }, { to: { r: 2 }, durationMs: 1500 }],
    controls: ["a", "r"],
  },
  {
    id: "predict",
    title: "Guess first: divide by x?",
    body: (
      <>
        <p>
          Back to x &gt; x². Someone says: &ldquo;Easy. Divide both sides by x. That leaves 1 &gt; x. So every number below 1 is bigger than its square.&rdquo;
        </p>
        <p>What do you think of that answer?</p>
        <Predict options={["It is right", "It lets in too many", "It leaves some out"]} testId="predict-divide" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "You have tried a few numbers already. Hold them against this answer.",
    enter: [{ to: scene({ look: "guess" }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "trap",
    title: "The trap",
    body: (
      <>
        <p>
          It lets in too many. −3 is below 1, but it is not bigger than 9. What went wrong? For a <em>negative</em> x, dividing by x turns the sign around, and then you get 1 &lt; x. No negative number does
          that.
        </p>
        <p>
          A letter doesn&rsquo;t show whether it is positive or negative. So never divide or multiply an inequality by something whose sign you don&rsquo;t know. And for x = 0 you can&rsquo;t divide at all.
        </p>
      </>
    ),
    instruction: "Drag the number. Where do the two lines disagree?",
    notice: (s) => {
      const at = together(`x = ${num(s.x)}`).replace("≈ x =", "x ≈");
      if (s.x >= 1) return live(`${at}: not below 1, and not bigger than its square. Both lines say no.`);
      return live(`${at}: below 1, and ${fits(s.x) ? "really bigger than its square. Both lines say yes." : "still not bigger than its square. It got in by mistake."}`);
    },
    enter: [{ to: scene({ look: "trap", x: 0.5 }), durationMs: 0, holdMs: 1100 }, { to: { x: -3 }, durationMs: 1900 }],
    controls: ["x"],
  },
  {
    id: "signs",
    title: "The sign chart",
    body: (
      <>
        <p>
          Here is a way without dividing. Bring everything to one side, and write it as a product:
        </p>
        <Formula display tex={(c) => `\\begin{aligned} x > x^2 &\\iff x - x^2 > 0 \\\\ &\\iff ${c("area", "x(1 - x) > 0")} \\end{aligned}`} />
        <p>
          A product is positive when both factors have the same sign. The factor x changes its sign at 0, and 1 − x changes it at 1. So 0 and 1 cut the line into three parts. In each part you only multiply
          signs, and only the middle one gives a plus.
        </p>
      </>
    ),
    instruction: "Move x through the three parts.",
    notice: (s) => {
      const [u, v] = [tidy(s.x), tidy(1 - s.x)];
      return live(`x ${eq(u)} is ${signWord(u)}, 1 − x ${eq(v)} is ${signWord(v)}. So the product is ${signWord(u * v)}${u * v > 0 ? ": this number fits" : ""}.`);
    },
    enter: [{ to: scene({ look: "signs", x: -1 }), durationMs: 0, holdMs: 1000 }, { to: { x: 2 }, durationMs: 2600, holdMs: 700 }, { to: { x: 0.5 }, durationMs: 1400 }],
    controls: ["x"],
  },
  {
    id: "graphs",
    title: "The same thing as graphs",
    body: (
      <>
        <p>
          You can also see it. Draw the line y = x and the parabola y = x². At every x, the line is as high as the number, and the parabola as high as its square. So &ldquo;bigger than its square&rdquo; means: here
          the line is <strong>above</strong> the parabola.
        </p>
        <p>
          The two meet where x = x², at 0 and at 1. There the line changes sides. That is why it pays to solve the <em>equation</em> first. It tells you where the stretches begin and end.
        </p>
      </>
    ),
    instruction: "Drag the dot on the axis and compare the two heights.",
    notice: (s) => {
      const [u, v] = [tidy(s.x), tidy(s.x * s.x)];
      return live(`Above x ${eq(u)} the line has the height ${num(u)} and the parabola ${num(v)}. ${u > v ? "The line is higher." : u === v ? "They meet." : "The parabola is higher."}`);
    },
    enter: [{ to: scene({ look: "graphs", x: -1 }), durationMs: 0, holdMs: 700 }, { to: { x: 1.5 }, durationMs: 2400, holdMs: 600 }, { to: { x: 0.5 }, durationMs: 1200 }],
    controls: ["x"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          The numbers that are bigger than their own square are exactly those <strong>between 0 and 1</strong>, without 0 and 1 themselves: 0 &lt; x &lt; 1.
        </p>
        <p>
          It makes sense when you think of x² as x times x. Times a number between 0 and 1 makes a positive number smaller: half of a half is a quarter. Times a number above 1 makes it bigger. And no negative
          number can beat its square, because the square is positive.
        </p>
      </>
    ),
    instruction: "Test it with a few more numbers.",
    notice: (s) => live(verdict(s.x)),
    enter: [{ to: scene({ look: "answer", x: 0.5 }), durationMs: 0 }],
    controls: ["x"],
  },
];
