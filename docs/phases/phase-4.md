# Phase 4: Probability and statistics

Status: **approved by the project owner on 2026-12-25, as written** (all five recommendations in "Decisions" below). Build plan first, then PR 4a.

Goal: open the "Probability & Statistics" level (`probability-stats` already exists in `LEVELS`) with eight pages. Together they answer two everyday questions: how to describe a pile of numbers, and how to reason about chance. Every page uses the approved one-scroll teaching format (`teaching-format/teaching-format-spec.md`): a concrete question, a scroll story with at least one predict beat, Explore with 3 challenges, and Theory. The guiding principle stays the same. Visitors should come away with a deep, intuitive understanding that lasts, and the pages should be genuinely interesting to use.

Follow all rules in `CLAUDE.md`. **Plan first, wait for approval, then build.** Phases 1–3 and T1–T3 are merged on `main` (latest merge `68ef859`). They are the reference for quality, structure and QA, and the derivative and determinant pages are the best models.

Books are reference only, used for accuracy, topic order and which theory to include. Never copy text, problems or figures, never put a book or an extract in the repo, and add no "Further reading". All hooks, stories, examples and numbers in this spec are original.

## Changes made while building PR 4a

- The dots on a number line do their own dragging and pick the nearest dot. Mafs points grab everything within 30 px, and the bus trips sit 15 px apart on a phone.
- The dice page has one picture: the 36 squares of the grid slide into 11 columns, one per total, and become the bar chart.
- Mean and median starts Explore from $10, $20, $30, $40 and $100. The spec's "move two dots" challenge has no solution from nine friends at $20 and one at $200.
- "Exactly 5 times" is said of the standard deviation. The range and the average distance also give 5, and the variance gives 25.
- The square with the average area is drawn from the mean, over the other squares, not beside them, so the picture fits a phone. Its side is labeled along the edge of the picture.
- Text about simulated rolls is worked out from the run on screen. It never promises that 7 comes out on top.

## Changes made while building PR 4b

- **Counting, pictures:** trees only for the small cases (12 outfits, 24 book orders). The 336 topping picks are dots that gather into 56 blocks of 6, because a tree with 336 ends is unreadable on a phone.
- **Conditional probability, picture:** 1000 people from the start, not a unit square. At 1 in 100 the "sick" strip of the square is about 3 px wide on a phone. The 108 flagged people form 12 columns of 9, and the 9 sick people fill one column.
- **Conditional probability, question:** shortened to two sentences, and it says "in a routine check", since symptoms would change the answer.
- **Second test:** a town of 10,000, so every group is whole: 1080 flagged once, 81 sick and 99 healthy flagged twice, 81/180 = 45%. This needs the two tests' mistakes to be independent among the sick and, separately, among the healthy. The page says so.
- **Challenges:** "a 10 that isn't next to the edge of the triangle" (a challenge can't check two answers in a row); "a test that flags 90% of the sick and still tells you nothing" (a story step already shows the coin-flip test); "a fair game whose standard deviation is exactly 1" (instead of comparing two games on one screen).

## Changes made while building PR 4c

- **Binomial, question:** two sentences instead of three.
- **Binomial, picture:** pegs and bars side by side don't fit a phone, so they are separate pictures. The pegs (up to 10 flips) have the pile of dropped balls under them, with dashed outlines for the expected numbers. The bars stand alone and go up to 100 flips, not 50, so the 100-flip numbers can be checked in Explore.
- **More flips:** "close to half gets more likely" is true in steps of 10 flips, not in steps of 1 (40% to 60% heads: 0.656 at 10 flips, 0.451 at 11). That step moves in tens.
- **Standard deviation of the binomial:** linearity gives the mean only. The proof adds the missing step, that the cross terms vanish because the flips are independent.
- **Normal curve, bounds:** they move in steps of 0.2 cm, because the 95% challenge has no solution at SD 10 in steps of 0.5 or 1 cm.
- **Normal curve, "≈":** half the area on each side of the mean, the total and a range of width 0 are exact and say "=". Every other area says "≈".
- **Normal curve, extra step:** how much rarer 200 and 210 cm are than 190 cm, drawn as one marked dot in a crowd of 44, 741 and 31,574.
- **Challenges:** "standard deviation exactly 2" asks for an unfair coin, because 16 fair flips already solve the first challenge. "Below 1/5" also asks to select the matching number of heads.
- **Shared code:** each page draws its own bars, so the `Bars` component and the dice page are unchanged. `usePixelFrame` takes an optional x-range, and `src/lib/share.ts` writes a chance as text ("=" only when exact).

---

## Delivery

Three PRs, built one after the other, each from the latest `main` on the build thread's own branch:

- **PR 4a:** Part A (framework and leftovers), then *Center: mean and median*, *Spread: how far from the middle* and *Probability: counting equally likely outcomes*.
- **PR 4b:** *Counting: arrangements and choices*, *Conditional probability: when you already know something* and *Expected value: the average you play for*. Branch after 4a is merged.
- **PR 4c:** *Coin flips and the binomial* and *The normal curve*, plus ticking Phase 4 in `CLAUDE.md`. Branch after 4b is merged.

Never merge, never push to `main`, never force-push. PR descriptions and commit messages must not name any person, leave out a "Requested by" line, and contain no Claude session links.

---

## Where Phase 4 stops and Phase 8 starts

The proposal for later phases (`teaching-format/curriculum-beyond-phase-5.md`) has a Phase 8, "Probability and statistics II". To keep the two from overlapping:

| Phase 4 (this spec) | Phase 8 (later) |
|---|---|
| Describing data: mean, median, spread (population standard deviation, divide by n) | Sample standard deviation (divide by n − 1) and why, estimation |
| Probability with equally likely outcomes, counting, conditional probability, independence, Bayes' rule for one event | Bayes **updating** of a whole belief (prior to posterior distribution), likelihood |
| Expected value of a game with a few outcomes; the binomial; the normal curve as the shape the binomial approaches | Random variables in general, continuous distributions beyond the normal, the law of large numbers and the central limit theorem **as theorems** |
| Long-run frequencies shown in seeded simulations, as an intuition and not a proof | Confidence intervals, tests and p-values, regression, bootstrap, random walks |

Phase 4 may *show* that frequencies settle down and that binomial bars approach a bell curve, and each such beat says that a later page proves it. It never states or proves the LLN or the CLT. Once this boundary is approved, the Phase 8 row of the curriculum doc gets updated to match.

---

## Part A: Framework and leftovers (PR 4a)

1. **Seeded randomness** (`src/lib/math/random.ts`, pure, with Node checks). Simulations must be deterministic, so Next/Back, reduced motion, QA and the server and client render all agree.
   - A small seeded generator (for example mulberry32) and helpers: `rollDie(rng)`, `flip(rng, p)`, `sample(seed, n, trial)`.
   - A simulation's result is a pure function of `(seed, n)` stored in state. Story beats use fixed seeds. Explore's "Roll again" picks the next seed in the event handler. Never call `Math.random()` or `Date.now()` during render.
   - Text never says a simulated result is "proof". It says what happened in *this* run.
2. **Exact counting and probabilities** (`src/lib/math/exact.ts`):
   - `choose(n, k)` and `factorial(n)` using `BigInt`, exact up to at least n = 100.
   - `fractionBig(num, den)` (reduced, BigInt in, the same text/TeX/decimal output as `fraction()`), and `percentOf(fraction)`. A percent gets "=" only when it terminates within 4 significant figures (1/4 = 25%, 1/12 ≈ 8.333%, 63/256 ≈ 24.61%).
3. **Normal distribution** (`src/lib/math/normal.ts`): pdf, cdf and the inverse are not needed. The cdf must be accurate to at least 1e-9 absolute, for example with a published high-accuracy erf algorithm, or adaptive Simpson with an error bound. The math check compares it against the reference values in Part E. Every normal value on screen uses "≈".
4. **Shared statistics visuals** (in `src/components/`, used by several pages):
   - `NumberLineDots`: a number line with stacked, draggable dots (Mafs points, keyboard-accessible), with optional markers for the mean (a balance triangle) and the median.
   - `Bars`: a bar chart for probabilities or counts, with an exact label per bar on demand, and an optional curve drawn over it.
   - Labels use `PlaneLabels`.
5. **Registry and links.** Register the new slugs and set `order` from the concept table. Add not-yet-built Phase 4 slugs to `planned.ts`, so links show "coming soon" until their PR lands. Add a `next` link from `integral` to `normal-distribution` in 4c.
6. **Leftovers from the PR 13 review** (small, in 4a):
   - Matrix transformation, last story step: v and A·î both sit at (2, 1). Add a note to the instruction, or give A·î's label the other side, so the reader knows both are there.
   - Vectors step 5 at 390 px: the "v" label at (0, 4) touches the top edge. Fix it with the picture's view or `PlaneLabels`.
   - Typeset the inline matrices (`[[2, 1], [1, 2]]`) as small KaTeX matrices on the six linear algebra pages, as the 3c pages already do with `sm(...)`. Text only, so no math changes.
7. **Theory length.** The teaching spec says 300–600 words, but every accepted page measures about 600–800 with collapsed proofs and hidden answers. Use "about 600–800 words including collapsed parts" as the guide for Phase 4.

Keep everything else unchanged: one-scroll format, PlaneLabels, number rules (`fmt`, `rel`, `fraction`, no exponent notation, no NaN/∞ on screen), per-concept code loading, theory server-only, and the D3 smooth-scroll and touch rules. New palette names only if no existing name fits, with light and dark values that pass the palette script.

---

## Concept list

| Order | Slug | Title | Prerequisites | Next | PR |
|---|---|---|---|---|---|
| 1 | `mean-median` | Center: mean and median | — | `spread` | 4a |
| 2 | `spread` | Spread: how far from the middle | `mean-median`, `pythagorean-theorem` (squares) | `probability`, `normal-distribution` | 4a |
| 3 | `probability` | Probability: counting equally likely outcomes | — | `counting`, `conditional-probability`, `expected-value` | 4a |
| 4 | `counting` | Counting: arrangements and choices | `probability` | `binomial` | 4b |
| 5 | `conditional-probability` | Conditional probability: when you already know something | `probability` | `expected-value` | 4b |
| 6 | `expected-value` | Expected value: the average you play for | `probability`, `mean-median` | `binomial` | 4b |
| 7 | `binomial` | Coin flips and the binomial | `counting`, `expected-value`, `spread` | `normal-distribution` | 4c |
| 8 | `normal-distribution` | The normal curve | `binomial`, `spread`, `integral` | — | 4c |

Why this order: describing data needs nothing, so it comes first and gives the balance-point picture. Expected value reuses that picture ("the mean of a game"), the binomial needs counting plus mean and spread, and the normal curve needs the binomial and the integral (area = probability).

---

## Part B1: "Center: mean and median" (PR 4a)

**Question:** "Nine friends have $20 each. A tenth friend joins with $200. The average is now $38. Is that a fair picture of what a typical friend has?"
**Answer:** not really. One person nearly doubled the mean, while the median, $20, didn't move. Mean (180 + 200)/10 = 38, median 20.

**Visual:** `NumberLineDots` from 0 to about 220 (rescales in Explore), with stacked dots, a seesaw balance triangle at the mean and a median marker.

**Math:** exact mean (fraction when needed). Median of an even count is the average of the two middle values. Deviations from the mean sum to exactly 0, shown live. Mode is in Theory only.

**Story (about 8 beats):** the mean as fair sharing (pool and split) → the mean as the balance point (deviations cancel) → the median as the middle value → **predict:** the $200 friend joins, so where do the mean and median go? → reveal 38 vs 20 → drag the outlier to $1000: mean 118, median still 20 (the surprise: one dot pulls the mean anywhere) → which to report when (house prices, salaries) → back to the question.
**Explore challenges (ideas):** make mean = median with at least 4 different values; make the mean exactly 2 more than the median; move two dots so the median changes but the mean doesn't.
**Theory:** definitions; why deviations sum to 0; the median minimizes total distance and the mean minimizes total squared distance (collapsed, with a simple argument); weighted mean; pitfalls (average of averages, mean of an even count taken as a data value).
**References:** N8 Part II ch 5, N9 ch 10, N10 ch 13.

---

## Part B2: "Spread: how far from the middle" (PR 4a)

**Question:** "Two buses both average 20 minutes. Bus A's last five trips took 18, 19, 20, 21 and 22 minutes. Bus B's took 10, 15, 20, 25 and 30. You have a train to catch. How much less predictable is bus B, as one number?"
**Answer:** exactly 5 times. Standard deviations √2 ≈ 1.414 and 5√2 ≈ 7.071 minutes (variances 2 and 50).

**Visual:** two `NumberLineDots` rows (or a toggle), with each dot's deviation drawn as a **square** whose side is the deviation. The variance is the average area of those squares, and the standard deviation is the side of the square with that average area. This links back to the Pythagorean page.

**Math:** population variance (divide by n) and SD, exact with surds (`exactSqrt`). Range and mean absolute deviation are shown in Explore for comparison. Sample SD (n − 1) appears only as a pitfall, pointing to Phase 8.

**Story:** same mean, different feel → range (fooled by one dot) → deviations cancel, so square them → **predict:** bus B's deviations are 5 times bigger, so is its SD 5, 25 or √5 times bigger? → reveal 5 (squares 25 times the area, SD back to 5 times) → shifting all data moves the mean, not the SD; scaling by k scales the SD by |k| → units (minutes, not minutes²) → back to the question.
**Explore challenges:** make SD exactly 0 with at least 3 dots; make two data sets with the same mean and range but different SD; make the SD exactly 1 with 4 dots.
**Theory:** definitions; the shortcut variance = mean of squares − square of mean (collapsed proof); shift and scale rules; pitfalls (SD in squared units, n vs n − 1).
**References:** N11 ch 13 (§13.2), WIL ch 16.

---

## Part B3: "Probability: counting equally likely outcomes" (PR 4a)

**Question:** "Roll two ordinary dice. Is a total of 7 more likely than a total of 6, and by how much?"
**Answer:** yes, by exactly 1/36. 7 has 6 of the 36 outcomes (1/6), and 6 has 5 (5/36).

**Visual:** a 6 × 6 grid of outcomes, labelled "first die" and "second die" (not color only). Totals run along diagonals. `Bars` shows the 11 totals, plus a seeded simulation that fills a tally.

**Math:** exact fractions. Complement rule. The simulation shows observed shares with "≈" and never claims they equal the probability.

**Story:** one die (P(even) = 3/6) → why two dice make 36 outcomes (order matters, (1,6) ≠ (6,1)) → totals as diagonals → **predict:** which total is most likely: 7, 12, or all the same? → reveal 6/36 for 7 → 600 seeded rolls: the shares land near the predictions, with a note that a later page explains why → **surprise:** the chance of at least one six in two rolls is 11/36, not 2/6, because the double six is counted once → back to the question.
**Explore challenges:** select an event with probability exactly 1/4; find two different totals with equal chances; select an event and its complement so their probabilities differ by exactly 1/3.
**Theory:** sample space, event, P(A) = favorable/total when outcomes are equally likely; complement and addition rules (inclusion–exclusion, collapsed); pitfalls (treating totals as equally likely, adding overlapping events).
**References:** N10 ch 14, N11 ch 14, HK ch 32, BH ch 1.

---

## Part C1: "Counting: arrangements and choices" (PR 4b)

**Question:** "A pizza shop has 8 toppings. How many different pizzas have exactly 3 toppings, and is that more or fewer than pizzas with exactly 5?"
**Answer:** 56 each, the same. Choosing 3 to put on is choosing 5 to leave off.

**Visual:** 8 topping slots to toggle, a tree for ordered picks, and Pascal's triangle with the chosen entry highlighted.

**Math:** BigInt `choose`, exact. The multiplication principle, n!, ordered picks 8·7·6 = 336, then ÷ 3! = 6 → 56.

**Story:** outfits (3 shirts × 4 trousers = 12) → orderings of 4 books (4! = 24) → ordered picks of 3 toppings (336) → each pizza counted 6 times → 56 → **predict:** 5 toppings: more, fewer, or the same? → reveal the symmetry → Pascal's triangle: each entry is the sum of the two above (choose topping 8 or not) → back to the question.
**Explore challenges:** find n and k with C(n, k) = 10 two different ways; find the row where some entry first passes 100; pick n and k so C(n, k) = C(n, k + 1).
**Theory:** the rules; C(n, k) = n!/(k!(n − k)!); why the symmetry and Pascal's rule hold (collapsed, by counting); worked examples; pitfalls (order or no order, repetition allowed or not).
**References:** N11 ch 6, AR-ALG ch 5, HK ch 11, WIL ch 7, VG ch 13, BH ch 1.

---

## Part C2: "Conditional probability: when you already know something" (PR 4b)

**Question:** "A disease affects 1 in 100 people. A test spots 90% of people who have it, but also wrongly flags 10% of people who don't. You test positive. What is the chance you have the disease?"
**Answer:** exactly 1/12 ≈ 8.333%. Of 1000 people, 10 are sick and 9 of them test positive; 990 are healthy and 99 of them test positive. 9 of the 108 positives are sick.

**Visual:** an area model (a unit square split by "sick or not", then each part split by "test result") that switches to a 1000-dot icon array. Sliders for prevalence, the detection rate and the false-alarm rate. Counts are exact whenever they are whole.

**Math:** P(A | B) = P(A and B)/P(B), shown as "shrink the world to B". Bayes' rule for one event. Independence. All values exact fractions.

**Story:** 1000 people, 10 sick → test the sick (9 flagged) → test the healthy (99 flagged) → **predict:** about 90%, about 50%, or under 10%? → reveal 9/108 = 1/12 (the surprise: false alarms from the big healthy group swamp the true ones) → "given" means you keep only the flagged row → independence: a second coin doesn't care about the first, but the disease and the test are linked → a second, independent positive test: 8.1 sick vs 9.9 healthy, so 9/20 = 45% → back to the question.
**Explore challenges:** make a positive result exactly 50% reliable; find settings where P(sick | positive) = P(sick), so the test tells you nothing; find settings where a negative result means you are certainly healthy.
**Theory:** the definition; the multiplication rule; Bayes' rule derived from the two ways to write P(A and B) (collapsed); independence; pitfalls (P(A | B) vs P(B | A), "90% accurate" as two different numbers).
**References:** N12 Part II ch 13 (§13.2–13.5), BH ch 2.

---

## Part C3: "Expected value: the average you play for" (PR 4b)

**Question:** "You pay $1 to roll a die. If it shows a 6, you get $5 back. Is the game worth playing, and what prize would make it fair?"
**Answer:** no. On average you lose 1/6 of a dollar (≈ 17 cents) per game, since a win of $4 with chance 1/6 and a loss of $1 with chance 5/6 give 4/6 − 5/6 = −1/6. A $6 prize makes it fair (expected value 0).

**Visual:** the `NumberLineDots` balance reused: each outcome sits at its value, with a weight equal to its probability, and the balance point is the expected value. A seeded run of 1000 games draws the running average.

**Math:** E = Σ value × probability, exact fractions. Linearity: E[total of two dice] = 3.5 + 3.5 = 7.

**Story:** list outcomes and payouts → probabilities as weights → **predict:** worth playing, fair, or a loss? → balance point at −1/6 → a 1000-game seeded run whose running average heads toward −1/6, with the "later page" note → the surprise: you never lose exactly 1/6 in a single game, so "expected" is not what you expect to see → fair prize $6 → two dice: 7 again, from 3.5 + 3.5 → back to the question.
**Explore challenges:** design a fair game with three different prizes; make the expected value exactly 1/2 with a die; make two games with the same expected value but different spreads (links to `spread`).
**Theory:** the definition; why it is the long-run average (stated as the intuition, pointing to Phase 8); linearity (collapsed proof for two dice); pitfalls (expected value as the most likely value, forgetting the stake).
**References:** BH ch 4, N12 Part II ch 13 (§13.6, random variables, mean).

---

## Part D1: "Coin flips and the binomial" (PR 4c)

**Question:** "Flip 10 fair coins. Exactly 5 heads sounds like the most likely result, and it is. But how likely is it?"
**Answer:** 252/1024 = 63/256 ≈ 24.61%, less than a quarter.

**Visual:** a pegboard (each flip is a left-or-right bounce, with seeded balls falling) beside `Bars` for P(k heads). Sliders for n (1–50) and p (0.05 steps).

**Math:** P(k) = C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ, exact as a fraction when p is a simple fraction, otherwise "≈". Mean np, SD √(np(1 − p)) exact via surds when possible.

**Story:** two coins (HH, HT, TH, TT) → every path through the pegboard is one sequence of flips → the number of paths to slot k is C(n, k) (links to `counting`) → **predict:** exactly 5 of 10: about a half, a quarter or a tenth? → reveal 63/256 → more flips: exactly half gets *less* likely (n = 20: 46189/262144 ≈ 17.62%; n = 100: ≈ 7.959%), but *close to* half gets more likely (4–6 of 10: 21/32 = 65.625%; 40–60 of 100: ≈ 96.48%), which is the surprise → an unfair coin: mean np, SD √(np(1 − p)) → back to the question.
**Explore challenges:** find n where P(exactly n/2 heads) first drops below 1/5; make the mean exactly 3 with p ≠ 1/2; make the SD exactly 2.
**Theory:** the formula and why (paths × probability of each path, collapsed); mean and SD (collapsed via linearity, using a sum of n single flips); pitfalls (forgetting C(n, k), using it when flips aren't independent).
**References:** BH ch 3–4, N12 Part II ch 13 (Bernoulli trials).

---

## Part D2: "The normal curve" (PR 4c)

**Question:** "Suppose adult heights in a town follow a normal curve with mean 170 cm and standard deviation 10 cm. What share of adults is taller than 190 cm?"
**Answer:** ≈ 2.275%. 190 is 2 standard deviations above the mean, and the area beyond z = 2 is ≈ 0.02275.

**Visual:** the curve with shaded area between two draggable bounds, sliders for μ and σ, and an optional overlay of binomial bars (n up to 100) to show the match.

**Math:** f(x) = e^(−(x − μ)²/(2σ²)) / (σ√(2π)). Areas from the accurate cdf, always "≈". z = (x − μ)/σ.

**Story:** binomial bars at n = 100 look like a smooth hill (shown, with the note that the reason is the central limit theorem on a later page) → the curve, and how μ moves it and σ widens it → area under the curve = probability, total area 1 (links to `integral`) → **predict:** what share lies within 1 SD of the mean: 50%, 68% or 95%? → reveal ≈ 68.27%, then ≈ 95.45% and ≈ 99.73% → z-scores: every normal curve is the standard one, stretched and shifted → the tail beyond z = 2 → back to the question, with the honest caveat that real heights are only roughly normal.
**Explore challenges:** shade exactly half the area using one bound; find the σ for which 170–175 cm holds ≈ 34.13% (σ = 5); shade 95% of the area with bounds symmetric about the mean (within 0.001).
**Theory:** the definition; the 68–95–99.7 values; standardizing (collapsed: why the substitution keeps area); worked examples; pitfalls (the curve's height is not a probability, and not every bell-shaped histogram is normal).
**References:** HOG §3.4, BH ch 5, JAY ch 7, CB §5.3.

---

## Part E: Values the math check must contain

- Mean-median: 38 and 20; 118 and 20; deviations sum to 0.
- Spread: variances 2 and 50; SD √2 ≈ 1.414 and 5√2 ≈ 7.071; ratio exactly 5.
- Probability: 6/36 = 1/6, 5/36, difference 1/36; at least one six 11/36.
- Counting: 12, 24, 336, 56 = C(8, 3) = C(8, 5).
- Conditional: 9/108 = 1/12 ≈ 8.333%; second test 9/20 = 45%.
- Expected value: −1/6; fair prize 6; two dice 7.
- Binomial: 63/256 ≈ 24.61%; 46189/262144 ≈ 17.62%; C(100, 50)/2¹⁰⁰ ≈ 0.07959; 21/32; 40–60 of 100 ≈ 0.9648; mean 5 and SD √2.5 ≈ 1.581 for n = 10.
- Normal: 1 − Φ(2) ≈ 0.022750; Φ(1) − Φ(−1) ≈ 0.682689; Φ(2) − Φ(−2) ≈ 0.954500; Φ(3) − Φ(−3) ≈ 0.997300 (cdf within 1e-9 of 0.0227501319, 0.6826894921, 0.9544997361, 0.9973002039).
- The seeded generator gives the same sequence for the same seed, in Node and in the browser.

---

## Out of scope for Phase 4
- Everything in the Phase 8 column above: sample SD and estimation, Bayes updating of distributions, the LLN and CLT as theorems, intervals, tests, regression, bootstrap, random walks.
- Continuous distributions other than the normal, and joint distributions.
- Real data sets loaded from outside (all data is typed in or generated with a seed).
- New dependencies (any one needs approval first). A test framework.

## Verification (each PR)
- `npm run lint`: 0 errors. `npm run build`: passes, with every page prerendered.
- Routes: every page returns 200 and `/concepts/nope` returns 404. The library shows the new level with the right order and glyphs.
- Browser QA in the T3 style for each new page: six setups (1280 light, 1280 dark reduced motion, 390 light reduced motion, 390 dark, 1024 light, 768 dark reduced motion) plus touch on an emulated iPhone. Cover every step by button, scroll and keys, live notes, drags, every challenge at failing and passing states, Reset, "Show in Explore", theory by keyboard, no overflow, no console errors, the "=" / "≈" and no-exponent scans. Simulations must give identical results on repeat visits with the same seed.
- Labels check (`labels.cjs`) on the new pages.
- Smoke runs on all existing pages (at least one setup each, including the ones T3b only loaded).
- Bundle check: each page loads only its own code, and no theory text reaches client chunks.
- Math script with every value in Part E.
- Screenshots and a report in project files under `phase-4/`.
- **Not verifiable in the cloud:** a real iPhone, a real trackpad, screen readers. Say so in the report.

## Acceptance criteria
- Eight new pages in the one-scroll format, each passing the engagement review (concrete question, a predict beat, a surprise, 3 challenges).
- No rounded number shown as exact. Percents follow the same "=" / "≈" rule.
- Simulations are seeded and repeatable, and never presented as proof.
- Existing pages behave as before, apart from the three PR 13 leftovers.
- Every value in this spec matches the math script and the page.

---

## Decisions for the project owner

1. **The eight pages and their order** (mean & median, spread, probability, counting, conditional probability, expected value, binomial, normal). *Recommended: yes, as listed.*
2. **Keep the normal curve in Phase 4,** as the shape the binomial approaches, with the CLT proof left for Phase 8. The other option moves it to Phase 8 entirely. *Recommended: keep it here.* It is the picture most people want from statistics, and the integral page makes "area = probability" natural.
3. **Seeded simulations** (the same results on every visit, with a "Roll again" button for a new run) rather than truly random ones. *Recommended: seeded.* The story stays the same each time you scroll it, and the checks can confirm every number.
4. **Three PRs** (4a, 4b, 4c, as above). *Recommended: yes.*
5. **The Phase 8 boundary** in the table above, which also updates the Phase 8 row in the curriculum proposal. *Recommended: yes.*
