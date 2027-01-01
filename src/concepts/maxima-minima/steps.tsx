import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { FNS, atText, bestText, capital, initialState, jet, landing, oneMore, partner, slopeText, valueText, type HighControl, type HighState } from "./math";

type Step = GuidedStep<HighState, HighControl, keyof HighState>;

/** Every first keyframe sets every field; steps override what they need. */
const garden = (over: Partial<HighState>): HighState => ({ ...initialState, view: "garden", fn: "sprinkler", x: 30, a: 0, b: 90, ...over });
const graph = (fn: HighState["fn"], over: Partial<HighState>): HighState => ({ ...initialState, fn, a: FNS[fn].domain[0], b: FNS[fn].domain[1], ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const meters = (v: number) => `${num(v)} m`;
/** "≈ 17 cm farther" */
const costs = (cm: number) => `≈ ${Math.abs(cm) < 1 ? `${Math.round(Math.abs(cm) * 10)} mm` : `${Math.round(Math.abs(cm) * 10) / 10} cm`} ${cm > 0 ? "farther" : "nearer"}`;

export const steps: readonly Step[] = [
  {
    id: "one-try",
    title: "One try",
    body: (
      <p>
        You set up a sprinkler on a flat lawn. The water always leaves at the same speed. Only the angle can change. First try 30°. The water climbs, slows
        down, and comes back to the ground about <strong>8.66 m</strong> away. Is that good? One try can&rsquo;t tell you. You would have to know what the
        other angles do.
      </p>
    ),
    instruction: "Follow one drop along the jet.",
    notice: (s) => {
      const [across, up] = jet(30, s.flow);
      if (s.flow === 1) return live(`The water lands ${valueText(FNS.sprinkler, landing(30))} away. Its highest point was 1.25 m, halfway there.`);
      return live(`After ${meters(across)} of distance the drop is ${meters(up)} high.`);
    },
    enter: [{ to: garden({ look: "one", flow: 0 }), durationMs: 0, holdMs: 500 }, { to: { flow: 1 }, durationMs: 2400 }],
    controls: ["flow"],
  },
  {
    id: "predict",
    title: "Guess first: 60°",
    body: (
      <>
        <p>
          Now point the jet twice as steeply, at 60°. The water leaves at the same speed as before. It will climb much higher and stay in the air longer. But it
          also moves sideways more slowly. Does it land farther away than the 30° jet, nearer, or at the same spot?
        </p>
        <Predict options={["Farther", "Nearer", "The same spot"]} testId="predict-sixty" />
      </>
    ),
    instruction: "Pick an answer, then go on to see it happen.",
    notice: "The dashed line shows only the direction in which the water would leave.",
    enter: [{ to: garden({ look: "guess" }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "partners",
    title: "Every angle has a partner",
    body: (
      <>
        <p>
          The same spot. The distance is time in the air times speed sideways. The time in the air grows with sin θ, the speed sideways with cos θ. For our jet that gives
        </p>
        <Formula display tex={(c) => `${c("output", "\\text{distance}")} = 20 \\cdot \\sin ${c("input", "\\theta")} \\cdot \\cos ${c("input", "\\theta")} \\text{ m.}`} />
        <p>
          At 30° and 60° the two factors just swap. So every angle has a partner that lands at the same spot, and the two add up to 90°. Only one angle has no
          partner but itself: 45°.
        </p>
      </>
    ),
    instruction: "Change the angle and watch its partner.",
    notice: (s) => live(s.x === 45 ? "45° is its own partner. No other angle lands there." : `${num(s.x)}° and ${num(partner(s.x))}° land at the same spot, ${meters(landing(s.x))} away.`),
    enter: [{ to: garden({ look: "partner", flow: 0 }), durationMs: 0, holdMs: 400 }, { to: { flow: 1 }, durationMs: 2200, holdMs: 500 }, { to: { fan: 17 }, durationMs: 2600 }],
    controls: ["x"],
  },
  {
    id: "flat-top",
    title: "At the top it is flat",
    body: (
      <>
        <p>
          Draw the distance for every angle. Left of the top, each extra degree brings the water farther: the slope is positive. Right of it, each degree costs
          distance: the slope is negative. At the top neither can be true, so the slope is 0. You don&rsquo;t have to try every angle. Since 20 · sin θ · cos θ is 10 ·
          sin 2θ, its slope is
        </p>
        <Formula display tex={(c) => `${c("slope", "20 \\cos 2\\theta")} = 0 \\quad\\text{at}\\quad \\theta = 45^\\circ.`} />
        <p>(That is per radian. Per degree it is smaller, but 0 at the same place.)</p>
      </>
    ),
    instruction: "Drag the point over the top. Watch the sign of the slope.",
    notice: (s) => {
      const d = FNS.sprinkler.d(s.x) ?? 0;
      return live(d === 0 ? "At 45° the slope is 0. This is the top: 10 m." : `At ${num(s.x)}° the slope is ${slopeText(FNS.sprinkler, s.x)}: ${d > 0 ? "a bit steeper is still better" : "already past the top"}.`);
    },
    enter: [{ to: graph("sprinkler", { look: "flat", x: 15 }), durationMs: 0, holdMs: 700 }, { to: { x: 70 }, durationMs: 2600, holdMs: 400 }, { to: { x: 45 }, durationMs: 1400 }],
    controls: ["x"],
  },
  {
    id: "not-enough",
    title: "Flat isn’t enough",
    body: (
      <p>
        Is every flat place a peak? No. The curve x³ has the slope 3x², which is 0 at x = 0. But the curve only takes a short rest there. It climbs before, and it climbs after. What makes a
        peak is the <em>change</em>: the slope goes from + to −. From − to + you get the bottom of a dip. If the sign stays the same on both sides, it is neither.
      </p>
    ),
    instruction: "Drag the point through 0.",
    notice: (s) => live(`${capital(atText(FNS.cube, s.x))} the slope is ${slopeText(FNS.cube, s.x)}. ${s.x === 0 ? "Flat, but + on both sides: no peak." : "The curve is climbing."}`),
    enter: [{ to: graph("cube", { look: "nopeak", x: -1.2 }), durationMs: 0, holdMs: 600 }, { to: { x: 1.2 }, durationMs: 2600, holdMs: 400 }, { to: { x: 0 }, durationMs: 1400 }],
    controls: ["x"],
  },
  {
    id: "ends",
    title: "The ends count too",
    body: (
      <>
        <p>
          A hiking trail is 7 km long. After x kilometers you are 2x³ − 21x² + 60x meters high. It is flat at the hilltop after 2 km, 52 m high, and in the dip
          after 5 km. But the highest point of the hike is the <strong>end</strong>, at 77 m. The ground isn&rsquo;t flat there. The trail just stops.
        </p>
        <p>So make a short list: the flat places and the two ends. Compare their heights. Nothing else can win on a smooth trail.</p>
      </>
    ),
    instruction: "Move the ends of the hike. When does the hilltop win?",
    notice: (s) => live(`Highest: ${bestText(s, "highest")}. Lowest: ${bestText(s, "lowest")}.`),
    enter: [{ to: graph("trail", { look: "ends", b: 4 }), durationMs: 0, holdMs: 900 }, { to: { b: 7 }, durationMs: 2600 }],
    controls: ["ends"],
  },
  {
    id: "bending",
    title: "Which way it bends",
    body: (
      <>
        <p>
          Slide the tangent along the trail. On the hill the trail lies <em>below</em> its tangent: it bends down, and the slope gets smaller and smaller. In the dip
          it lies <em>above</em>: it bends up, and the slope grows. So bending is the slope of the slope. We write it f″.
        </p>
        <Formula display tex={(c) => `\\begin{gathered} ${c("slope", "f'(x) = 6x^2 - 42x + 60")} \\\\ ${c("area", "f''(x) = 12x - 42")} \\end{gathered}`} />
        <p>
          f″ is 0 at 3.5 km and changes its sign there. Such a place is called an <strong>inflection point</strong>. It is where the way down is steepest.
        </p>
      </>
    ),
    instruction: "Drag the point. Where does the tangent switch sides?",
    notice: (s) => {
      const fn = FNS.trail;
      const where = `${capital(atText(fn, s.x))} the slope is ${slopeText(fn, s.x)}.`;
      if (s.x === 3.5) return live(`${where} Nowhere else is the way down so steep. Here the bending switches.`);
      return live(`${where} The trail bends ${s.x < 3.5 ? "down, below its tangent" : "up, above its tangent"}.`);
    },
    enter: [{ to: graph("trail", { look: "bend", x: 1 }), durationMs: 0, holdMs: 700 }, { to: { x: 6 }, durationMs: 3200, holdMs: 600 }, { to: { x: 3.5 }, durationMs: 1800 }],
    controls: ["x"],
  },
  {
    id: "bell",
    title: "Where the bell turns",
    body: (
      <>
        <p>
          Measure many people, and their heights form a curve close to this one: the bell. In its simplest form it is <Formula tex="e^{-x^2/2}" />. In the middle it bends down, like a hill.
          Far out it bends up. Where does it switch?
        </p>
        <Formula display tex={(c) => `${c("area", "f''(x)")} = (x^2 - 1)\\,e^{-x^2/2}`} />
        <p>
          The second factor is never 0. So it switches where x² = 1: at −1 and at 1. For this curve that is exactly <strong>one standard deviation</strong>, the usual measure of spread, from the middle.
        </p>
      </>
    ),
    instruction: "Drag the point to the places where the bending switches.",
    notice: (s) => {
      const fn = FNS.bell;
      const where = `${capital(atText(fn, s.x))} the slope is ${slopeText(fn, s.x)}.`;
      const size = Math.abs(s.x);
      return live(size === 1 ? `${where} The bell is steepest here, and the bending switches.` : `${where} The bell bends ${size < 1 ? "down" : "up"}.`);
    },
    enter: [{ to: graph("bell", { look: "bend", x: 0 }), durationMs: 0, holdMs: 700 }, { to: { x: 2.4 }, durationMs: 2600, holdMs: 400 }, { to: { x: 1 }, durationMs: 1600 }],
    controls: ["x"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Aim at <strong>45°</strong>, and the water lands 10 m away. 60° reaches no farther than 30°: both land at about 8.66 m. And because the top is flat, you don&rsquo;t need to aim well.
        One degree off 45° costs only about 6 mm. At 30°, one degree lower costs about 18 cm, almost thirty times as much. Near a smooth peak small mistakes hardly matter.
      </p>
    ),
    instruction: "Change the angle. Where does one degree matter most?",
    notice: (s) => {
      if (s.x > 89) return live(`At ${num(s.x)}° the water lands ${landing(s.x) === 0 ? "back on the sprinkler" : `${meters(landing(s.x))} away`}.`);
      return live(`At ${num(s.x)}° the water lands ${meters(landing(s.x))} away. One degree more: ${costs(oneMore(s.x))}.`);
    },
    enter: [{ to: garden({ look: "aim", fan: 17, x: 30 }), durationMs: 0, holdMs: 900 }, { to: { x: 45 }, durationMs: 2400 }],
    controls: ["x"],
  },
];

