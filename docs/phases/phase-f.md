# Phase F: Numbers, equations and growth (Foundations and Algebra fill-in)

Status: **APPROVED as written by the project owner, 2026-12-25.** Build after Phase 5 is done, with its own build plan first.
Timing: after Phase 5 (5c merged) and before Phase 6. Phases 6 to 14 keep their numbers. This phase is called "F" so nothing is renumbered.
Base: main after Phase 5. The format is the approved one-scroll teaching format (`teaching-format/teaching-format-spec.md`): question → story with a guess step → Explore with three challenges → Theory (about 600–800 words) → links.
Books are private references only, used to check definitions and topic order. No text, problems or figures are copied.

## Changes made while building PR Fa

The build plan for PR Fa (negative numbers, fractions, solving equations) was approved on 2026-12-27 with these changes to the spec below. Where the two differ, this list is right.

- **Negative numbers, title and question.** A schoolbook has a chapter with the spec's title, and it also uses the floors of a building. The page is now called "Negative numbers: the line goes both ways", and the elevator became a thermometer: it is −3 °C and has been falling by 2 degrees every hour, so what was it 2 hours ago? The numbers and the answer, 1, are the same.
- **"The pattern forces it"** is now "Keep the pattern going". A pattern alone proves nothing, so the step says why it has to go on, and Theory proves it with the distributive law.
- **Line lengths.** Products reach 100, and on a line that long 2 × 3 is too small to see on a phone. Explore has three fixed lengths, to 10, 20 or 100, and says when a result is off the line.
- **Zoom buttons** (1, 10 and 100 times) instead of a line that can be dragged and zoomed freely, which would get in the way of scrolling on a phone.
- **Shared grid.** For denominators up to 20 it can be as fine as 380ths. Marks closer than 4 pixels are left out, and the picture says so.
- **"Multiplying shrinks"** is now "Two thirds of three quarters", because it holds only for factors below 1.
- **√2** is shown with areas (four half squares make a square of area 2), not with the Pythagorean theorem, which comes later.
- **Balloon step:** 2x − 3 = 9 with answer 6. The spec's 3x − 6 = 9 has the same answer as the opening question. You remove the balloon yourself with a button.
- **Solving equations also needs `functions`,** because one step draws both sides as graphs.
- **Explore for equations** has one more slider, a weight to try for x. Without it nothing would ever tilt. "Show the solution" covers answers like 1/3.
- **Two equation challenges** are stricter: no solution with at least one box on each pan, and x = 1/3 with boxes on both pans.
- **4x + 1 = 7** moved from the last step to a check-yourself question.
- **Fraction helpers:** add, subtract, multiply, compare and the shared denominator. No page needs the mediant. `exactPow` and `exactLog` come with PR Fb.

## Changes made while building PR Fb

The build plan for PR Fb (exponential growth, logarithms) was approved on 2026-12-27 with these changes to the spec below. Where the two differ, this list is right.

- **The race against $1000 a day.** On day 0 the cent is ahead too (1 cent against $0), so the page asks from which day on doubling *stays* ahead. That is day 22, counted from day 0: 22 doublings and 22 payments.
- **5% a year.** 14.21 years is where the smooth curve crosses 2. With interest added once a year the money is ≈ 1.980 times the start after 14 years and ≈ 2.079 times after 15. The page gives both readings.
- **Shrinking and half-life** have their own step. To stay at nine steps, "an exponent counts" and "the rules come from counting" are one step.
- **Growth factor** from 0.1 to 4 in steps of 0.05, so the challenge answers 3 and 1/2 are not at the ends of the slider.
- **81:** "multiply by the same factor 4 times", not "4 equal steps".
- **Theory proves that the cent stays ahead** of the daily payment. 2ⁿ against n² is a check-yourself question.
- **Pitfall:** 2³ + 2⁴ is not 2⁷, in place of (a + b)².
- **e** has a short paragraph in Theory and a link to Euler's formula.
- **Slide rule:** the lower ruler goes from 1 to 100 and the upper one from 1 to 10, so that every product fits, 3 × 4 = 12 included.
- **Slide rule challenge:** "make exactly 10, with a number that isn't whole". The spec's version gave the answer away.
- **Buttons ×2, ÷2, ×10 and ÷10** next to the slider for x, so that 32 and 1024 can be reached.
- **The digits of 2¹⁰⁰** are only in Theory. The million dollars have their own step, and the last step only answers the question.
- **Links:** logarithms leads to slope fields, not to the normal curve, which uses no logarithms. Exponential growth leads to the normal curve.
- **`exactLog`** says "=" for whole results and "≈" otherwise. `exactPow` wasn't needed.

---

## Why this phase

- **Foundations** has only two pages, the coordinate plane and functions. **Algebra** has only two as well, slope and parabolas.
- Later pages already lean on ideas no page teaches:
  - Negative coordinates and "multiplying by −1 is a half turn" (complex numbers).
  - Comparing fractions such as 3/4 and 5/8 (slope's question).
  - Probabilities as fractions.
  - e and exponents (Euler's formula, the normal curve, and the cooling tea in 5b).
- None of the planned Phases 6 to 14 fills this gap.

## The pages: what changed from the first suggestion

The first suggestion was fractions, negative numbers, exponents and exponential growth, logarithms, and maybe solving equations.

| Suggestion | Spec | Why |
|---|---|---|
| Negative numbers | **Kept**, Foundations, first page | Every later page uses it. Its "×(−1) flips the line" beat sets up the complex numbers page. |
| Fractions on a number line | **Kept**, Foundations, with irrational numbers folded in as the surprise | "Fractions are everywhere on the line, yet √2 is not one of them" is the best surprise this level can offer. It also needs no page of its own. |
| Solving equations | **Added**, Algebra, first page | Balance-scale intuition plus "where two graphs cross". It is the missing step before slope and parabolas. |
| Exponents and exponential growth | **Moved to Algebra**, one page | The page is about the function 2ˣ and how it outgrows any line, which is an Algebra topic. The exponent rules come out of counting multiplications along the way, so they don't need a separate page. |
| Logarithms | **Moved to Algebra**, after exponential growth | Logarithms are the inverse function of exponentials. |

**Considered and left out:** percentages and ratios (they appear as examples inside fractions and slope), order of operations (rules, not pictures), and systems of two equations (Phase 7 already has "systems: row picture vs column picture").

## Delivery

Two PRs, each from current main, with branch names that say what they do:

- **PR Fa** (`foundations-a-numbers-equations`): Part A (framework), plus negative numbers, fractions and solving equations.
- **PR Fb** (`foundations-b-exponents-logs`): exponential growth and logarithms. It also adds the links from the pages that use e and exponents, and ticks Phase F in `CLAUDE.md` and the README.

Each PR posts a build plan first. The reviewer reviews each PR, including the engagement review.

## Where Phase F stops and later phases start

| Phase F | Later |
|---|---|
| The rationals are dense, and √2 is not a fraction (proof in Theory) | **Phase 9:** completeness, the ε–N band, and why 0.999… = 1 |
| One linear equation in one unknown, including no solution or every number; both sides drawn as lines | **Phase 7:** systems of equations (row and column pictures) |
| Exponential growth with b > 0; doubling and half-life; e only as a link to Euler's formula | **Phase 9:** eˣ as its own power series. Derivatives of eˣ and ln x are not covered by any planned page yet. They could join Phase 6 or 9 later. |
| Logarithms: definition, rules, log scales, the slide rule | **Phase 8** may use log scales (likelihood). Nothing later redefines them. |

## Part A: Framework (PR Fa)

1. **Number line visual:** a horizontal number line that can be dragged and zoomed, with points, arrows (for adding and subtracting), a flip animation (for ×(−1)) and grid cuts (for fractions). Reuse `NumberLineDots` where it fits, and don't fork it.
2. **`exact.ts` additions:**
   - Exact fraction arithmetic for the pages: add, multiply, compare, midpoint and mediant. The existing `fraction()` already reduces.
   - For Fb: `exactPow` for whole, negative and half exponents (2⁻³ = 1/8, 2^{1/2} = √2) and `exactLog(b, x)`. That gives "= 3" only when x is an exact whole or unit-fraction power of b, and "≈" otherwise.
3. **Balance-scale visual:** plain SVG. Boxes stand for the unknown, weights for numbers, and balloons that pull up for negative terms. It tilts only while the two sides differ.
4. **Registry:** the new slugs, the new orders and the link changes in the table below. The 5 and Fb slugs that are linked before they exist show as "coming soon".
5. **No new dependencies and no new palette colors.** Frame-by-frame number checks are required: every notice and label is true in every animation frame.

## Concept list and order changes

| Level | Order | Slug | Title | Prerequisites | Next | PR |
|---|---|---|---|---|---|---|
| foundations | **1** (new) | `negative-numbers` | Negative numbers: the other side of zero | none | `fractions`, `coordinate-plane`, `complex-numbers` | Fa |
| foundations | **2** (new) | `fractions` | Fractions: the points between whole numbers | `negative-numbers` | `solving-equations`, `slope`, `probability` | Fa |
| foundations | 1 → **3** | `coordinate-plane` | (unchanged) | none → **`negative-numbers`** | (unchanged) | Fa |
| foundations | 2 → **4** | `functions` | (unchanged) | (unchanged) | + `exponential-growth` | Fb |
| algebra | **1** (new) | `solving-equations` | Solving equations: keep the balance | `negative-numbers`, `fractions` | `slope`, `quadratics` | Fa |
| algebra | 1 → **2** | `slope` | (unchanged) | + **`fractions`** | (unchanged) | Fa |
| algebra | 2 → **3** | `quadratics` | (unchanged) | + **`solving-equations`** | (unchanged) | Fa |
| algebra | **4** (new) | `exponential-growth` | Exponential growth: multiply, don't add | `functions`, `fractions` | `logarithms`, `eulers-formula`, `slope-fields` | Fb |
| algebra | **5** (new) | `logarithms` | Logarithms: counting the multiplications | `exponential-growth` | `normal-distribution` | Fb |

**Links back from existing pages (in the PR that adds the target page):**

- **Fa:**
  - `probability` gets the prerequisite `fractions`.
  - `complex-numbers` gets nothing in its prerequisites. The link runs forward from `negative-numbers` instead, whose half-turn beat the complex page's step 2 relies on.
- **Fb:**
  - `eulers-formula` gets the prerequisite `exponential-growth`. Its first step reuses compounding.
  - `normal-distribution` gets `exponential-growth`, because of e^{−z²/2}.
  - `slope-fields` gets `exponential-growth`, because the tea cools exponentially toward 20 °C.
  - `functions` adds `exponential-growth` to its next links.

**The landing page's "start here" row** stays as decided in D2: coordinate plane, slope, derivative, matrix transformation. See decision 4.

After Phase F: Foundations has 4 pages and Algebra has 5.

---

## Part B1: "Negative numbers: the other side of zero" (PR Fa)

**Question:** "An elevator is at level −3, three floors below the ground floor, and it is going down one floor every 30 seconds, steadily. Where was it 2 minutes ago?"
**Answer:** at level +1. Its speed is −2 floors per minute, and 2 minutes ago is a time of −2 minutes: −3 + (−2)(−2) = −3 + 4 = 1. Going back in time on a downward trip means being higher.

**Steps**
1. *The line goes on past 0.* Floors below ground and temperatures below freezing.
2. *Adding moves you.* Adding −2 moves 2 steps left. Subtracting is adding the opposite: −3 − (−5) = 2.
3. *How far apart.* From −4 °C to 3 °C is 7 degrees: |3 − (−4)| = 7.
4. *Multiplying by 2 stretches the line away from 0.*
5. *Guess first:* what does multiplying every number by −1 do to the whole line?
6. *It flips the line around 0, a half turn.* Two flips bring every number back, so (−1)(−1) = 1. This is the half turn that the complex numbers page later splits into two quarter turns.
7. *The pattern forces it.* 3 × (−2) = −6, then −4, −2, 0. Each step down in the first factor adds 2, so (−1) × (−2) = 2.
8. *Time running backwards.* Position = start + speed × time also works for negative times.
9. *Back to the question.*

**Surprise:** "negative times negative is positive" is forced by the flip, the pattern and the distributive law. It is not a rule to memorize.
**Explore:** a and b in whole steps from −10 to 10; add, subtract or multiply. The picture shows arrows for adding and subtracting, and stretch and flip for multiplying.
**Challenges**
1. Find two negative numbers a and b with a − b = 7 (for example −1 and −8).
2. Find a and b with a + b = −2 and a × b = −8 (2 and −4, in either order).
3. Find a and b, neither 0, with a × b positive and a + b = −5 (both negative: −1 and −4, or −2 and −3).

**Theory:**
- Definition: the opposite −a; |a| as the distance to 0; order on the line (−5 < −2).
- Why (collapsed): (−a)(−b) = ab from the distributive law. 0 = (−a)(b + (−b)) = −ab + (−a)(−b).
- Worked examples: the elevator; the temperature range; a bank balance.
- Pitfalls: −3² = −9 but (−3)² = 9; "two minuses make a plus" applied to addition (−3 − 4 is −7); −5 is less than −2 even though 5 > 2.

## Part B2: "Fractions: the points between whole numbers" (PR Fa)

**Question:** "Which is bigger, 5/8 or 3/5, and by how much?"
**Answer:** 5/8, by exactly 1/40. On a grid of 40ths, 5/8 = 25/40 and 3/5 = 24/40.

**Steps**
1. *Cut and count.* Cut the stretch from 0 to 1 into 8 equal parts and count 5: that point is 5/8.
2. *One point, many names.* 1/2 = 2/4 = 4/8 land on the same point.
3. *Guess first:* 5/8 or 3/5, which is further right, and by how much?
4. *A shared grid.* Cutting into 40ths puts both on one grid: 25/40 and 24/40. The gap is 1/40.
5. *Adding on a shared grid.* 1/2 + 1/3 = 3/6 + 2/6 = 5/6.
6. *Multiplying shrinks.* 2/3 of 3/4 is 1/2: shrink the line to 3/4, then take 2/3 of it.
7. *Always another one in between.* Halfway between two fractions is again a fraction, so you can zoom in forever.
8. *Surprise: a point that no grid hits.* Swing the diagonal of the unit square down onto the line, and it lands at √2. No grid, however fine, has a mark exactly there.
9. *Back to the question.*

**Surprise:** fractions fill every gap you can zoom into, yet √2 is not one of them.
**Explore:** two fractions with denominators 1 to 20 (numerators within the line's range), add / subtract / multiply / compare, and the √2 mark.
**Challenges**
1. Find a fraction strictly between 3/5 and 5/8 with denominator at most 20. Only 8/13 and 11/18 work, in lowest terms.
2. Find the fraction exactly halfway between 1/3 and 1/2 (5/12).
3. With denominator below 10, get as close to √2 as possible. 7/5 is 0.01421 away and beats 10/7, which is 0.01436 away.

**Theory:**
- Definition: a/b as a point; equivalence (a/b = c/d exactly when ad = bc); the rules for adding and multiplying.
- Decimals: a fraction in lowest terms ends exactly when its denominator has no prime factors other than 2 and 5; otherwise its digits repeat.
- Why (collapsed): √2 is not a fraction, by the even/odd argument.
- Worked examples: a recipe scaled by 2/3; 1/3 as 0.333…; 3/8 as a percentage (37.5%).
- Pitfalls: 1/2 + 1/3 ≠ 2/5; a bigger denominator doesn't make a bigger fraction; you can't cancel across a sum, as in (2 + 3)/3.

## Part B3: "Solving equations: keep the balance" (PR Fa)

**Question:** "Three identical boxes and a 4 kg weight balance 19 kg on the other pan. How heavy is one box?"
**Answer:** 5 kg. Take 4 kg off both pans: 3 boxes balance 15 kg, so one box is 5 kg.

**Steps**
1. *An equation is a balance:* 3x + 4 = 19.
2. *Take the same off both sides.*
3. *Share fairly.* Dividing both pans into 3 equal groups gives x = 5.
4. *Guess first:* boxes on both pans, 5x + 2 = 2x + 14. Can you take boxes off as well as weights?
5. *Yes.* Take 2 boxes off each side: 3x + 2 = 14, so x = 4.
6. *Pulling up.* A balloon is a negative weight: 3x − 6 = 9 gives x = 5.
7. *Two lines.* Draw each side as a line. The answer is where they cross: y = 3x + 4 meets y = 19 at x = 5.
8. *Surprise: sometimes no answer, sometimes every number.* 2x + 3 = 2x + 5 gives parallel lines that never meet. 2(x + 1) = 2x + 2 gives the same line, so every x works.
9. *Back to the question.* An answer can be a fraction too: 4x + 1 = 7 gives x = 3/2, where the lines cross between grid lines.

**Surprise:** an equation can have no solution or infinitely many, and the picture shows which before any algebra.
**Explore:** ax + b = cx + d with sliders, shown as a balance and as two lines.
**Challenges**
1. Build an equation whose only solution is x = −2.
2. Build an equation with no solution.
3. Build an equation whose solution is x = 1/3.

**Theory:**
- Definition: equation, solution. The two moves that keep the solutions: add the same number to both sides, and multiply both sides by the same nonzero number.
- The general solution x = (d − b)/(a − c) when a ≠ c.
- Why (collapsed): why multiplying by 0 is not allowed, because it turns any equation into 0 = 0.
- Worked examples: an age puzzle; a taxi fare (flat fee plus per km); one equation with fractions.
- Pitfalls: changing only one side; dividing by something that might be 0; sign errors when a term moves across.

## Part C1: "Exponential growth: multiply, don't add" (PR Fb)

**Question:** "Start with 1 cent and double it every day. After how many doublings do you first have more than $1,000,000?"
**Answer:** after 27 doublings, $1,342,177.28. After 26 you have only $671,088.64.

**Steps**
1. *Doubling, drawn.* The bars barely move at first, then shoot off the screen.
2. *An exponent counts multiplications.* 2⁵ = 2·2·2·2·2 = 32.
3. *The rules come from counting.* 2³ · 2⁴ = 2⁷, because 3 doublings then 4 more make 7.
4. *Guess first:* $1000 every day, or 1 cent doubled every day. On which day does doubling take the lead?
5. *Day 22, and only just.* On day 21 the line is ahead, $21,000 to $20,971.52. On day 22 doubling leads, $41,943.04 to $22,000. After that the line never catches up.
6. *Backwards.* Going back one day halves: 2⁰ = 1 and 2⁻¹ = 1/2.
7. *Half a step.* Growth for half a day is the number that, used twice, doubles: 2^{1/2} = √2 ≈ 1.414.
8. *Any rate.* 5% a year doubles money in about 14.21 years. Halving instead of doubling is decay: a half-life.
9. *Back to the question.* The exact count 27 comes from logarithms, on the next page.

**Surprise:** a single cent overtakes $1000 a day in three weeks. Day 21 is a near tie, $20,971.52 against $21,000.
**Explore:** start value, growth factor (0.5 to 3, with 1.05 and 1.1 as presets), number of steps, and an optional straight line to race against.
**Challenges**
1. Grow from 1 to exactly 81 in 4 equal steps (factor 3).
2. Find the first day on which doubling from 1 cent beats $1000 a day (22).
3. With one factor, fall below 1% of the start in exactly 7 steps and not before. Factor 1/2: 0.78% after 7 steps, 1.56% after 6.

**Theory:**
- Definition: bⁿ for whole n; b⁰ = 1, b⁻ⁿ = 1/bⁿ and b^{1/n} as the positive nth root, for b > 0; the function bˣ.
- Why (collapsed): why b⁰ = 1 and b⁻¹ = 1/b are the only choices that keep the rule b^m b^n = b^{m+n}. Also 2ⁿ > n² for every n ≥ 5, by induction: doubling grows faster than adding the next odd number.
- Worked examples: the cent; 5% interest; a half-life of 8 days, so 1/8 is left after 24 days.
- Pitfalls: 2³ ≠ 6; (2³)² = 2⁶ but 2^{3²} = 2⁹; (a + b)² ≠ a² + b²; "it grows 5% a year, so 50% in 10 years" (it is ≈ 62.89%).

## Part C2: "Logarithms: counting the multiplications" (PR Fb)

**Question:** "Before calculators, people multiplied with two rulers that slide along each other. Sliding can only add lengths. How can it multiply 3 by 4?"
**Answer:** each number n is marked at a distance log n from the start. Adding the lengths for 3 and 4 gives log 3 + log 4 = log 12, so the mark that lines up is 12.

**Steps**
1. *How many doublings?* log₂ 8 = 3, because 1 → 2 → 4 → 8.
2. *In between.* 10 needs about 3.322 doublings: log₂ 10 ≈ 3.322.
3. *A ruler of factors.* On a log scale, equal steps mean equal factors: 1, 10, 100, 1000 are evenly spaced.
4. *Guess first:* on that scale, where does 2 sit between 1 and 10: about 1/9 of the way, 1/3, or halfway?
5. *About 30.1% of the way* (log₁₀ 2 ≈ 0.3010). 2 used three times gives 8 and four times gives 16, so it takes a bit more than three doublings to reach 10. Each doubling is therefore a bit less than a third of the way.
6. *The rule.* log(ab) = log a + log b: counting multiplications adds up.
7. *The slide rule.* Slide one ruler so its 1 sits over 3, and its 4 points at 12.
8. *Digits.* 2¹⁰⁰ has ⌊100 · 0.30103⌋ + 1 = 31 digits.
9. *Back to the cent and the question.* log₂(100,000,000) ≈ 26.58, so 27 doublings. And the slide rule multiplies.

**Surprise:** a ruler that multiplies, and 2 sitting almost a third of the way to 10.
**Explore:** base 2, e or 10; a point x on a log axis next to an ordinary axis; a slide rule with two scales and an offset.
**Challenges**
1. Use the slide rule to show 2.5 × 4 = 10.
2. Find x with log₂ x = 5 (32).
3. Find the first power of 2 with 4 digits (2¹⁰ = 1024).

**Theory:**
- Definition: log_b x = y means b^y = x (b > 0, b ≠ 1, x > 0); ln as log base e.
- The rules for products, quotients and powers; change of base: log_b x = log x / log b.
- Why (collapsed): the product rule from the exponent rule.
- Worked examples:
  - A scale where each step means 10 times the shaking, with the step defined on the page: 7 is 100 times 5. No real earthquake scale is claimed beyond that definition.
  - Doubling time at 5%: ln 2 / ln 1.05 ≈ 14.21 years.
  - The digits of 2¹⁰⁰.
- Pitfalls: log(a + b) ≠ log a + log b; log 0 and logs of negative numbers are undefined; log₂ 10 is not 5.

---

## Part D: Values the math check must contain

- Elevator: −3 + (−2)(−2) = 1. Subtracting: −3 − (−5) = 2. Temperature gap: |3 − (−4)| = 7.
- Fractions:
  - 5/8 − 3/5 = 1/40.
  - The only fractions between 3/5 and 5/8 with denominator ≤ 20 are 8/13 and 11/18.
  - (1/3 + 1/2)/2 = 5/12; 1/2 + 1/3 = 5/6; (2/3)(3/4) = 1/2.
  - |7/5 − √2| ≈ 0.01421 and |10/7 − √2| ≈ 0.01436.
- Equations:
  - 3x + 4 = 19 → 5; 5x + 2 = 2x + 14 → 4; 3x − 6 = 9 → 5; 4x + 1 = 7 → 3/2.
  - 2x + 3 = 2x + 5 has no solution; 2(x + 1) = 2x + 2 holds for every x.
- Exponential growth:
  - 2²⁶ = 67,108,864 cents and 2²⁷ = 134,217,728 cents.
  - Day 21: 2,097,152 cents < 2,100,000. Day 22: 4,194,304 > 2,200,000.
  - 0.5⁶ = 1.5625% and 0.5⁷ = 0.78125%.
  - 1.05¹⁰ ≈ 1.6289.
  - 2ⁿ > n² for n ≥ 5, but 2⁴ = 4² = 16.
- Logarithms:
  - log₁₀ 2 ≈ 0.30103; log₂ 10 ≈ 3.3219; log₂ 10⁸ ≈ 26.575.
  - 2¹⁰⁰ has 31 digits; 2¹⁰ = 1024.
  - ln 2 / ln 1.05 ≈ 14.2067.

## Out of scope for Phase F

Percentages as their own page, order of operations, systems of equations (Phase 7), inequalities, derivatives of eˣ and ln x, real-world earthquake or decibel scales stated as fact, and copying any book's examples.

## Verification (each PR)

The same as Phase 5:
- lint and build;
- a math script run against the pages' own code, with every value in Part D;
- six browser setups plus touch on each new page;
- label overlaps;
- frame-by-frame numbers;
- bundles;
- a smoke run on all pages.

Fa also checks that the order changes show correctly in `/learn` and in the prerequisite links of `coordinate-plane`, `slope` and `quadratics`.
**Can't be checked here:** a real iPhone, a real trackpad, screen readers.

## Acceptance criteria

- Five new pages in the one-scroll format. Each has a concrete question, a guess step, a surprise, three challenges that the starting state doesn't solve, and Theory with an answer, a definition, a collapsed "why", three examples, pitfalls and check-yourself questions.
- Orders, prerequisites and links match the table above, and `/learn` shows Foundations 1–4 and Algebra 1–5.
- Every number is exact or marked ≈ in every frame. No book text is copied.
- Phase F is ticked in `CLAUDE.md` and the README in Fb.

## Decisions for the project owner

1. **The five pages:** negative numbers, fractions (with √2 as its surprise), solving equations, exponential growth, logarithms. *Recommended: yes.*
2. **Levels:** exponential growth and logarithms go in Algebra, not Foundations, so Foundations ends with 4 pages and Algebra with 5. *Recommended: yes.*
3. **New prerequisites on existing pages:** coordinate plane ← negative numbers; slope ← fractions; quadratics ← solving equations; probability ← fractions; Euler's formula, normal curve and slope fields ← exponential growth. *Recommended: yes.* The alternative is "next" links only, which leaves the coordinate plane with no prerequisites.
4. **"Start here" on the landing page:** keep coordinate plane, slope, derivative, matrix transformation. *Recommended: keep.* The coordinate plane is a more inviting first picture than the number line. The alternative is to start with negative numbers.
5. **Two PRs, after Phase 5.** *Recommended: yes.* Nothing here depends on 5b or 5c except the slope-fields link, which waits for that page.
