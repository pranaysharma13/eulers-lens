import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { change, eq, factor, num, tidy } from "@/lib/math/terms";
import { cafe, cafeChain, cafeNow, days, divide, initialState, moneyChange, power, type RulesControl, type RulesState } from "./math";

type Step = GuidedStep<RulesState, RulesControl, keyof RulesState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<RulesState>): RulesState => ({ ...initialState, rise: 0.1, lost: 4, h: 0, dx: 0.5, x: 2, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;
/** The average change of the takings over the step, in dollars per day. */
const perDay = (s: RulesState) => cafeNow(s).total - s.rise * s.lost * s.h;

export const steps: readonly Step[] = [
  {
    id: "rectangle",
    title: "Takings are a rectangle",
    body: (
      <p>
        Today the café sells 200 cups at $3 each. That makes $3 · 200 = $600. Draw it as a rectangle: the price is its width, the number of cups its
        height, and the money is its <em>area</em>. Why bother? Because now two things can change at once, and you can see what each of them does to the
        area.
      </p>
    ),
    instruction: "Look at the two sides. Which one will grow, and which one will shrink?",
    notice: live("Width times height is price times cups. So the area is the day’s takings, $600."),
    enter: [{ to: base({ panel: "takings" }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "predict",
    title: "Guess first: up or down?",
    body: (
      <>
        <p>
          Every day the price goes up by 10 cents, so the rectangle gets wider. And every day 4 fewer cups are sold, so it gets lower. One change brings
          money in, the other loses some. What happens to the takings right now?
        </p>
        <Predict options={["They go up", "They go down", "The two cancel"]} testId="predict-takings" />
      </>
    ),
    instruction: "Pick an answer, then go on to see it happen.",
    notice: "A dime sounds small next to 4 cups. But a dime on how many cups?",
    enter: [{ to: base({ panel: "plan" }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "ten-days",
    title: "Ten days later",
    body: (
      <p>
        To see anything, look far ahead first. In ten days the price is $4, and 160 cups are sold. The extra dollar on 200 cups would bring in $200: the
        strip on the right. The 40 lost cups at the old $3 cost $120: the strip on top. But the corner went wrong. Those 40 cups were counted in the
        extra dollar, and nobody buys them. So take off another $40.
      </p>
    ),
    instruction: "Look ahead by fewer or more days.",
    notice: (s) => {
      const p = cafe(s);
      return live(s.h === 0 ? "Nothing has changed yet." : `After ${days(s.h)}: price ${moneyChange(p.first)}, cups ${moneyChange(p.second)}, corner ${moneyChange(p.corner)}. Together ${moneyChange(p.total)}.`);
    },
    enter: [{ to: base({ panel: "change" }), durationMs: 0, holdMs: 700 }, { to: { h: 10 }, durationMs: 2600 }],
    controls: ["h"],
  },
  {
    id: "shrink",
    title: "Shrink the step",
    body: (
      <>
        <p>
          Ten days is a long time, and the question is about right now. So shrink the step, and always divide by the number of days. The price strip keeps
          giving $20 a day, and the cups strip keeps taking $12. Only the corner&rsquo;s share fades: it is $0.40 times the number of days. What is left are
          the two strips. That is the <em>product rule</em>:
        </p>
        <Formula display tex={(c) => `(${c("input", "f")}${c("output", "g")})' = ${c("input", "f'")}${c("output", "g")} + ${c("input", "f")}${c("output", "g'")}`} />
      </>
    ),
    instruction: "Shorten the step and follow the last line.",
    notice: (s) => {
      const v = perDay(s);
      return live(`Over ${days(s.h)} the takings change by ${moneyChange(v)} per day. The shorter the step, the closer that is to $8.`);
    },
    enter: [{ to: base({ panel: "per-day", h: 10 }), durationMs: 0, holdMs: 1200 }, { to: { h: 5 }, durationMs: 1300, holdMs: 900 }, { to: { h: 1 }, durationMs: 1500, holdMs: 900 }, { to: { h: 0.1 }, durationMs: 1800 }],
    controls: ["h"],
  },
  {
    id: "wrong",
    title: "The tempting wrong rule",
    body: (
      <p>
        Couldn&rsquo;t you just multiply the two slopes? 0.10 · (−4) = −0.40. That isn&rsquo;t the takings&rsquo; slope, but it is something: the corner. Over h
        days the corner is −0.40 · h² dollars, so it is what this rule finds after exactly one day. The wrong rule keeps the one part that fades, and
        forgets both strips. Its units don&rsquo;t fit either. It gives dollars per day <em>per day</em>.
      </p>
    ),
    instruction: "Halve the number of days. What happens to the corner?",
    notice: (s) => live(`After ${days(s.h)} the corner is ${moneyChange(cafe(s).corner)}. The strips together are ${moneyChange(tidy(cafe(s).first + cafe(s).second))}.`),
    enter: [{ to: base({ panel: "corner", h: 4 }), durationMs: 0, holdMs: 1200 }, { to: { h: 2 }, durationMs: 1200, holdMs: 1000 }, { to: { h: 1 }, durationMs: 1200 }],
    controls: ["h"],
  },
  {
    id: "powers",
    title: "Squares and cubes",
    body: (
      <>
        <p>
          x² is a product too: x times x. A square that grows by dx on both sides gets two strips, each x long. So its slope is x + x = 2x. A cube gets
          three slabs, each x by x, and its slope is 3x². The corners and edges are too thin to matter in the end. With one more factor you get one more
          term, and so for every whole number n ≥ 1:
        </p>
        <Formula display tex={(c) => `(x^n)' = ${c("slope", "n\\,x^{n-1}")}`} />
      </>
    ),
    instruction: "Switch between square and cube, and make dx small.",
    notice: (s) => {
      const p = power(s);
      return live(s.dx === 0 ? "Nothing has grown yet." : `${s.n === 2 ? "Two strips" : "Three slabs"} ${eq(p.sides)}, and the rest ${eq(p.rest)}. The slope at x ${eq(s.x)} is ${num(p.slope)}.`);
    },
    enter: [{ to: base({ view: "powers", n: 2, dx: 0.5 }), durationMs: 0, holdMs: 1500 }, { to: { dx: 0.2 }, durationMs: 1200, holdMs: 1300 }, { to: { n: 3, dx: 0.5 }, durationMs: 0, holdMs: 1500 }, { to: { dx: 0.2 }, durationMs: 1200 }],
    controls: ["n", "x", "dx"],
  },
  {
    id: "chain",
    title: "Rates multiply",
    body: (
      <>
        <p>
          Why does the café lose 4 cups a day? Because of the price. Say that each extra dollar costs 40 cups. The price goes up 0.10 dollars per day, and
          every dollar takes 40 cups with it. So per day it is 0.10 · (−40) = −4 cups. When one thing drives a second, and the second drives a third, the
          rates multiply. That is the <em>chain rule</em>:
        </p>
        <Formula display tex={(c) => `\\frac{d${c("output", "y")}}{dx} = \\frac{d${c("output", "y")}}{d${c("input", "u")}} \\cdot \\frac{d${c("input", "u")}}{dx}`} />
      </>
    ),
    instruction: "Raise the price faster. How many cups does that cost per day?",
    notice: (s) => {
      const c = cafeChain(s);
      return live(`${num(s.rise)} dollars per day times −40 cups per dollar ${eq(c.total)} cups per day. Over ${days(s.h)}: ${change(c.dy)} cups.`);
    },
    enter: [{ to: base({ view: "cafe-chain", h: 1, rise: 0.05 }), durationMs: 0, holdMs: 900 }, { to: { rise: 0.1 }, durationMs: 1600 }],
    controls: ["rise", "h"],
  },
  {
    id: "divide",
    title: "Dividing",
    body: (
      <>
        <p>
          What is the slope of 1/x? Draw a rectangle x wide and 1/x tall. Its area is always 1. Make it wider, and the strip gained on the right must be
          exactly as big as the strip lost on top. The gain is about dx · 1/x. The lost strip is x wide, so the height drops by about dx/x². Hence:
        </p>
        <Formula display tex={(c) => `\\left(\\frac{1}{x}\\right)' = ${c("slope", "-\\frac{1}{x^2}")}`} />
        <p>Dividing by g is multiplying by 1/g. So this, the product rule and the chain rule together handle every fraction.</p>
      </>
    ),
    instruction: "Move x, then make dx small.",
    notice: (s) => {
      const d = divide(s);
      return live(s.dx === 0 ? "The area is 1." : `Gained and lost are both ${num(d.moved)}, so the area stays 1. The slope of 1/x at x ${eq(s.x)} is ${factor(d.slope).replace(/[()]/g, "")}.`);
    },
    enter: [{ to: base({ view: "divide", x: 1, dx: 1 }), durationMs: 0, holdMs: 1300 }, { to: { x: 2, dx: 0.5 }, durationMs: 2000 }],
    controls: ["x", "dx"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Right now, each day&rsquo;s 10 cents land on 200 cups: +$20. Each day&rsquo;s 4 lost cups cost $3 each: −$12. The corner doesn&rsquo;t count at a single
        moment. So the takings are going <strong>up, by $8 a day</strong>. Not forever, though. As the price climbs and the cups fall, the first strip gets
        shorter and the second one wider. After 10 days the rate has dropped to 0.
      </p>
    ),
    instruction: "Change the two rates. When do the strips cancel right now?",
    notice: (s) => {
      const now = cafeNow(s);
      return live(`${num(now.first)} − ${num(-now.second)} = ${num(now.total)}: the takings are going ${now.total === 0 ? "neither up nor down" : now.total > 0 ? "up" : "down"}${now.total === 0 ? "" : `, by ${moneyChange(Math.abs(now.total)).slice(1)} a day`}.`);
    },
    enter: [{ to: base({ panel: "now", h: 4 }), durationMs: 0, holdMs: 900 }, { to: { h: 0.1 }, durationMs: 2200 }],
    controls: ["rise", "lost"],
  },
];
