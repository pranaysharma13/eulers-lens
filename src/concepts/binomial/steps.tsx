import Link from "next/link";
import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { bandOf, chanceBetween, chanceOf, exactShare, flipsText, headsText, landed, meanText, pText, percentText, runText, sdText, seqText, shareText, type BinControl, type BinState } from "./math";

type Step = GuidedStep<BinState, BinControl, keyof BinState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<BinState>): BinState => ({ view: "bars", n: 10, p20: 10, k: 5, seq: 0b1010, seed: 1, balls: 0, trace: false, expected: true, band: false, marks: false, ...over });

export const steps: readonly Step[] = [
  {
    id: "two",
    title: "Two flips, four paths",
    body: (
      <p>
        Start small: flip a coin twice. Picture a ball falling through pegs. For tails it goes left, for heads it goes right. Each way down is
        one sequence of flips, and there are four: HH, HT, TH and TT. The coin is fair, so all four are equally likely. Two of them end in
        the middle, so exactly one head has chance 2/4, or 1/2.
      </p>
    ),
    instruction: "Step through the four paths.",
    notice: (s) => (
      <span data-testid="notice-live">
        This path is {seqText(s.seq, 2)}: {headsText(s.k)}. {s.k === 1 ? "HT and TH are different paths to the same slot." : "It is the only path to its slot."}
      </span>
    ),
    enter: [{ to: base({ view: "paths", n: 2, k: 1, seq: 0b10 }) }],
    controls: ["all-paths"],
  },
  {
    id: "count",
    title: "Count the paths",
    body: (
      <p>
        With 4 flips there are 16 paths. How many reach each slot? No need to trace them all. A ball can only reach a peg from the pegs
        just above it, so add their numbers. The bottom row reads 1, 4, 6, 4, 1. It is a row of the triangle on{" "}
        <Link href="/concepts/counting" className="underline underline-offset-4">
          the counting page
        </Link>
        : C(4, k) paths lead to k heads. So exactly 2 heads has chance 6/16 = 37.5%.
      </p>
    ),
    instruction: "Find all six paths to 2 heads, then try another slot.",
    notice: (s) => (
      <span data-testid="notice-live">
        {headsText(s.k)}: {shareText(chanceOf(4, 10, s.k))}. The highlighted path is {seqText(s.seq, 4)}.{" "}
        {s.k === 0 || s.k === 4 ? "Only one order gives this result." : "The middle is likelier because more orders lead there."}
      </span>
    ),
    enter: [{ to: base({ view: "paths", n: 4, k: 2, seq: 0b1010 }) }],
    controls: ["same-slot", "slot"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          Now the real board: 10 flips, 10 rows of pegs, and 2 · 2 · … · 2 = 1024 equally likely paths. The middle slot, 5 heads, gets more
          of them than any other. What share of all paths is that?
        </p>
        <Predict options={["About a half", "About a quarter", "About a tenth"]} testId="predict-five" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">There are 11 slots to share the paths: 0 to 10 heads.</span>,
    enter: [{ to: base({ view: "balls" }) }],
    controls: [],
  },
  {
    id: "reveal",
    title: "252 of 1024",
    body: (
      <>
        <p>The number above each bar counts the paths to it. C(10, 5) = 252 of them end at exactly 5 heads:</p>
        <Formula display tex={(c) => `P(5) = \\frac{${c("area", "252")}}{1024} = ${c("area", "\\frac{63}{256}")} \\approx 24.61\\%`} />
        <p>
          That is just under a quarter. The most likely result fails to happen about three times out of four. Its neighbors are close behind,
          with 210 paths each.
        </p>
      </>
    ),
    instruction: "Select other bars and compare.",
    notice: (s) => (
      <span data-testid="notice-live">
        Exactly {headsText(s.k)}: {shareText(chanceOf(10, 10, s.k))}. {s.k === 5 ? "This is the tallest bar, and still less than a quarter." : `${10 - s.k} ${10 - s.k === 1 ? "head has" : "heads have"} the same chance: swap heads and tails in every path.`}
      </span>
    ),
    enter: [{ to: base({}) }],
    controls: ["slot"],
  },
  {
    id: "balls",
    title: "Drop 1000 balls",
    body: (
      <p>
        Does the counting match what happens? Let 1000 balls fall, each one ten flips. The dashed outlines show how many balls each slot
        gets on average. In run 1, slot 5 gets 265 balls instead of about 246. Each run misses the outlines a little, and each in its own
        way. This is one run, not a proof. Why shares settle down like this is the subject of a later page.
      </p>
    ),
    instruction: "Drop single balls and follow them, or drop a new 1000.",
    notice: (s) => {
      const counts = landed(s);
      const most = Math.max(...counts);
      const top = counts.flatMap((c, h) => (c === most ? [h] : []));
      return (
        <span data-testid="notice-live">
          {runText(s)}
          {s.balls >= 100 ? ` The fullest ${top.length > 1 ? "slots are" : "slot is"} ${top.join(" and ")}.` : ""}
        </span>
      );
    },
    enter: [{ to: base({ view: "balls" }) }, { to: { balls: 6, trace: true }, durationMs: 2400, holdMs: 500 }, { to: { balls: 1000, trace: false }, durationMs: 3000 }],
    controls: ["one-ball", "run"],
  },
  {
    id: "more",
    title: "More flips, two surprises",
    body: (
      <p>
        Flip more often and exactly half heads gets <em>rarer</em>: from about 25% at 10 flips to about 8% at 100, because more slots share the
        chance. But look at the wide zone from 40% to 60% heads. It holds 65.625% of the chance at 10 flips and about 96.48% at 100. So with
        many flips, hitting exactly half is unlikely, and landing near half is almost certain.
      </p>
    ),
    instruction: "Move from 10 to 100 flips in tens, and watch both numbers.",
    notice: (s) => {
      const z = bandOf(s.n);
      return (
        <span data-testid="notice-live">
          {s.n} flips: exactly {s.k} heads {exactShare(chanceOf(s.n, 10, s.k))}, but {z.from} to {z.to} heads {exactShare(chanceBetween(s.n, 10, z.from, z.to))}.
        </span>
      );
    },
    enter: [{ to: base({ band: true }), holdMs: 1400 }, { to: { n: 20, k: 10 }, durationMs: 0, holdMs: 1400 }, { to: { n: 100, k: 50 }, durationMs: 3200 }],
    controls: ["tens"],
  },
  {
    id: "unfair",
    title: "An unfair coin",
    body: (
      <>
        <p>
          Bend the coin so that heads comes up only 30% of the time. The paths stay the same, but now they aren&rsquo;t equally likely. A
          path with 3 heads and 7 tails has chance 0.3³ · 0.7⁷, whatever the order, and 120 paths look like that. So P(3) = 120 · 0.3³ · 0.7⁷ ≈
          26.68%. In general:
        </p>
        <Formula display tex={(c) => `P(k) = ${c("area", "C(n, k)")} \\cdot ${c("input", "p")}^k (1 - ${c("input", "p")})^{n-k}`} />
        <p>Number of paths, times the chance of each one.</p>
      </>
    ),
    instruction: "Change the chance of heads and watch the hill slide.",
    notice: (s) => (
      <span data-testid="notice-live">
        Heads {percentText(s.p20)} of the time: exactly {headsText(s.k)} {exactShare(chanceOf(10, s.p20, s.k))}. {s.p20 === 10 ? "With a fair coin the picture is a mirror image of itself." : "The hill is no longer a mirror image of itself."}
      </span>
    ),
    enter: [{ to: base({ k: 3 }), holdMs: 900 }, { to: { p20: 6 }, durationMs: 1800 }],
    controls: ["chance", "slot"],
  },
  {
    id: "spread",
    title: "Center and spread",
    body: (
      <>
        <p>
          Where is the hill, and how wide is it? One flip gives p heads on average, and expected values add, so n flips give np. For 10 flips at
          30% that is 3 heads. The standard deviation has a short formula too:
        </p>
        <Formula display tex={(c) => `${c("output", "\\text{mean}")} = n${c("input", "p")} \\qquad ${c("vector", "\\text{SD}")} = \\sqrt{n${c("input", "p")}(1 - ${c("input", "p")})}`} />
        <p>Theory shows why. Four times as many flips make the hill twice as wide, not four times.</p>
      </>
    ),
    instruction: "Go from 10 flips to 40 and compare the standard deviations.",
    notice: (s) => (
      <span data-testid="notice-live">
        {flipsText(s.n)} at p = {pText(s.p20)}: mean {meanText(s.n, s.p20)}, SD {sdText(s.n, s.p20)}.
      </span>
    ),
    enter: [{ to: base({ p20: 6, k: 3, marks: true }) }],
    controls: ["flips", "chance"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Exactly 5 heads in 10 flips has chance 63/256 ≈ 24.61%. It is the most likely result, yet you will usually see something else. Being off
        by one is no surprise: 4, 5 or 6 heads together have chance 21/32 = 65.625%. &ldquo;Most likely&rdquo; and &ldquo;likely&rdquo; are not
        the same thing.
      </p>
    ),
    instruction: "Ask your own question: change the flips, the coin and the number of heads.",
    notice: (s) => (
      <span data-testid="notice-live">
        {flipsText(s.n)}, heads {percentText(s.p20)} of the time: exactly {headsText(s.k)} {exactShare(chanceOf(s.n, s.p20, s.k))}.
      </span>
    ),
    enter: [{ to: base({}) }],
    controls: ["flips", "chance", "slot"],
  },
];
