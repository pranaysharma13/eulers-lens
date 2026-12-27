import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { compareFractions } from "@/lib/math/exact";
import { cssVar } from "@/lib/palette";
import { HI, LO, comparison, gapOf, gridOf, halfway, over, ratio, raw, working, type FracControl, type FracState } from "./math";

type Step = GuidedStep<FracState, FracControl, keyof FracState>;

/** The two fractions of the question. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<FracState>): FracState => ({ view: "two", op: "cmp", p: HI, q: LO, split: 1, slide: 1, grid: false, root: false, zoom: 1, halvings: 1, swing: 0, hide: false, wide: false, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const parts = (n: number) => `${n} ${n === 1 ? "part" : "parts"}`;

/** Four unit squares, one diagonal in each: the diagonals make a square of area 2. */
function FourSquares() {
  return (
    <svg viewBox="0 0 120 120" className="mx-auto block h-28 w-28" role="img" aria-label="Four unit squares make a 2 by 2 square. One diagonal in each makes a tilted square that covers half of it.">
      <path d="M60 5L115 60L60 115L5 60Z" style={{ fill: cssVar("area"), fillOpacity: 0.18, stroke: cssVar("area"), strokeWidth: 3 }} />
      <path d="M5 5H115V115H5ZM60 5V115M5 60H115" style={{ fill: "none", stroke: "var(--el-muted)", strokeWidth: 1.5 }} />
    </svg>
  );
}

const ROOT_NOTICE: Record<number, string> = {
  1: "The end of the diagonal lies between 1 and 2.",
  10: "Between 1.4 and 1.5, and on none of the hundredths.",
  100: "Between 1.41 and 1.42, and on none of the thousandths.",
  1000: "Between 1.414 and 1.415, and still on no mark.",
};

export const steps: readonly Step[] = [
  {
    id: "cut-and-count",
    title: "Cut and count",
    body: (
      <p>
        Take the stretch from 0 to 1 and cut it into 8 equal parts. Start at 0 and count 5 of them. The point where you stop is <em>5/8</em>. That is
        all a fraction says: the bottom number, the <em>denominator</em>, tells you how finely to cut. The top number, the <em>numerator</em>, tells you
        how many parts to count.
      </p>
    ),
    instruction: "Change how many parts you count, then how finely you cut.",
    notice: (s) => live(`${raw(s.p)}: each whole is cut into ${parts(s.p.d)}, and you count ${s.p.n}.${s.p.n === s.p.d ? " All of them together make exactly 1." : ""}`),
    enter: [{ to: base({ view: "one" }) }],
    controls: ["p"],
  },
  {
    id: "names",
    title: "One point, many names",
    body: (
      <p>
        Mark 1/2. Now cut each half into two again. There are 4 parts, and you count 2 of them, but the point hasn&rsquo;t moved: 2/4 is 1/2. Cut once
        more, and it is 4/8. Cutting every part into smaller ones multiplies the top and the bottom by the same number, and it leaves the point where it
        is.
      </p>
    ),
    instruction: "Cut every part into 3, or into 7. Watch the point.",
    notice: (s) => live(s.split === 1 ? `${raw(s.p)}, uncut so far.` : `${raw({ n: s.p.n * s.split, d: s.p.d * s.split })} = ${raw(s.p)}. Top and bottom are both ${s.split} times as big.`),
    enter: [
      { to: base({ view: "one", p: { n: 1, d: 2 } }), durationMs: 0, holdMs: 1100 },
      { to: { split: 2 }, durationMs: 0, holdMs: 1100 },
      { to: { split: 4 }, durationMs: 0 },
    ],
    controls: ["split"],
  },
  {
    id: "predict",
    title: "Guess first: which is further right?",
    body: (
      <>
        <p>
          Now the question. Eighths are smaller parts than fifths, but you count five of them instead of three. Without calculating, which of the two
          points do you think lies further to the right?
        </p>
        <Predict options={["5/8", "3/5", "They are the same point"]} testId="predict-bigger" />
      </>
    ),
    instruction: "Pick an answer, then go on to see both points.",
    notice: "Both are a little more than one half. How much more?",
    enter: [{ to: base({ hide: true }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "shared-grid",
    title: "A grid for both",
    body: (
      <>
        <p>
          They are so close that you can hardly tell them apart. Zoom in. To measure the gap you need parts that fit both: cut each eighth into 5, and
          each fifth into 8. Both cuts give 40ths.
        </p>
        <Formula display tex={(c) => `${c("input", "\\tfrac{5}{8}")} = ${c("input", "\\tfrac{25}{40}")} \\qquad ${c("vector", "\\tfrac{3}{5}")} = ${c("vector", "\\tfrac{24}{40}")}`} />
        <p>On that grid you only have to count. 25 is one more than 24, so 5/8 is further right.</p>
      </>
    ),
    instruction: "Zoom out and back in. Then switch the grid off and on.",
    notice: (s) => live(`${over(s.p, 40)} and ${over(s.q, 40)} are neighbors on the grid of 40ths, so the gap is exactly ${gapOf(s.p, s.q).text}.`),
    enter: [{ to: base({ grid: true }), durationMs: 0, holdMs: 1100 }, { to: { zoom: 10 }, durationMs: 1800 }],
    controls: ["zoom", "grid"],
  },
  {
    id: "adding",
    title: "Adding needs the same grid",
    body: (
      <p>
        Adding is laying two pieces end to end. Where does 1/2 + 1/3 end? Halves and thirds don&rsquo;t fit each other, so you can&rsquo;t just count.
        Cut both into sixths: 1/2 is 3/6, and 1/3 is 2/6. Now all parts have the same size, and three of them plus two of them make five: 5/6.
      </p>
    ),
    instruction: "Try the other pairs. Which grid fits both pieces?",
    notice: (s) => live(`${working("add", s.p, s.q)}.`),
    enter: [{ to: base({ op: "add", p: { n: 1, d: 2 }, q: { n: 1, d: 3 }, slide: 0, grid: true }), durationMs: 0, holdMs: 500 }, { to: { slide: 1 }, durationMs: 1500 }],
    controls: ["pairs"],
  },
  {
    id: "multiplying",
    title: "Two thirds of three quarters",
    body: (
      <p>
        Multiplying by 2/3 means taking two thirds <em>of</em> something. Take the piece from 0 to 3/4, cut it into 3 equal parts, and keep 2 of them.
        You end at 1/2. So 2/3 × 3/4 = 1/2, which is <em>less</em> than the 3/4 you started with. Does multiplying always make things smaller here? Only
        if the factor is less than 1.
      </p>
    ),
    instruction: "Compare 1/2 × 4/5 with 3/2 × 1/2.",
    notice: (s) => {
      const c = compareFractions(ratio(s.p), { num: 1, den: 1 });
      return live(`${working("mul", s.p, s.q)}. The factor ${raw(s.p)} is ${c < 0 ? "less" : "more"} than 1, so the result is ${c < 0 ? "less" : "more"} than ${raw(s.q)}.`);
    },
    enter: [{ to: base({ op: "mul", p: { n: 2, d: 3 }, q: { n: 3, d: 4 } }), durationMs: 0 }],
    controls: ["pairs"],
  },
  {
    id: "between",
    title: "Always another one in between",
    body: (
      <p>
        3/5 and 5/8 are neighbors on the grid of 40ths. Is there room for another fraction between them? Go halfway: add them and divide by 2, and you
        get 49/80. Then go halfway from 3/5 to that point: 97/160. You can do this forever, because halfway between two fractions is always a fraction
        again. However far you zoom in, the line never runs out of them.
      </p>
    ),
    instruction: "Go halfway again and again.",
    notice: (s) => {
      const n = Math.floor(s.halvings + 1e-9);
      return live(`Halfway between 3/5 and ${halfway(n - 1).text} lies ${halfway(n).text}.`);
    },
    enter: [{ to: base({ view: "between" }), durationMs: 0, holdMs: 1300 }, { to: { halvings: 2 }, durationMs: 1500, holdMs: 1000 }, { to: { halvings: 3 }, durationMs: 1500 }],
    controls: ["halvings"],
  },
  {
    id: "root-two",
    title: "A point that no fraction hits",
    body: (
      <>
        <p>
          So the fractions must fill the whole line? Take a square with sides of length 1, and swing its diagonal down onto the line. How long is that
          diagonal? Put four such squares together. Their diagonals make a tilted square that covers half of the area of 4, so its area is 2.
        </p>
        <FourSquares />
        <p>
          The diagonal is therefore the number whose square is 2, written √2. And it is <em>not</em> a fraction. No grid, however fine, has a mark exactly
          there. Theory shows why.
        </p>
      </>
    ),
    instruction: "Zoom in on the end of the diagonal, 10 times at a time.",
    notice: (s) => live(s.swing < 1 ? "The diagonal is longer than 1 and shorter than 2." : (ROOT_NOTICE[s.zoom] ?? "Zooming in on the end of the diagonal.")),
    enter: [{ to: base({ view: "root" }), durationMs: 0, holdMs: 900 }, { to: { swing: 1 }, durationMs: 2000 }],
    controls: ["zoom", "swing"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        5/8 is bigger than 3/5, by exactly <strong>1/40</strong>. The size of the numbers alone doesn&rsquo;t tell you: you have to put both fractions on
        one grid. The denominators show you which one, because 8 × 5 = 40 parts always fit both. Then comparing, adding and subtracting are just counting.
      </p>
    ),
    instruction: "Try two other close pairs. Which one is bigger?",
    notice: (s) => {
      const D = gridOf("cmp", s.p, s.q);
      return live(`${comparison(s.p, s.q)}: ${over(s.p, D)} against ${over(s.q, D)}.`);
    },
    enter: [{ to: base({ grid: true, zoom: 10 }), durationMs: 0 }],
    controls: ["pairs", "zoom"],
  },
];

