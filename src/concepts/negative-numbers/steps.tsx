import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { NOW, num, statement, temperature, whenText, type NegControl, type NegState } from "./math";

type Step = GuidedStep<NegState, NegControl, keyof NegState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<NegState>): NegState => ({ view: "line", op: "add", a: -3, b: -2, walk: 1, times: 1, hours: 0, rows: 6, reach: 10, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const steps1 = (n: number) => `${n} ${n === 1 ? "step" : "steps"}`;

function walkText({ op, a, b }: NegState): string {
  const first = `${statement(op, a, b)}.`;
  if (op === "sub") return `${first} Taking away ${num(b)} is the same as adding its opposite: ${statement("add", a, -b)}.`;
  if (b === 0) return `${first} Adding 0 is no walk at all.`;
  return `${first} Adding ${num(b)} is a walk of ${steps1(Math.abs(b))} to the ${b < 0 ? "left" : "right"}.`;
}

function clockText({ hours }: NegState): string {
  if (hours === 0) return "Now: −3 °C.";
  const t = temperature(hours);
  const change = Math.abs(t - NOW);
  const when = whenText(hours);
  return `${when.charAt(0).toUpperCase()}${when.slice(1)}: ${num(t)} °C. That is ${num(change)} ${change === 1 ? "degree" : "degrees"} ${hours < 0 ? "warmer" : "colder"} than now.`;
}

export const steps: readonly Step[] = [
  {
    id: "past-zero",
    title: "The line goes on past 0",
    body: (
      <p>
        A thermometer doesn&rsquo;t stop at 0. Go one degree lower and you are at −1, then −2, then −3. The minus sign only says which side of 0 you
        are on. The number after it says how far away. And lower always means smaller: −5 is colder than −2, so −5 is <em>less than</em> −2, even
        though 5 is more than 2.
      </p>
    ),
    instruction: "Move the temperature up and down across 0.",
    notice: (s) =>
      live(s.a === 0 ? "0 is neither positive nor negative. It is where the two sides meet." : `${num(s.a)} is ${steps1(Math.abs(s.a))} ${s.a < 0 ? "below" : "above"} 0, so it is ${s.a < 0 ? "less" : "more"} than 0.`),
    enter: [{ to: base({ view: "thermo" }) }],
    controls: ["temp"],
  },
  {
    id: "walk",
    title: "Adding moves you",
    body: (
      <>
        <p>
          Lay the thermometer on its side, and it is a number line. Adding a number is a walk: 2 means two steps to the right, and −2 means two steps
          to the left. So −3 + (−2) = −5.
        </p>
        <p>
          Subtracting undoes a walk. To take away −5 is to undo five steps to the left, and that means five steps to the <em>right</em>: −3 − (−5) = 2.
        </p>
      </>
    ),
    instruction: "Switch between adding and subtracting, and move a and b.",
    notice: (s) => live(walkText(s)),
    enter: [
      { to: base({ walk: 0 }), durationMs: 0 },
      { to: { walk: 1 }, durationMs: 1100, holdMs: 1400 },
      { to: { op: "sub", b: -5, walk: 0 }, durationMs: 0, holdMs: 500 },
      { to: { walk: 1 }, durationMs: 1600 },
    ],
    controls: ["op", "ab"],
  },
  {
    id: "distance",
    title: "How far apart?",
    body: (
      <>
        <p>
          In the morning it is −4 °C, in the afternoon 3 °C. How much warmer did it get? Count the steps: four to reach 0, then three more, so 7
          degrees. In numbers that is 3 − (−4) = 7. A distance has no direction, so it is never negative. The bars mean &ldquo;leave out the
          sign&rdquo;, and with them the order doesn&rsquo;t matter:
        </p>
        <Formula display tex={(c) => `|${c("vector", "3")} - (${c("input", "-4")})| = |${c("input", "-4")} - ${c("vector", "3")}| = ${c("output", "7")}`} />
      </>
    ),
    instruction: "Drag a and b. Put them on the same side of 0, then swap them.",
    notice: (s) => live(`From ${num(s.a)} to ${num(s.b)}: ${statement("gap", s.a, s.b)}. The number |x| on its own is the distance from x to 0.`),
    enter: [{ to: base({ op: "gap", a: -4, b: -4 }), durationMs: 0 }, { to: { b: 3 }, durationMs: 1500 }],
    controls: ["drag"],
  },
  {
    id: "stretch",
    title: "Times 2 stretches the line",
    body: (
      <p>
        Now multiply <em>every</em> number by 2 at once. 1 goes to 2, and 3 goes to 6. On the other side, −3 goes to −6, because twice as far below 0
        is −6. Only 0 stays where it is. The whole line stretches away from 0, like a rubber band held at the middle.
      </p>
    ),
    instruction: "Try the factors 1, 2 and 3. Follow the big dot.",
    notice: (s) => live(`${statement("mul", s.a, s.b)}. Every number keeps its side of 0 and ends up ${s.a === 1 ? "exactly where it was" : `${num(s.a)} times as far away`}.`),
    enter: [{ to: base({ op: "mul", a: 2, b: 3, times: 0, reach: 6 }), durationMs: 0 }, { to: { times: 1 }, durationMs: 1800 }],
    controls: ["factor"],
  },
  {
    id: "predict",
    title: "Guess first: times −1",
    body: (
      <>
        <p>
          Multiplying by 2 stretched the line, and multiplying by 1 left it alone. What about −1? You know one side already: −1 is one step below 0,
          so 3 × (−1) is three such steps, −3. What will the whole line do?
        </p>
        <Predict options={["Slide to the left", "Turn around 0", "Shrink to 0"]} testId="predict-turn" />
      </>
    ),
    instruction: "Pick an answer, then go on to see the line move.",
    notice: "Think about where −3 has to go, and where 0 has to go.",
    enter: [{ to: base({ op: "mul", a: -1, b: 3, times: 0, reach: 6 }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "half-turn",
    title: "A half turn",
    body: (
      <p>
        The line turns around 0. 3 lands on −3, and −3 lands on 3. Every number changes places with its <em>opposite</em>, the number equally far away
        on the other side. So what happens if you do it twice? Two half turns make a full turn, and everything is back where it started. That is why
        (−1) × (−1) = 1. Remember this half turn: on the page about complex numbers, it splits into two quarter turns.
      </p>
    ),
    instruction: "Press “One more half turn”. Then try −2, which turns and stretches.",
    notice: (s) =>
      live(s.times === 2 ? `After two half turns, ${num(s.b)} is back at ${num(s.b)}. So (−1) × (−1) = 1.` : `${statement("mul", s.a, s.b)}, and ${statement("mul", s.a, -s.b)}. A negative factor swaps the two sides of 0.`),
    enter: [{ to: base({ op: "mul", a: -1, b: 3, times: 0, reach: 6 }), durationMs: 0 }, { to: { times: 1 }, durationMs: 2200 }],
    controls: ["factor", "again"],
  },
  {
    id: "pattern",
    title: "Keep the pattern going",
    body: (
      <p>
        If you don&rsquo;t trust the picture, count. 3 × (−2) is three times −2, so −6. Then 2 × (−2) = −4, 1 × (−2) = −2 and 0 × (−2) = 0. Each line
        has one −2 fewer than the line above, and taking away −2 means going up by 2. If multiplying is to keep working like that below 0, the next
        line has no choice: (−1) × (−2) = 2.
      </p>
    ),
    instruction: "Add the lines one at a time. Then change the second number.",
    notice: (s) => live(s.b === 0 ? "With 0 as the second number, every product is 0." : `Each line is ${num(Math.abs(s.b))} ${s.b < 0 ? "more" : "less"} than the one above it, all the way down${s.rows === 6 ? `: ${statement("mul", -2, s.b)}` : ""}.`),
    enter: [
      { to: base({ view: "pattern", b: -2, rows: 1 }), durationMs: 0, holdMs: 300 },
      { to: { rows: 4 }, durationMs: 1800, holdMs: 1200 },
      { to: { rows: 6 }, durationMs: 1200 },
    ],
    controls: ["rows", "b"],
  },
  {
    id: "clock",
    title: "Run the clock backward",
    body: (
      <>
        <p>
          Back to the cold night. It is −3 °C now, and each hour changes the temperature by −2. After t hours it is
        </p>
        <Formula display tex={(c) => `${c("output", "\\text{temperature}")} = -3 + (-2) \\times t`} />
        <p>An hour from now, t = 1, and it is −5. But time can be negative too: t = −1 is an hour ago. If it has been falling all along, it was warmer then.</p>
      </>
    ),
    instruction: "Move the clock into the past, then into the future.",
    notice: (s) => live(`t = ${num(s.hours)}: −3 + (−2) × ${s.hours < 0 ? `(${num(s.hours)})` : num(s.hours)} = ${num(temperature(s.hours))}, so ${s.hours === 0 ? "it is" : s.hours < 0 ? "it was" : "it will be"} ${num(temperature(s.hours))} °C ${whenText(s.hours)}.`),
    enter: [{ to: base({ view: "clock", hours: 0 }), durationMs: 0, holdMs: 400 }, { to: { hours: 1 }, durationMs: 1200, holdMs: 700 }, { to: { hours: -1 }, durationMs: 1600 }],
    controls: ["hours"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Two hours ago means t = −2. The change since then was −2 degrees an hour, so going back undoes it: (−2) × (−2) = 4 degrees warmer. The
        temperature was −3 + 4 = <strong>1 °C</strong>, just above freezing. A negative rate times a negative time is a positive change. You never
        needed a rule to memorize for that, only a clock that runs backward.
      </p>
    ),
    instruction: "Find the moment when it was exactly 0 °C.",
    notice: (s) => live(clockText(s)),
    enter: [{ to: base({ view: "clock", hours: 0 }), durationMs: 0, holdMs: 400 }, { to: { hours: -2 }, durationMs: 2200 }],
    controls: ["hours"],
  },
];
