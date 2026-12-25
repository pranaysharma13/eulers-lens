import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { FAIR, START, dollars, eText, isSettled, meanOf, outcomeText, rollsOf, runText, type EvControl, type EvState } from "./math";

type Step = GuidedStep<EvState, EvControl, keyof EvState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<EvState>): EvState => ({ view: "game", nets: START, showMean: true, seed: 1, games: 0, ...over });

/** What the balance says about the game, from your side of the table. */
function verdict(s: EvState): string {
  const { value } = meanOf(s.nets);
  return value === 0 ? "The game is fair." : value < 0 ? "On average you lose." : "On average you win.";
}

export const steps: readonly Step[] = [
  {
    id: "results",
    title: "Six faces, six results",
    body: (
      <p>
        Before you decide, write down everything that can happen. A 1, 2, 3, 4 or 5 wins nothing, so you are down the $1 you paid. A 6 pays
        $5, but you paid $1 for the ticket, so you are up $4. Here is the game on a line of dollars: one dot for each face of the die, placed at
        what it leaves you with.
      </p>
    ),
    instruction: "Play a few games and see which dot gets the ring.",
    notice: (s) => {
      const last = s.games > 0 ? rollsOf(s.seed, s.games)[s.games - 1] : null;
      return (
        <span data-testid="notice-live">
          The six dots are equally likely, because the die is fair. {last === null ? "Nothing has been rolled yet." : `Game ${s.games}: a ${last}, so ${outcomeText(s.nets[last - 1])}.`}
        </span>
      );
    },
    enter: [{ to: base({ showMean: false }) }],
    controls: ["one-game"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          Five small losses, one bigger win. The win is four times as big as a loss, but it comes up only one time in six on average. If
          you played this game all evening, how would you go home?
        </p>
        <Predict options={["With more money", "About even", "With less money"]} testId="predict-game" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. Try to see where a support under the line would keep it level.</span>,
    enter: [{ to: base({ showMean: false }) }],
    controls: [],
  },
  {
    id: "balance",
    title: "The balance point",
    body: (
      <>
        <p>
          Let every dot weigh 1/6, its probability. Five dots sit at −1, so that spot weighs 5/6, and the win at +4 weighs 1/6. The line
          balances where the mean of the six dots is. That point is the <em>expected value</em>, written E:
        </p>
        <Formula display tex={(c) => `${c("output", "E")} = (-1) \\cdot \\tfrac{5}{6} + 4 \\cdot \\tfrac{1}{6} = ${c("output", "-\\tfrac{1}{6}")}`} />
        <p>It is a little below zero: you lose 1/6 of a dollar per game on average, about 17 cents.</p>
      </>
    ),
    instruction: "Drag a dot to change what a face pays, and watch the balance point follow.",
    notice: (s) => (
      <span data-testid="notice-live">
        One far dot nearly holds up five close ones. Right now {eText(meanOf(s.nets))}. {verdict(s)}
      </span>
    ),
    enter: [{ to: base({}) }],
    controls: ["drag"],
  },
  {
    id: "run",
    title: "Play it 1000 times",
    body: (
      <p>
        Does the balance point say anything about real games? Here is run 1. After 10 games you are $5 ahead, and the game looks great. After
        1000 games you are $215 behind. The line shows the average per game so far: wild at first, then calmer and near the dashed line. It
        doesn&rsquo;t have to land on it. This is one run, not a proof, and a later page explains why averages settle down like this.
      </p>
    ),
    instruction: "Move the slider back to the first few games, then play a new run.",
    notice: (s) => (
      <span data-testid="notice-live">
        {runText(s)} The expected value is −1/6 ≈ −0.1667.
      </span>
    ),
    enter: [
      { to: base({ view: "run" }) },
      { to: { games: 10 }, durationMs: 1000, holdMs: 1600 },
      { to: { games: 1000 }, durationMs: 3600 },
    ],
    controls: ["games", "again"],
  },
  {
    id: "never",
    title: "The result you never see",
    body: (
      <p>
        So what should you expect from the next game? Not a loss of 1/6 of a dollar. No face pays that: you lose $1 or you win $4, and
        nothing else ever happens. &ldquo;Expected&rdquo; is a misleading word. The expected value is not a prediction for one game. It is
        the price of playing, averaged over all the games you might play.
      </p>
    ),
    instruction: "Play one game after another and look for a result of −1/6.",
    notice: (s) => {
      const last = s.games > 0 ? rollsOf(s.seed, s.games)[s.games - 1] : null;
      return (
        <span data-testid="notice-live">
          There is no dot at the balance point. {last === null ? "Nothing has been rolled yet." : `Last roll: ${last}, so ${outcomeText(s.nets[last - 1])}. ${runText(s)}`}
        </span>
      );
    },
    enter: [{ to: base({}) }],
    controls: ["one-game"],
  },
  {
    id: "fair",
    title: "Make it fair",
    body: (
      <p>
        A game is <em>fair</em> when its expected value is 0. The five losses add up to $5, so one win of $5 would cancel them. Slide the sixth
        dot from $4 to $5 and the balance point moves to 0. To leave you $5 up after a $1 ticket, the prize has to be $6. That makes sense: over
        six games that show each face once, you pay $6 and get $6 back.
      </p>
    ),
    instruction: "Drag the 6 further and see what a bigger prize does.",
    notice: (s) => (
      <span data-testid="notice-live">
        {isSettled(s.nets)
          ? `A 6 leaves you with ${dollars(s.nets[5])}, a prize of $${s.nets[5] + 1}. ${eText(meanOf(s.nets))}. ${verdict(s)}`
          : `The prize is changing. ${eText(meanOf(s.nets))}.`}
      </span>
    ),
    enter: [{ to: base({}), holdMs: 800 }, { to: { nets: FAIR }, durationMs: 1800 }],
    controls: ["drag"],
  },
  {
    id: "two-dice",
    title: "Expected values add up",
    body: (
      <>
        <p>
          Forget the money and look at the die itself. Its faces balance at 3.5. What about the total of two dice? You could balance all 36
          outcomes, and you would get 7. But there is a shortcut: just add.
        </p>
        <Formula display tex={(c) => `${c("output", "E")}(\\text{total}) = 3.5 + 3.5 = ${c("output", "7")}`} />
        <p>This always works. The expected value of a sum is the sum of the expected values, however complicated the sum is.</p>
      </>
    ),
    instruction: "Switch between one die and two dice.",
    notice: (s) => (
      <span data-testid="notice-live">
        {s.view === "one" ? "One die balances at 3.5, and no face shows 3.5." : "Two dice balance at 7. Here the expected value is also the most likely total, but that is not a rule."}
      </span>
    ),
    enter: [{ to: base({ view: "one" }), holdMs: 2200 }, { to: { view: "two" }, durationMs: 0 }],
    controls: ["dice"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        If money is the only reason to play, no: the game costs you 1/6 of a dollar each time, on average. A $6 prize would make it fair, and
        anything above $6 would put the odds on your side. Of course you may still think that the fun is worth 17 cents. The expected value
        doesn&rsquo;t tell you what to do. It tells you the price.
      </p>
    ),
    instruction: "Drag the dots and design a game you would like to play, or one you would like to run.",
    notice: (s) => (
      <span data-testid="notice-live">
        Right now {eText(meanOf(s.nets))}. {verdict(s)}
      </span>
    ),
    enter: [{ to: base({}) }],
    controls: ["drag", "one-game"],
  },
];
