import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { QUESTION, countsOf, effectOfFlag, shareText, type CondControl, type CondState } from "./math";

type Step = GuidedStep<CondState, CondControl, keyof CondState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<CondState>): CondState => ({ ...QUESTION, tested: "all", gather: 0, round: 1, ...over });

/** "Right now 9 of the 108 flagged people are sick: 9/108 = 1/12 ≈ 8.333%." */
function flaggedText(s: CondState): string {
  const c = countsOf(s);
  if (c.flagged === 0) return "Right now nobody is flagged.";
  return `Right now ${c.hit} of the ${c.flagged} flagged people are sick: ${shareText(c.hit, c.flagged)}.`;
}

export const steps: readonly Step[] = [
  {
    id: "people",
    title: "A thousand people",
    body: (
      <p>
        One in 100 sounds rare, but how rare is it? Picture 1000 people. On average, 10 of them are sick (the squares) and 990 are healthy
        (the circles). A real group of 1000 might have 8 or 13 sick people. We use the average, because it turns every percentage in the
        question into people you can count. The disease and its numbers are made up.
      </p>
    ),
    instruction: "Move the slider to make the disease rarer or more common.",
    notice: (s) => {
      const c = countsOf(s);
      return (
        <span data-testid="notice-live">
          Nobody has been tested yet. Right now {c.sick} of the {c.all} people are sick: {shareText(c.sick, c.all)}.
        </span>
      );
    },
    enter: [{ to: base({ tested: "none" }) }],
    controls: ["p"],
  },
  {
    id: "sick",
    title: "Test the sick",
    body: (
      <p>
        Now everybody takes the test. Start with the 10 sick people. The test flags 90% of them, so 9 squares fill up, and one stays empty.
        That person is sick, and the test missed it. So far the test looks good: it finds nine out of ten.
      </p>
    ),
    instruction: "Change how many of the sick the test finds.",
    notice: (s) => {
      const c = countsOf(s);
      return (
        <span data-testid="notice-live">
          Filled means flagged. Right now {c.hit} sick {c.hit === 1 ? "person is" : "people are"} flagged and {c.miss} {c.miss === 1 ? "is" : "are"} missed.
        </span>
      );
    },
    enter: [{ to: base({ tested: "none" }), holdMs: 500 }, { to: { tested: "sick" }, durationMs: 0 }],
    controls: ["d"],
  },
  {
    id: "healthy",
    title: "Test the healthy",
    body: (
      <p>
        Next, the 990 healthy people. The test is wrong for only 10% of them. But 10% of a big group is a lot of people: 99 circles fill up.
        Each one is a healthy person who gets a worrying message. Overall the test is right for 9 + 891 = 900 of the 1000 people, so it
        really is right 90% of the time.
      </p>
    ),
    instruction: "Compare the filled squares with the filled circles, then change the share of false alarms.",
    notice: (s) => {
      const c = countsOf(s);
      return (
        <span data-testid="notice-live">
          Right now {c.hit} sick and {c.wrong} healthy people are flagged, {c.flagged} in all.
        </span>
      );
    },
    enter: [{ to: base({ tested: "sick" }), holdMs: 500 }, { to: { tested: "all" }, durationMs: 0 }],
    controls: ["f"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          You took the test in a routine check, with no symptoms, and it flagged you. The test is right 90% of the time. You are one of the
          filled marks, but you don&rsquo;t know which one. How worried should you be?
        </p>
        <Predict options={["About 90% likely sick", "About 50%", "Under 10%"]} testId="predict-sick" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. The filled marks are the only people who got the same message as you.</span>,
    enter: [{ to: base({}) }],
    controls: [],
  },
  {
    id: "gather",
    title: "Keep only the flagged",
    body: (
      <>
        <p>
          You were flagged, so you can&rsquo;t be one of the empty marks. Let them go. What is left is your new world: 108 people, and only 9 of
          them are sick, the one column of squares. The false alarms from the big healthy group swamp the real ones.
        </p>
        <Formula display tex={(c) => `P(${c("output", "\\text{sick}")} \\mid \\text{flagged}) = \\frac{${c("output", "9")}}{${c("output", "9")} + ${c("area", "99")}} = \\frac{1}{12}`} />
        <p>Read the bar as &ldquo;given&rdquo;: the probability of being sick, given that you were flagged.</p>
      </>
    ),
    instruction: "Bring everyone back, then keep only the flagged again.",
    notice: (s) => (
      <span data-testid="notice-live">A test that is right 90% of the time gives a flag that is wrong 11 times out of 12. {flaggedText(s)}</span>
    ),
    enter: [{ to: base({}), holdMs: 700 }, { to: { gather: 1 }, durationMs: 2200 }],
    controls: ["gather"],
  },
  {
    id: "which-group",
    title: "Which group are you counting in?",
    body: (
      <p>
        The same 9 people give two very different numbers. Count them among the 10 sick, and it is 9/10: the chance that a sick person is
        flagged. Count them among the 108 flagged, and it is 1/12: the chance that a flagged person is sick. &ldquo;Given&rdquo; tells you which
        group to count in, and swapping the two is the most common mistake with probabilities like these.
      </p>
    ),
    instruction: "Make the disease more common and watch which of the two numbers changes.",
    notice: (s) => {
      const c = countsOf(s);
      return (
        <span data-testid="notice-live">
          Flagged, given sick: {shareText(c.hit, c.sick)}. Sick, given flagged: {shareText(c.hit, c.flagged)}.
        </span>
      );
    },
    enter: [{ to: base({}) }],
    controls: ["p", "gather"],
  },
  {
    id: "independent",
    title: "A test that tells you nothing",
    body: (
      <p>
        Throw the test away and flip a coin for everyone: heads means flagged. Now 5 of the 10 sick people are flagged, and 495 of the 990
        healthy ones. Keep only the flagged, and 5 of 500 are sick: 1 in 100, exactly as before. The world shrank, but the share of sick
        people didn&rsquo;t change. When knowing one thing doesn&rsquo;t change the chance of another, the two are <em>independent</em>.
      </p>
    ),
    instruction: "Move both sliders. When does a flag start to tell you something?",
    notice: (s) => {
      const effect = effectOfFlag(s);
      return (
        <span data-testid="notice-live">
          {effect === null
            ? "Nobody is flagged right now."
            : `${effect === "same" ? "A flag changes nothing here" : effect === "more" ? "A flag makes being sick more likely here" : "A flag makes being sick less likely here"}: ${shareText(countsOf(s).sick, countsOf(s).all)} before, ${shareText(countsOf(s).hit, countsOf(s).flagged)} after.`}
        </span>
      );
    },
    enter: [{ to: base({ d: 50, f: 50 }) }],
    controls: ["d", "f", "gather"],
  },
  {
    id: "again",
    title: "Test again",
    body: (
      <p>
        One flag isn&rsquo;t much, so take a second test. To keep whole people, picture a town of 10,000: 1080 of them were flagged once, 90
        sick and 990 healthy. The second test flags 81 of the sick and 99 of the healthy, so 81 of 180 are sick: 45%. This only works if
        the second test makes its mistakes independently of the first, among the sick and among the healthy. If the same thing fools
        both, the second adds little.
      </p>
    ),
    instruction: "Keep only the people flagged twice, then bring the others back.",
    notice: (s) => (
      <span data-testid="notice-live">It is the same test, but it starts from a group with 90 sick people in 1080 instead of 10 in 1000. {flaggedText(s)}</span>
    ),
    enter: [{ to: base({ round: 2 }), holdMs: 900 }, { to: { gather: 1 }, durationMs: 2200 }],
    controls: ["gather"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        If the test flags you, the chance that you are sick is exactly 1/12, a little over 8%. That is far below 90%, but it is still about
        eight times the 1% you started with, so a flag is a good reason for a second look and a bad reason to panic. The rule to remember:
        when something is rare, even a good test can give mostly false alarms. (Made-up numbers, not medical advice.)
      </p>
    ),
    instruction: "Find out how common the disease must be before a flag means “probably sick”.",
    notice: (s) => <span data-testid="notice-live">{flaggedText(s)}</span>,
    enter: [{ to: base({ gather: 1 }) }],
    controls: ["p", "gather"],
  },
];
