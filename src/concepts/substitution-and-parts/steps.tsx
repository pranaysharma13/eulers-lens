import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { eq, num } from "@/lib/math/terms";
import { angleText, arrival, big, cosineSums, crowdSums, filmOf, initialState, onScreen, stripOf, type UndoControl, type UndoState } from "./math";

type Step = GuidedStep<UndoState, UndoControl, keyof UndoState>;

/** Every first keyframe sets every field; steps override what they need. */
const scene = (over: Partial<UndoState>): UndoState => ({ ...initialState, strips: false, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const liters = (v: number) => `${num(v)} ${v === 1 ? "liter" : "liters"}`;

export const steps: readonly Step[] = [
  {
    id: "one-tap",
    title: "One tap",
    body: (
      <p>
        A tap is opened slowly and closed again. The curve shows how many liters per minute come out. It climbs to 3 and falls back to 0. The{" "}
        <strong>area</strong> under it is the water: a thin strip is flow times a little time, and that is a little water. After 4 minutes, 8 liters have run
        out. Somebody filmed all of it.
      </p>
    ),
    instruction: "Drag the point and watch the water add up.",
    notice: (s) => live(`After ${num(s.u)} minutes: ${liters(filmOf(s).F(s.u))}. Right now ${num(filmOf(s).f(s.u))} liters per minute come out.`),
    enter: [{ to: scene({ look: "real", u: 0 }), durationMs: 0, holdMs: 500 }, { to: { u: 4 }, durationMs: 2800 }],
    controls: ["u"],
  },
  {
    id: "predict",
    title: "Guess first: the fast film",
    body: (
      <>
        <p>
          Now play the film. It starts in slow motion and gets faster and faster, so it is over after 2 minutes. On the screen the water shoots out: the flow
          climbs to almost 9 liters per minute. But it lasts only half as long. Measured by a clock beside the screen, how much water runs out there?
        </p>
        <Predict options={["Less than 8 liters", "More than 8 liters", "Exactly 8 liters"]} testId="predict-film" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "The dashed curve is the flow on the screen: about three times as high as the real one, but only 2 minutes long.",
    enter: [{ to: scene({ look: "guess" }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "strips",
    title: "Strip by strip",
    body: (
      <p>
        Exactly 8. Cut the film into short pieces, and look at one of them twice. Where the film runs 3 times as fast, 3 times as much water comes out per
        minute. But the piece is also over in a third of the time. Three times as tall, a third as wide: the strip keeps its area. This is true for every
        strip, also for the slow ones at the start. So the whole area stays the same.
      </p>
    ),
    instruction: "Move through the strips and compare the two shapes.",
    notice: (s) => {
      const p = stripOf(filmOf(s), s.k);
      return live(`Strip ${s.k + 1}: ${num(p.x1 - p.x0)} min on the screen, ${num(p.u1 - p.u0)} min in reality. In both, ${liters(p.area)} run out.`);
    },
    enter: [{ to: scene({ look: "strips", k: 0 }), durationMs: 0, holdMs: 700 }, { to: { k: 7 }, durationMs: 3000 }],
    controls: ["k"],
  },
  {
    id: "the-rule",
    title: "The rule: substitution",
    body: (
      <>
        <p>
          In our film, after x minutes the screen shows film minute u = x². So the film runs at the speed 2x, the slope of x². The flow on the screen is the
          real flow at that moment, f(x²), times the speed:
        </p>
        <Formula display tex={(c) => `${c("output", "\\int_0^2 f(x^2)\\cdot 2x\\,dx")} = ${c("area", "\\int_0^4 f(u)\\,du")}`} />
        <p>
          The ends change too. The screen&rsquo;s clock runs from 0 to 2, the film&rsquo;s from 0 to 4. This is the chain rule, read backward, and it is called{" "}
          <strong>substitution</strong>.
        </p>
      </>
    ),
    instruction: "Stop the film anywhere and compare the two ends.",
    notice: (s) => {
      const m = filmOf(s);
      const x = m.xOf(s.u);
      return live(`x ${eq(x)}, u ${eq(s.u)}. The film runs at ${num(m.speed(x))} times the real speed. Water so far, in both: ${liters(m.F(s.u))}.`);
    },
    enter: [{ to: scene({ look: "rule", u: 0 }), durationMs: 0, holdMs: 500 }, { to: { u: 2.25 }, durationMs: 2600 }],
    controls: ["u"],
  },
  {
    id: "a-hump",
    title: "A hump in disguise",
    body: (
      <>
        <p>
          What is the area under 3x² · sin(x³)? It looks hopeless. But look for the film in it. Inside the sine is u = x³. And 3x² is exactly the slope of x³,
          the film&rsquo;s speed. So this hump is a plain sine arch, played as a film:
        </p>
        <Formula display tex={(c) => `${c("output", "\\int_0^{\\sqrt[3]{\\pi}} 3x^2 \\sin(x^3)\\,dx")} = ${c("area", "\\int_0^{\\pi} \\sin u\\,du")} = 2`} />
        <p>When an inner function comes together with its own slope, try this.</p>
      </>
    ),
    instruction: "Drag the end. Both areas grow together.",
    notice: (s) => {
      const m = filmOf(s);
      if (s.both === 0) return live(`The hump climbs to ≈ ${num(onScreen(m, 1.2401)).replace("≈ ", "")} and ends at x = ∛π ≈ 1.465.`);
      return live(`Up to x ${eq(m.xOf(s.u))} and u ${angleText((s.u * 12) / Math.PI).startsWith("≈") ? "" : "= "}${angleText((s.u * 12) / Math.PI)}, both areas are ${num(m.F(s.u))}.`);
    },
    enter: [{ to: scene({ scene: "hump", look: "hump", u: Math.PI, both: 0 }), durationMs: 0, holdMs: 1400 }, { to: { both: 1 }, durationMs: 1400 }],
    controls: ["u"],
  },
  {
    id: "count-twice",
    title: "Count a crowd twice",
    body: (
      <p>
        Now the second rule. Doors open in 60 minutes, and a crowd gathers, slowly at first and then faster, until 180 people stand there. Give everyone a row in the picture. The curve
        marks the minute when they come. Left of it is the time before they arrive, right of it the time they wait. For every person, these two add up to 60.
      </p>
    ),
    instruction: "Pick a person and compare the two parts of the row.",
    notice: (s) => {
      const t = arrival(s.person);
      return live(`Person ${s.person} comes after ${num(t)} minutes and waits ${num(60 - t)}. Together that is 60.`);
    },
    enter: [{ to: scene({ scene: "crowd", look: "twice", person: 5 }), durationMs: 0, holdMs: 700 }, { to: { person: 125 }, durationMs: 2800, holdMs: 500 }, { to: { person: 45 }, durationMs: 1400 }],
    controls: ["person"],
  },
  {
    id: "by-parts",
    title: "Box minus one part is the other part",
    body: (
      <>
        <p>
          All rows together fill a box. The curve cuts it in two: arrival times and waiting times. Know one part, and you get the other by subtracting. Here v(t) = t²/20 is the number of people
          at minute t, and T is when the doors open:
        </p>
        <Formula display tex={(c) => `${c("area", "\\int_0^T v\\,dt")} = T\\cdot v(T) - ${c("output", "\\int_0^T t\\,v'(t)\\,dt")}`} />
        <p>
          This is <strong>integration by parts</strong>, the product rule read backward. It swaps an area you want for the other part of the box. Use it when the other part is easier.
        </p>
      </>
    ),
    instruction: "Open the doors earlier. What happens to the average wait?",
    notice: (s) => {
      const c = crowdSums(s.T);
      return live(`The box is ${big(c.box)} minutes, the arrival times ${big(c.arrivals)}. What is left is ${big(c.waiting)} minutes of waiting, on average ${num(c.average)} per person.`);
    },
    enter: [{ to: scene({ scene: "crowd", look: "parts", T: 60 }), durationMs: 0 }],
    controls: ["T"],
  },
  {
    id: "x-cos-x",
    title: "x · cos x",
    body: (
      <>
        <p>
          What is the area for x · cos x from 0 to π/2? Draw the sine curve in its box, π/2 wide and 1 tall. A thin row left of the curve is x long. And it is as thick as sine&rsquo;s rise,
          cos x for each bit of x. So all the rows together are the area we want. The other part lies under the sine curve, and that is 1:
        </p>
        <Formula display tex={(c) => `${c("output", "\\int_0^{\\pi/2} x\\cos x\\,dx")} = \\tfrac{\\pi}{2} - ${c("area", "1")} \\approx 0.5708`} />
      </>
    ),
    instruction: "Move the row, then move the end b.",
    notice: (s) => {
      const c = cosineSums(s.j);
      const r = (s.q * Math.PI) / 12;
      const text = angleText(s.q);
      if (s.q > s.j) return live(`The row lies beyond the end b. Box ${num(c.box)}, under the curve ${num(c.under)}, left over ${num(c.rest)}.`);
      return live(
        `The row at x ${text.startsWith("≈") ? text : `= ${text}`} is ${num(r)} long, and the sine curve rises at the rate ${num(Math.cos(r))} there. Box ${num(c.box)}, under the curve ${num(c.under)}, left over ${num(c.rest)}.`,
      );
    },
    enter: [{ to: scene({ scene: "cosine", look: "row", j: 6, q: 1 }), durationMs: 0, holdMs: 600 }, { to: { q: 5 }, durationMs: 2600, holdMs: 400 }, { to: { q: 4 }, durationMs: 800 }],
    controls: ["q", "j"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        <strong>8 liters</strong> run out on the screen, just like in reality. Playing a film at another speed changes the shape of the graph, but not its area.
        So when an area looks hard, ask two things. Is it an easy one, played as a film? Or is it one part of a box whose other part is easy?
      </p>
    ),
    instruction: "Play the film once more.",
    notice: (s) => {
      const m = filmOf(s);
      return live(`After ${num(m.xOf(s.u))} minutes on the screen and ${num(s.u)} in reality, ${liters(m.F(s.u))} have run out in both.`);
    },
    enter: [{ to: scene({ look: "answer", u: 0 }), durationMs: 0, holdMs: 500 }, { to: { u: 4 }, durationMs: 3200 }],
    controls: ["u"],
  },
];

