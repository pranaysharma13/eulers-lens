import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { eq, num, tidy } from "@/lib/math/terms";
import { OLD_RATE, SALE, SCALE, afterBoth, afterFirst, backAgain, changeText, commasEq, copyWide, initialState, km, km2, money, moneyEq, rateChange, whole, type RatioControl, type RatioState } from "./math";

type Step = GuidedStep<RatioState, RatioControl, keyof RatioState>;

/** Every first keyframe sets every field; steps override what they need. */
const scene = (over: Partial<RatioState>): RatioState => ({ ...initialState, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "one-centimeter",
    title: "One centimeter, 500 meters",
    body: (
      <p>
        The scale <strong>1 : 50,000</strong> says that every length in the park is 50,000 times as long as on the map. So 1 cm on the map stands for 50,000 cm of real ground. That is 500 meters, or half
        a kilometer. To measure the park you don&rsquo;t need to go there. Hold a ruler to the map, then multiply.
      </p>
    ),
    instruction: "Drag the end of the ruler. How long is the long side of the park?",
    notice: (s) => live(`${num(s.cm)} cm × 50,000 ${commasEq(s.cm * SCALE)} cm. That is ${num(km(s.cm))} km.`),
    enter: [{ to: scene({ look: "ruler", cm: 0 }), durationMs: 0, holdMs: 500 }, { to: { cm: 1 }, durationMs: 900, holdMs: 700 }, { to: { cm: 4 }, durationMs: 1800 }],
    controls: ["cm"],
  },
  {
    id: "multiply",
    title: "Same shape: multiply, don’t add",
    body: (
      <>
        <p>
          On the map the park is 4 by 3. Its sides have the <strong>ratio</strong> 4 : 3. Print the map larger or smaller, and both sides are multiplied by the same number. That gives 2 : 1.5, or 6 : 4.5.
          Divide, and it is always 4/3. So the corners of all these rectangles lie on one line.
        </p>
        <p>Now add 2 to both sides instead. You get 6 : 5. That is a different shape, and its corner misses the line.</p>
      </>
    ),
    instruction: "Drag the corner along the line.",
    notice: (s) => live(`4 and 3, both times ${num(s.k)}: ${num(4 * s.k)} and ${num(3 * s.k)}. The first divided by the second is still 4/3. For 6 and 5 it is 6/5.`),
    enter: [{ to: scene({ look: "shapes", k: 1 }), durationMs: 0, holdMs: 600 }, { to: { k: 0.5 }, durationMs: 1100, holdMs: 500 }, { to: { k: 1.5 }, durationMs: 1600 }],
    controls: ["k"],
  },
  {
    id: "predict",
    title: "Guess first: the area",
    body: (
      <>
        <p>
          On the map the park covers 4 × 3 = 12 square centimeters. Every <em>length</em> in the real park is 50,000 times as long. What about its <em>area</em>? How many times the map&rsquo;s area is
          the area of the real park?
        </p>
        <Predict options={["50,000 times", "More than that", "Less than that"]} testId="predict-area" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "The real park is longer, and it is also wider. The area depends on both.",
    enter: [{ to: scene({ look: "guess", n: 0 }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "twice",
    title: "Once along, once across",
    body: (
      <>
        <p>Make a square twice as long and twice as wide. Now 2 old squares fit along it, and there are 2 such rows: 4 squares. At three times the size it is 3 × 3 = 9.</p>
        <Formula display tex={(c) => `${c("output", "\\text{new area}")} = k \\cdot k \\cdot ${c("input", "\\text{old area}")}`} />
        <p>
          For our map, k is 50,000. So the area grows by 50,000 <strong>twice</strong>, which makes 2.5 billion times. That sounds wild. But one map square is half a kilometer by half a kilometer, so it
          stands for 1/4 km².
        </p>
      </>
    ),
    instruction: "Change the factor for the lengths.",
    notice: (s) => live(`Every length × ${num(s.k)}: the area is ${num(s.k)} × ${num(s.k)} ${eq(s.k * s.k)} times as large.`),
    enter: [{ to: scene({ look: "copies", k: 1 }), durationMs: 0, holdMs: 500 }, { to: { k: 2 }, durationMs: 1300, holdMs: 900 }, { to: { k: 3 }, durationMs: 1300 }],
    controls: ["k"],
  },
  {
    id: "percent",
    title: "Percent means out of 100",
    body: (
      <>
        <p>
          35% is 35 out of 100. So a <strong>percent</strong> is a factor too: 35% of something is 0.35 times as much, and 120% is 1.2 times as much.
        </p>
        <p>
          Put a sheet of 10 by 10 squares on a copier and choose 120%. The copier multiplies every length by 1.2. Measured in old squares, the copy is 12 wide and 12 high. That makes 144 squares, not 120.
          Here the area scales twice as well.
        </p>
      </>
    ),
    instruction: "Color some squares. Then change the copier’s setting.",
    notice: (s) => {
      if (s.copy <= 100) return live(`${whole(s.n)} of 100 squares are ${whole(s.n)}%, or ${num(whole(s.n) / 100)} times the sheet.`);
      const w = copyWide(s.copy);
      return live(`At ${num(s.copy)}% the copy is ${num(w)} squares wide and high: ${num(w * w)} squares. So it has ${num(w * w - 100)}% more area.`);
    },
    enter: [{ to: scene({ look: "sheet", view: "percent", n: 0, copy: 100 }), durationMs: 0, holdMs: 400 }, { to: { n: 35 }, durationMs: 1400, holdMs: 1300 }, { to: { copy: 120 }, durationMs: 1500 }],
    controls: ["n", "copy"],
  },
  {
    id: "up-and-back",
    title: "Up 25%, and back?",
    body: (
      <>
        <p>
          A $100 jacket goes up by 25%. That is the factor 1.25, so it costs $125. Then it is 25% off. Back to $100? Not quite: this time it is 25% of $125, and that is more than 25% of $100.
        </p>
        <p>
          Factors show it at once: 1.25 × 0.75 = 0.9375. To undo × 1.25 you must divide by 1.25. That is the same as × 0.8.
        </p>
      </>
    ),
    instruction: "Find the cut that brings the price back to $100.",
    notice: (s) => {
      if (s.p1 === 0 && s.p2 === 0) return live(`Start: ${money(s.price)}.`);
      const end = afterBoth(s);
      const gap = tidy(end - s.price);
      const now = `${money(afterFirst(s))}, then ${changeText(s.p2)}: ${money(end)}.`;
      return live(`${now} ${backAgain(s) ? "Exactly back, because 1.25 × 0.8 = 1." : `That is ${money(Math.abs(gap))} ${gap < 0 ? "below" : "above"} the start.`}`);
    },
    enter: [{ to: scene({ look: "updown", view: "percent", price: 100, p1: 0, p2: 0 }), durationMs: 0, holdMs: 500 }, { to: { p1: 25 }, durationMs: 1200, holdMs: 800 }, { to: { p2: -25 }, durationMs: 1200 }],
    controls: ["p2"],
  },
  {
    id: "before",
    title: "What was it before?",
    body: (
      <>
        <p>
          A backpack costs $60 after 25% off. What did it cost before? Adding 25% to $60 gives $75. But 25% off $75 leaves only $56.25. The shop took its 25% from the old price, not from $60.
        </p>
        <p>What is left is 75% of the old price. So old price × 0.75 = 60, and you go back by dividing: 60 ÷ 0.75 = 80.</p>
      </>
    ),
    instruction: "Move the old price until $60 is left.",
    notice: (s) => {
      const left = afterFirst(s);
      return live(`${money(s.price)} × 0.75 ${moneyEq(left)}. ${left === SALE ? "That is the price on the tag." : left < SALE ? "Too little: the old price was higher." : "Too much: the old price was lower."}`);
    },
    enter: [{ to: scene({ look: "before", view: "percent", price: 75, p1: -25, p2: 0 }), durationMs: 0, holdMs: 1400 }, { to: { price: 80 }, durationMs: 1200 }],
    controls: ["price"],
  },
  {
    id: "points",
    title: "Percent or points?",
    body: (
      <p>
        The interest on a loan goes from 4% to 5%. Is that 1% more? The two rates are 1 <strong>percentage point</strong> apart: that is just 5 − 4. But compared with the 4 you paid before, 1 more is a
        quarter more. So for the same loan you pay 25% more interest. Both statements are true. They answer different questions, so always say which one you mean.
      </p>
    ),
    instruction: "Change the new rate.",
    notice: (s) => {
      const d = whole(s.rate) - OLD_RATE;
      if (d === 0) return live("From 4% to 4%: no change, in points and in percent.");
      const size = Math.abs(d);
      return live(`From 4% to ${whole(s.rate)}%: ${size} percentage point${size === 1 ? "" : "s"} ${d > 0 ? "up" : "down"}, and ${num(Math.abs(rateChange(s.rate)))}% ${d > 0 ? "more" : "less"}.`);
    },
    enter: [{ to: scene({ look: "points", view: "percent", rate: 4 }), durationMs: 0, holdMs: 700 }, { to: { rate: 5 }, durationMs: 700 }],
    controls: ["rate"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          The real park is <strong>3 km²</strong>. You can count it, as 12 map squares of 1/4 km² each. Or you can measure first: 2 km by 1.5 km.
        </p>
        <p>
          If you multiply 12 cm² by 50,000 only once, you get 600,000 cm². That is 60 m², about the size of a small apartment. What is missing is the second 50,000.
        </p>
      </>
    ),
    instruction: "Count the squares.",
    notice: (s) => live(`${whole(s.n)} of the 12 squares: ${whole(s.n)} × 1/4 km² = ${num(km2(whole(s.n)))} km².`),
    enter: [{ to: scene({ look: "answer", n: 0 }), durationMs: 0, holdMs: 500 }, { to: { n: 12 }, durationMs: 2600 }],
    controls: ["count"],
  },
];
