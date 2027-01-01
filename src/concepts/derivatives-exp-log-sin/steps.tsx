import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { eq, num } from "@/lib/math/terms";
import { B_E, aOf, aText, angleAt0, baseOf, cosOf, heightAt, initialState, oneOver, secantAt0, sinOf, slopeAt, xOf, type SlopesControl, type SlopesState } from "./math";

type Step = GuidedStep<SlopesState, SlopesControl, keyof SlopesState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<SlopesState>): SlopesState => ({ ...initialState, x: 0, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

const angleNotice = (s: SlopesState) => {
  const b = baseOf(s);
  const angle = angleAt0(s);
  const where = angle > 45 ? "steeper than 45°" : angle > 0 ? "flatter than 45°" : angle === 0 ? "flat" : "going down";
  return live(s.b === B_E ? "Base e ≈ 2.718: the slope at 0 is exactly 1, so the graph climbs at exactly 45°." : `Base ${b.text}: the slope at 0 ${eq(b.ln)}. The graph is ${where}.`);
};

export const steps: readonly Step[] = [
  {
    id: "at-zero",
    title: "How steep is 2ˣ at the start?",
    body: (
      <p>
        Begin with the doubling curve 2ˣ and its point (0, 1). Take a second point a step h to the right, and draw the line through both. With h = 1 the
        curve rises from 1 to 2, so the slope is 1. With h = 0.1 it is about 0.7177. With h = 0.001 it is about 0.6934. The slopes settle near{" "}
        <strong>0.6931</strong>. An odd number. Keep it in mind.
      </p>
    ),
    instruction: "Make the step h smaller and follow the slope.",
    notice: (s) => live(`With h ${eq(s.h)} the line through the two points has slope ${num(secantAt0(s))}.`),
    enter: [{ to: base({ look: "secant", h: 1 }), durationMs: 0, holdMs: 1100 }, { to: { h: 0.1 }, durationMs: 1800, holdMs: 900 }, { to: { h: 0.001 }, durationMs: 1800 }],
    controls: ["h"],
  },
  {
    id: "everywhere",
    title: "The same number everywhere",
    body: (
      <>
        <p>
          What about other points of the curve? A step h to the right always multiplies the height by the same factor. So the rise is the height times
          the rise you saw at 0:
        </p>
        <Formula display tex={(c) => `2^{x+h} - 2^x = ${c("output", "2^x")} \\cdot (2^h - 1)`} />
        <p>Hence the slope at x is 0.6931 times the height at x. Twice as high means twice as steep.</p>
      </>
    ),
    instruction: "Drag the point along the curve. Compare its height and its slope.",
    notice: (s) => live(`At x ${eq(xOf(s))} the height is ${num(heightAt(s))} and the slope ${num(slopeAt(s))}. Slope divided by height is ${num(baseOf(s).ln)}.`),
    enter: [{ to: base({ look: "factor", x: -2 }), durationMs: 0, holdMs: 600 }, { to: { x: 1 }, durationMs: 3200 }],
    controls: ["x"],
  },
  {
    id: "predict",
    title: "Guess first: which base?",
    body: (
      <>
        <p>
          At (0, 1) the height is 1, so there the slope is just the factor itself. For base 2 that is about 0.6931. A line that climbs at 45° has slope 1,
          so 2ˣ starts out too flat. A bigger base climbs faster. Which base has the slope exactly 1 at this point?
        </p>
        <Predict options={["Between 2 and 3", "Exactly 3", "More than 3"]} testId="predict-base" />
      </>
    ),
    instruction: "Pick an answer, then go on to see it happen.",
    notice: "Both axes have the same scale here, so 45° really is halfway between flat and upright.",
    enter: [{ to: base({ look: "guess" }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "turn-the-base",
    title: "The base that fits",
    body: (
      <>
        <p>
          Between 2 and 3. For 3ˣ the slope at 0 is about 1.0986, a little too steep. In between there is exactly one base with slope 1. It is called{" "}
          <strong>e</strong> ≈ 2.71828. For this base the factor between slope and height is 1. So eˣ is everywhere exactly as steep as it is high:
        </p>
        <Formula display tex={(c) => `(e^x)' = ${c("slope", "e^x")}`} />
      </>
    ),
    instruction: "Change the base. Can you hit 45° yourself?",
    notice: angleNotice,
    enter: [{ to: base({ look: "angle", b: 200 }), durationMs: 0, holdMs: 900 }, { to: { b: 300 }, durationMs: 2200, holdMs: 700 }, { to: { b: B_E }, durationMs: 1600 }],
    controls: ["base"],
  },
  {
    id: "one-step-left",
    title: "Always one step to the left",
    body: (
      <p>
        Here is a way to see it. Take any point of eˣ and follow its tangent down to the x-axis. How far to the left does it land? Slope is height divided
        by run. If the slope <em>is</em> the height, the run must be 1. So every tangent of eˣ meets the axis exactly 1 to the left of its point. You can
        draw it with a ruler, without calculating anything.
      </p>
    ),
    instruction: "Drag the point. Watch where the tangent lands.",
    notice: (s) => live(`The point is at x ${eq(xOf(s))}. Its tangent meets the x-axis at ${num(xOf(s) - 1)}. Height and slope are both ${num(heightAt(s))}.`),
    enter: [{ to: base({ look: "run", b: B_E, x: -1 }), durationMs: 0, holdMs: 900 }, { to: { x: 1 }, durationMs: 3200 }],
    controls: ["x"],
  },
  {
    id: "mirror",
    title: "ln x in the mirror",
    body: (
      <>
        <p>
          ln undoes eˣ: if eˣ = 2, then ln 2 = x. So its graph is the graph of eˣ, reflected in the diagonal. A reflection swaps rise and run. The slope 2
          becomes 1/2. Now look at the point of ln at some x. Its mirror image on eˣ has the height x, so it has the slope x. Swap rise and run:
        </p>
        <Formula display tex={(c) => `(\\ln x)' = ${c("slope", "\\frac{1}{x}")} \\qquad (x > 0)`} />
      </>
    ),
    instruction: "Drag the point on ln x.",
    notice: (s) => live(`At x ${s.a === 27 ? "= e" : eq(aOf(s))} the slope of ln x ${oneOver(s).startsWith("≈") ? "" : "is "}${oneOver(s)}. Its mirror image on eˣ has the slope ${aText(s)}.`),
    enter: [{ to: base({ view: "mirror", a: 5 }), durationMs: 0, holdMs: 700 }, { to: { a: 20 }, durationMs: 2600 }],
    controls: ["a"],
  },
  {
    id: "any-base",
    title: "What 0.6931 was",
    body: (
      <>
        <p>
          Since 2 is e to the power ln 2, you can write 2ˣ as <Formula tex="e^{x \cdot \ln 2}" />. It is the same curve, only stretched sideways: eˣ reaches the height 2 already
          at ln 2 ≈ 0.6931. The inner function x · ln 2 has the slope ln 2, and rates multiply. So the odd number was <strong>ln 2</strong> all along. For
          every base b &gt; 0:
        </p>
        <Formula display tex={(c) => `(b^x)' = ${c("slope", "\\ln b")} \\cdot b^x`} />
      </>
    ),
    instruction: "Change the base and watch its factor.",
    notice: (s) => {
      const b = baseOf(s);
      const x = xOf(s);
      if (b.ln === 0) return live("Base 1: the graph is flat, and ln 1 = 0.");
      if (s.b === B_E) return live("Base e ≈ 2.718: the factor is ln e = 1. This is eˣ itself.");
      return live(`Base ${b.text}: the factor is ${b.log} ${eq(b.ln)}. At ${num(x)}, ${b.curve} is as high as eˣ is at ${num(x * b.ln)}.`);
    },
    enter: [{ to: base({ look: "stretch", b: B_E, x: 1 }), durationMs: 0, holdMs: 900 }, { to: { b: 200 }, durationMs: 2400 }],
    controls: ["base"],
  },
  {
    id: "sine",
    title: "A turning point",
    body: (
      <>
        <p>
          Now the slope of sin θ. Let a point run around the unit circle at speed 1. Its height is sin θ, with θ in radians. It always moves at right angles
          to its radius. So the arrow of its motion is the radius, turned by 90°. The radius reaches cos θ to the <em>right</em>. Turned, it reaches cos θ{" "}
          <em>up</em>. That is how fast the height grows:
        </p>
        <Formula display tex={(c) => `(\\sin \\theta)' = ${c("slope", "\\cos \\theta")}`} />
      </>
    ),
    instruction: "Turn the point. Where does its height stop growing?",
    notice: (s) => {
      const c = cosOf(s);
      return live(`At ${num(s.deg)}° the height ${eq(sinOf(s))} and its slope (per radian) ${eq(c)}: ${c === 0 ? "for a moment it neither rises nor falls" : c > 0 ? "the point is rising" : "the point is falling"}.`);
    },
    enter: [{ to: base({ view: "circle", deg: 0 }), durationMs: 0, holdMs: 700 }, { to: { deg: 50 }, durationMs: 2800 }],
    controls: ["deg"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        45° means slope 1. The slope of bˣ at 0 is ln b, and ln b = 1 only for <strong>b = e ≈ 2.71828</strong>. The graph of 2ˣ starts a bit too flat, with
        slope ln 2 ≈ 0.6931. The one of 3ˣ is a bit too steep, with ln 3 ≈ 1.0986, and 10ˣ much too steep, with ln 10 ≈ 2.303. e is the base for which
        growth and height are the same number.
      </p>
    ),
    instruction: "Try the other bases once more. What happens below 1?",
    notice: angleNotice,
    enter: [{ to: base({ look: "angle", b: 1000 }), durationMs: 0, holdMs: 900 }, { to: { b: B_E }, durationMs: 2600 }],
    controls: ["base"],
  },
];
