import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { SLOW_START, SLOW_TOUCH, STRAIGHT, WITH_JAM, atClock, average, biggest, clock, extremes, gapAt, howOften, initialState, isStraight, km, kmh, momentsOf, reachOf, speedAt, type MeanControl, type MeanState } from "./math";

type Step = GuidedStep<MeanState, MeanControl, keyof MeanState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<MeanState>): MeanState => ({ ...initialState, t: 0, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

const momentList = (s: MeanState) => momentsOf(s).at.map((u) => clock(u * 60 * s.T)).join(", ").replace(/, ([^,]*)$/, " and $1");

export const steps: readonly Step[] = [
  {
    id: "two-photos",
    title: "Two photos",
    body: (
      <p>
        Put time on the bottom axis and the place on the road on the side. Each photo is one point: 0 km at 10:00, and 10 km at 10:05. The straight line between them climbs 10 km in 5 minutes. That
        is its slope, and it is the <strong>average speed</strong>: 10 km in one twelfth of an hour, or 120 km/h. So the average is over the limit. But an average is not a speed that anyone has seen on the dial.
      </p>
    ),
    instruction: "Move the time of the second photo.",
    notice: (s) => live(`10 km in ${num(s.T)} minutes is an average of ${kmh(average(s))}.`),
    enter: [{ to: base({ look: "photos", T: 8 }), durationMs: 0, holdMs: 700 }, { to: { T: 5 }, durationMs: 2000 }],
    controls: ["clock"],
  },
  {
    id: "other-trips",
    title: "Many trips fit",
    body: (
      <p>
        The photos don&rsquo;t show what happened in between. The car could have started slowly and then raced. It could have been held up in a traffic jam. Each trip is a curve between the same two points. The{" "}
        <strong>speed at a moment</strong> is how steep the curve is there, the slope of its tangent. It changes all the time. The average does not: it depends only on the two photos.
      </p>
    ),
    instruction: "Drag the three gray points to bend the trip. Drag the black one to read the speed.",
    notice: (s) => {
      if (isStraight(s)) return live("A steady trip: 120 km/h from start to end.");
      const { slow, fast } = extremes(s);
      return live(`${atClock(s.t)} the car does ${kmh(speedAt(s, s.t))}. On this trip its speed goes from ${num(slow)} to ${num(fast)} km/h. The average is still 120.`);
    },
    enter: [{ to: base({ look: "trips", ...STRAIGHT }), durationMs: 0, holdMs: 600 }, { to: SLOW_START, durationMs: 1300, holdMs: 500 }, { to: { t: 240 }, durationMs: 2200, holdMs: 400 }, { to: { ...WITH_JAM, t: 150 }, durationMs: 1800 }],
    controls: ["trip", "t"],
  },
  {
    id: "predict",
    title: "Guess first: can you avoid it?",
    body: (
      <>
        <p>
          The driver has an idea. &ldquo;I was slower than 120 for a while, and faster than 120 for a while. But I was never <em>at</em> 120.&rdquo; Think of a real car, whose speed never changes in no time. Could a trip between the two photos never show 120, not even for an instant?
        </p>
        <Predict options={["Yes, with a clever trip", "No, never"]} testId="predict-avoid" />
      </>
    ),
    instruction: "Pick an answer, then go on to see it happen.",
    notice: "The dashed line is the average. Its slope is 120 km/h.",
    enter: [{ to: base({ look: "guess" }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "slide",
    title: "Slide the line",
    body: (
      <p>
        No, never. Here is a way to see it. Take the straight line between the photos and slide it toward the trip, without turning it. At first it cuts through the curve. Go on until it is about to lose contact. At that last place it
        doesn&rsquo;t cut any more, it only <em>touches</em>. So there it is the tangent. All these lines have the same slope, 120. So at that moment the car does exactly 120 km/h.
      </p>
    ),
    instruction: "Slide the line until it only touches.",
    notice: (s) => {
      const b = biggest(s);
      if (!b) return live("This trip lies on the line itself: 120 km/h all the way.");
      return live(s.slide === 1 ? `The line touches at ${clock(b.u * 300)}, ${km(Math.abs(b.gap))} away from where it began. At that moment the speed is exactly 120 km/h.` : `The line has moved by ${km(Math.abs(b.gap) * s.slide)}. ${s.slide === 0 ? "Its slope is 120 km/h." : "It still cuts through the trip, and its slope is still 120 km/h."}`);
    },
    enter: [{ to: base({ look: "slide" }), durationMs: 0, holdMs: 800 }, { to: { slide: 1 }, durationMs: 3200 }],
    controls: ["slide"],
  },
  {
    id: "beside",
    title: "A car beside it",
    body: (
      <>
        <p>
          Why must there be a last place? Let a second car drive along at a steady 120. Both are level at 10:00 and again at 10:05. So the gap between them starts at 0 and ends at 0. If it isn&rsquo;t 0 all the time, it is
          biggest somewhere in between.
        </p>
        <p>
          You know from{" "}
          <em>highest and lowest points</em> what happens there: the curve of the gap is flat. The gap neither grows nor shrinks, so both cars have the same speed. Ours does 120.
        </p>
      </>
    ),
    instruction: "Drag the point to where the gap is biggest.",
    notice: (s) => {
      const gap = gapAt(s, s.t);
      const v = speedAt(s, s.t) ?? 0;
      const max = biggest(s);
      const where = gap === 0 ? "the cars are level" : `our car is ${km(Math.abs(gap))} ${gap < 0 ? "behind" : "ahead"}`;
      if (max && Math.abs(max.u * 300 - s.t) < 1e-6) return live(`${atClock(s.t)} ${where}. This is the biggest gap, and both cars do exactly 120 km/h.`);
      const trend = Math.abs(v - 120) < 1e-6 ? "both do 120 km/h" : `it does ${kmh(v)}, ${v < 120 ? "slower" : "faster"} than the steady car`;
      return live(`${atClock(s.t)} ${where}, and ${trend}.`);
    },
    enter: [{ to: base({ view: "gap", look: "beside" }), durationMs: 0, holdMs: 700 }, { to: { t: 300 }, durationMs: 3000, holdMs: 500 }, { to: { t: SLOW_TOUCH }, durationMs: 1800 }],
    controls: ["t"],
  },
  {
    id: "needs",
    title: "What it needs",
    body: (
      <p>
        The argument needs two things. The trip must have a speed at every moment in between, so the curve has <strong>no corners</strong>. And the car must not jump, so it has <strong>no gaps</strong>. Break one of them and the promise is gone. A car that switches from 100 to 140
        km/h in no time averages 120 and never shows it. Neither does one that drives 96 km/h and skips 2 km of road. Real cars can do neither.
      </p>
    ),
    instruction: "Switch between the two broken trips, and move along them.",
    notice: (s) => {
      const v = speedAt(s, s.t);
      if (s.trip === "corner") return live(v === null ? "At the corner there is no speed: 100 just before, 140 just after." : `${atClock(s.t)} the car does ${num(v)} km/h. The average is 120, but no moment shows it.`);
      return live(v === null ? "Here the car jumps ahead by 2 km. There is no speed at this moment." : `${atClock(s.t)} the car does ${num(v)} km/h. The average is 120, because 2 km were never driven.`);
    },
    enter: [{ to: base({ look: "break", trip: "corner" }), durationMs: 0, holdMs: 500 }, { to: { t: 300 }, durationMs: 2600, holdMs: 500 }, { to: { t: 60 }, durationMs: 900 }],
    controls: ["break", "t"],
  },
  {
    id: "buys",
    title: "What it buys you",
    body: (
      <>
        <p>
          It turns what you know about every moment into something about the whole trip. If the speedometer shows 0 all the time, the car never moved. Obvious? It needs a reason, and here it is: two different places would
          give an average that isn&rsquo;t 0, and some moment would have to show it.
        </p>
        <p>
          Now take two cars that always show the same speed. The gap between them has the speed 0. So it never changes. This is where the famous &ldquo;+ C&rdquo; comes from:
        </p>
        <Formula display tex={(c) => `${c("input", "f'")} = ${c("curve", "g'")} \\;\\text{ everywhere} \\quad\\Rightarrow\\quad ${c("input", "f")} = ${c("curve", "g")} + ${c("output", "C")}`} />
      </>
    ),
    instruction: "Change the distance between the cars, then move along the trip.",
    notice: (s) => live(`${atClock(s.t)} both cars do ${kmh(speedAt(s, s.t))}. They are ${km(s.lead)} apart, as at the start.`),
    enter: [{ to: base({ look: "pair", ...WITH_JAM, lead: 2 }), durationMs: 0, holdMs: 600 }, { to: { t: 300 }, durationMs: 3200, holdMs: 400 }, { to: { t: 150 }, durationMs: 1000 }],
    controls: ["lead", "t"],
  },
  {
    id: "limit",
    title: "A limit on the speed",
    body: (
      <>
        <p>
          Turn it around. If the speed is never above some limit, then no average is either. So after 5 minutes the car can&rsquo;t be farther than the limit allows. At no more than 100 km/h that is
        </p>
        <Formula display tex={(c) => `${c("slope", "100")} \\cdot \\tfrac{5}{60} = \\tfrac{25}{3} \\approx 8.33 \\text{ km.}`} />
        <p>The second camera stands at 10 km. For a driver who kept to the limit, it is out of reach.</p>
      </>
    ),
    instruction: "Raise the limit until the second photo is possible.",
    notice: (s) => {
      const r = reachOf(s);
      return live(`At no more than ${num(s.limit)} km/h the car gets at most ${km(r)} far. ${r === 10 ? "The photo is just possible, with exactly 120 all the way." : r < 10 ? "The second photo is out of reach." : "The second photo is possible."}`);
    },
    enter: [{ to: base({ look: "limit", limit: 130 }), durationMs: 0, holdMs: 700 }, { to: { limit: 100 }, durationMs: 2200 }],
    controls: ["limit"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        <strong>No.</strong> 10 km in 5 minutes is an average of 120 km/h. So at some moment the car did exactly 120, whatever it did the rest of the time. What if the clocks only show whole minutes? Then the photos are still less than 6 minutes apart, and
        the average is still above 100. Two photos can&rsquo;t say <em>when</em> the car was too fast. But they prove that it was.
      </p>
    ),
    instruction: "Bend the trip as you like. Can you make 120 disappear?",
    notice: (s) => live(isStraight(s) ? "This trip does 120 km/h all the way." : `This trip shows 120 km/h ${howOften(s)}${momentsOf(s).whole ? "" : `: at ${momentList(s)}`}.`),
    enter: [{ to: base({ look: "answer", t: 0 }), durationMs: 0, holdMs: 900 }, { to: WITH_JAM, durationMs: 1800 }],
    controls: ["trip"],
  },
];
