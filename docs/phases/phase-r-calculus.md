# Phase R, Stage 2: Deepening the calculus level

Status: **approved by the project owner on 2026-12-31, as written.** Each PR gets its own build plan first.
Base: main `9024b28`. The calculus level has 5 live pages: limits, continuity, derivative, integral as area, fundamental theorem.
Sources: private reading notes on calculus textbooks, used to check definitions, scope and topic order, and the five live pages, read in full on main (story, Explore challenges and Theory).

## Changes made while building PR C1

The build plan for PR C1 ("Going deeper", limits, continuity, the derivative) was approved on 2026-12-31 with these changes to the spec below. Where the two differ, this list is right.

- **"Far out" doesn't stay near 2 after crossing it.** (2x² + x)/(x² + 1) crosses 2 at x = 2, climbs to about 2.118 near x = 4.24 and sinks back. With ε = 0.1 it is outside the band between x = 3 and x = 7, and inside for good after 7. That is the surprise of the step: being inside once isn't enough, it has to stay.
- **"Far out" is step 7 and introduces the band.** Step 8 uses the same band, also around 2, for "close enough", told as a game, and answers the question.
- **Limits challenge:** "find the smallest x beyond which the graph never leaves the band" replaces "get sin x / x within 0.001 of 1", so there are still three.
- **Three worked examples on every page.** Limits and the derivative get a fifth pitfall. Joining two pieces smoothly is a method in the derivative's "Going deeper".
- **The fixed point** is only the aside on the continuity page, with its proof and an elastic strip you can drag.
- **One family of swinging functions on all three pages:** sin(π/x) has no limit at 0, x · sin(π/x) is continuous there but has no slope, x² · sin(π/x) has slope 0.
- **Sentences that link to "Slopes of eˣ, ln x and sin x"** (derivative step 8, the limits aside), and the one on the tangent planes page, come with PR C2, when there is a page to link to. The links at the bottom of a page are in, and say "coming soon" until then.
- **The toggle on the limits page** is now called "ε band and window", because the far-out graph has a band but no δ.

## Changes made while building PR C2

The build plan for PR C2 (derivative rules; slopes of eˣ, ln x and sin x) was approved on 2026-12-31 with these changes to the spec below. Where the two differ, this list is right.

- **The 45° question says "climb".** The graph of (1/e)ˣ also crosses (0, 1) at 45°, but going down. For "climb", e is the only answer.
- **Rules, order:** the guess comes second, before any change is shown.
- **Rules, step length:** the change starts at ten days, drawn to scale (+$200, −$120, corner −$40), then 5 days, 1 day, 0.1 days: +4, +6, +7.60 and +7.96 dollars per day, heading to 8.
- **The wrong rule f′g′** is the corner of a step of exactly one day. For h days the corner is −0.40 · h² dollars. The step says so, and that the units don't fit.
- **Rules, examples and pitfalls:** syrup in water, x/(x + 4), replaces 1/(x² + 1). The number whose slope is 0 is 5³; e² is on the slopes page.
- **Rules, Explore:** x³ is one of the functions. The second challenge is "put x where the slope of x² · x³ is exactly 5".
- **Slope of sin x:** proved from the circle. Between two moments the tip rises by exactly 2 sin(h/2) · cos(x + h/2), so only sin u / u → 1 is needed. The step shows the turning tip and sin; cos and degrees are in Theory.
- **"Going deeper"** for both pages (the spec has none): which rule comes first, growth in percent, four kinds of powers, slopes by mirroring; asides on the slope of a disk's area and on e^π against π^e.
- **Limits, "Far out":** the picture now shows the heights near 2 only, starting at 1.4, so that the bump above the band can be seen. The point you drag sits on that lower edge, the picture says how high it is, and x starts at 1.
- While building: the straight line among the functions is 4 − x, and the base has two buttons that move it by 0.01, because a slider with 981 stops is hard to set exactly on a phone. A moving base that is being rounded is called b.

## Changes made while building PR C3

The build plan for PR C3 (highest and lowest points; the mean value theorem) was approved on 2026-12-31 (UTC: 2027-01-01) with these changes to the spec below. Where the two differ, this list is right.

- **Sprinkler, order:** the first step shows only 30°. Showing 30°, 45° and 60° would give the answer away. The guess is about 60°: farther, nearer or the same spot?
- **Why 30° and 60° tie** gets a reason: the distance is 20 · sin θ · cos θ meters, and the two angles swap the factors.
- **Units:** the picture gives the slope in meters per degree. 20 cos 2θ is per radian and is only used to find where the slope is 0.
- **Three traps, two steps:** "flat isn't enough" (x³) and "the ends count too" each get a step. The corner is in Explore and Theory.
- **The trail** 2x³ − 21x² + 60x meters high, 0 to 7 km, replaces x³ − 3x, which is too close to a textbook example. It bends at 3.5 km, where the way down is steepest.
- **x⁴** replaces the unnamed quartic in Explore. It shows that f″ = 0 doesn't have to mean a switch in the bending.
- **The electric boat** replaces the rectangle under an arch, a common course exercise.
- **The guess about the speed** now asks whether a trip could never show 120, "not even for an instant".
- **A second car at a steady 120** replaces tilting the picture. The gap between the cars is flat where it is biggest.
- **√50 between 7.0704 and 7.0715** replaces sin x ≤ x, which is a textbook exercise and was already used to prove the slope of sin x.
- **"Going deeper"** for both pages (the spec has none): from words to one variable, sketching without a table, counting solutions, comparing climbs; asides on a sprinkler on a wall and on a lap of a circle.

Rules kept from the plan:
- Books are private references. Every example below is our own or a generic one, and none copies a book's text, problem or figure.
- Every number was worked out again in Python (sympy), not taken from the notes.
- Where one of our live examples is too close to a common textbook example, this spec replaces it (Part B, "Replace").

## Changes made while building PR C4

The build plan for PR C4 (the integral as area; the fundamental theorem; substitution and by parts; endless regions) was approved on 2027-01-01 (UTC) with these changes to the spec below. Where the two differ, this list is right.

- **Errors in the sums:** "doubling n halves the left error" is only approximate. For x² on [0, 2] the factor is ≈ 1.91 from n = 4 to 8. If f(a) = f(b), as for the sine arch, the left sum equals the trapezoid sum and its error falls to about a quarter. Explore shows the errors for n and 2n and the factor between them.
- **The jumping antiderivative** is an hour hand: from 330° to 30° it reads −300°, but it turned 60°. It replaces arctan(1/x), a common textbook example.
- **Fundamental theorem:** 3 examples and 3 challenges, as the format allows. eˣ on [0, 1] and "a rate of exactly 1" made room for the new ones, and √(1 + t³) moved to "Going deeper".
- **Substitution, question:** a film of a running tap, played faster and faster. No formula in the question. The hump 3x² · sin(x³) comes later, as a surprise.
- **"Each strip gets wider by the factor 3x²"** is wrong near 0, where the factor is below 1 (until x ≈ 0.577). The film starts in slow motion, and the page says so.
- **By parts** is a crowd in front of closed doors. For everyone, arrival time + waiting time = 60 minutes.
- **"When neither works"** is a pitfall in Theory with a link, since two other pages already cover e^(−x²).
- **eˣ/(eˣ + 3) from 0 to ln 5** replaces 2x/(x² + 1) from 0 to 1, a common textbook exercise. Both are ln 2.
- **Endless regions, question:** two snails and a leaf 10 m ahead. The speeds are 1/t and 1/t², with a clock that starts at hour 1.
- **Challenge 3 on that page** is "the spike's area is exactly 4" (p = 0.75). The spec's challenge had no solution, so its ✓ could never appear. Its question is now a check-yourself question.
- **"Going deeper"** for both new pages (the spec has none): choosing u, when the same area comes back, cutting a tail off safely, by parts on an endless stretch; asides on a film played backward and on a snail that is slower still.

## 1. What this spec does

Three things, one level:
1. **Deepens the 5 live pages:** missing standard results, pitfalls, better pictures and more practice.
2. **Adds 6 new pages for the biggest gaps:** derivative rules; slopes of eˣ, ln x and sin x; highest and lowest points; the mean value theorem; substitution and by parts; endless regions.
3. **Adds a collapsible "Going deeper" section** below Theory on every calculus page, for methods and practice. *(Decision 3.)*

## 2. Level order after this spec

The URLs of the live pages don't change. Only their place in the list does.

| Order | Slug | Title | New? | PR |
|---|---|---|---|---|
| 1 | `limits` | (unchanged) | | C1 |
| 2 | `continuity` | (unchanged) | | C1 |
| 3 | `derivative` | (unchanged) | | C1 |
| 4 | `derivative-rules` | Derivative rules: why products have two parts | new | C2 |
| 5 | `derivatives-exp-log-sin` | Slopes of eˣ, ln x and sin x | new | C2 |
| 6 | `maxima-minima` | Highest and lowest points | new | C3 |
| 7 | `mean-value-theorem` | The mean value theorem: the speed you must have hit | new | C3 |
| 8 | `integral-as-area` | (unchanged; was 4) | | C4 |
| 9 | `fundamental-theorem` | (unchanged; was 5) | | C4 |
| 10 | `substitution-and-parts` | Undoing the rules: substitution and by parts | new | C4 |
| 11 | `improper-integrals` | Endless regions: infinite length, finite area? | new | C4 |

Derivatives come before integrals, as in most courses, so the integral pages move from 4–5 to 8–9. *(Decision 4.)*

**Prerequisites and links**

| Slug | Prerequisites | Next |
|---|---|---|
| `derivative-rules` | `derivative` | `derivatives-exp-log-sin`, `maxima-minima` |
| `derivatives-exp-log-sin` | `derivative-rules`, `exponential-growth`, `logarithms`, `unit-circle` | `maxima-minima` |
| `maxima-minima` | `derivative-rules`, `derivatives-exp-log-sin` | `mean-value-theorem`, `critical-points` |
| `mean-value-theorem` | `maxima-minima`, `continuity` | `fundamental-theorem` |
| `fundamental-theorem` | + `mean-value-theorem` | + `substitution-and-parts` |
| `substitution-and-parts` | `fundamental-theorem`, `derivative-rules` | `improper-integrals` |
| `improper-integrals` | `fundamental-theorem`, `logarithms` | `normal-distribution` |

**Back-links on pages outside this level** (meta only, plus one sentence where noted):
- `chain-rule` (multivariable) gains the prerequisite `derivative-rules`. Today it uses the one-variable chain rule without teaching it.
- `tangent-plane`: its garden (two strips and a corner) links to `derivative-rules` as "the same picture, one variable".
- `critical-points` gains the prerequisite `maxima-minima`.
- `gradient-descent` links to `maxima-minima`.
- `exponential-growth`, `logarithms` and `unit-circle` link to `derivatives-exp-log-sin`.
- `normal-distribution` links to `improper-integrals` (the tail) and `maxima-minima` (it bends at one standard deviation).
- On `derivative`, step 8 keeps "eˣ is its own derivative" and adds "why: see Slopes of eˣ, ln x and sin x".

## 3. Delivery

Four PRs. Each starts from current main, uses a branch name that says what it does, and posts a build plan first. The reviewer reviews each one, including the engagement review.

- **C1** (`calculus-deepen-limits-continuity-derivative`): Part A, then the changes to limits, continuity and derivative.
- **C2** (`calculus-derivative-rules-exp-log-sin`): the two new derivative pages.
- **C3** (`calculus-maxima-minima-mean-value`): the two new pages on highest points and the mean value theorem.
- **C4** (`calculus-integrals-substitution-endless`): the changes to the integral and fundamental theorem pages, then the two new integral pages. It marks the calculus part of Phase R as done in the README and `CLAUDE.md`.

## Part A: Framework (PR C1)

1. **"Going deeper" section.** A collapsed block below Theory, closed by default and opened by the reader. It holds:
   - one or two **methods**: a worked technique that a course would expect;
   - 4–6 **practice questions** with hidden answers, harder than check-yourself;
   - at most one **aside** (a surprising result or a real use).
   It reuses the existing Theory components. The story and Explore stay the same length, so a first read is no slower. Each page's Going deeper is listed in Part B. Other levels get theirs in their own specs.
2. **Registry:** the new orders, the six slugs and the links above. Slugs from C2–C4 show as "coming soon" until they exist.
3. **No new dependencies and no new palette colors.** Every notice, label and aria-label must be true in every animation frame (the "≈" rule), checked frame by frame as before.

---

## Part B: Changes to the five live pages

### B1. Limits (PR C1)

**Add**
- **Story step "Far out"**, inserted before the last step (the page goes from 7 to 8 steps). Take (2x² + x)/(x² + 1). As x grows, only the leading terms matter and it heads to 2. The same ε band from the last step now asks for "far enough out" instead of "close enough". **Surprise inside:** the graph crosses its own asymptote, at x = 2 exactly, and then stays inside every band.
- **Explore:** that function, plus a challenge: "For ε = 0.1, find how far out the graph stays inside the band."
- **Theory:**
  - one paragraph on limits at infinity and horizontal asymptotes;
  - one-sided infinite limits (1/x at 0 from each side, and vertical asymptotes);
  - (1 − cos x)/x → 0 as a worked example, because the slope of sine needs it. Write it as (sin x / x)·(sin x/(1 + cos x)) → 1·0.
- **Pitfalls:**
  - **∞ − ∞ is not 0:** x² − x grows without bound, but √(x² + 4x) − x heads to 2.
  - **Don't let one part arrive early:** in (x − sin x)/x³, swapping sin x for x gives 0, but the limit is 1/6 (x = 0.1 gives about 0.16658; the proof waits for Taylor series in Phase 9).
  - **Rounding can fake a table:** (1 − cos x)/x² is 0.5 at x = 0.0001, but a computer prints 0 at x = 10⁻⁸, because cos x rounds to exactly 1. The true limit is 1/2. This extends the existing "Trusting a table" pitfall.
- **Theory wording:** call ε–δ a challenge game. One side names a tolerance, the other must answer with a window.

**Replace** (these are common textbook examples)
- (x² − 4)/(x − 2) at 2 → (x² − 5x + 6)/(x − 3) at 3, limit 1.
- (√(1 + x) − 1)/x at 0 → (√(x + 4) − 2)/x at 0, limit 1/4.

**Going deeper**
- Method: a decision path for fractions (plug in → factor → conjugate → known limit).
- Practice: limits at infinity of rational functions, one-sided infinite limits, and an ε–δ window for a line.
- Aside: (1 + 1/n)ⁿ heading to e, linked to the new exp page.

### B2. Continuity (PR C1)

**Add**
- **Theory:**
  - a fourth kind of break, endless swinging (sin(1/x) at 0, linked to the limits page's table trap);
  - one-sided continuity (the floor function is continuous from the right only);
  - composition: a chain of continuous functions is continuous, and a limit can pass through a continuous function.
- **Worked example, fixed point:** a continuous function from [0, 1] into [0, 1] must meet the line y = x, by the intermediate value theorem applied to f(x) − x. Our own scene: lay a 1 m strip of elastic along a ruler, stretch and fold it any way you like, and lay it back inside the same metre. Some point is back where it started.
- **Explore:** no change; the three challenges stay. The fixed point becomes a draggable picture in Going deeper only if the build plan finds it cheap.

**Replace**
- "Repair a hole": (x² − 4)/(x − 2), a common textbook example that is also reused from the limits page → (x² − 3x)/x, hole at 0, value −3.
- "A root without solving": x³ + x − 1, a standard textbook example → x⁵ + x − 1 on [0, 1]. p(0) = −1, p(1) = 1, p(0.5) = −15/32 < 0, so the root is in (0.5, 1). It is ≈ 0.7549.

**Going deeper**
- Method: making pieces join, with value only; slope matching is on the derivative page.
- Practice: classify breaks, choose constants, IVT questions.
- Aside: the fixed point.

### B3. Derivative (PR C1)

**Add**
- **Theory, "Another way to say it":** for a fixed a, the secant slope is a function of h with a hole at h = 0. f has a derivative at a exactly when that hole can be filled, and the value that fills it is f′(a). It joins the hole (limits), "define f(1)" (continuity) and the secant (this page).
- **Theory, meaning and units:** f′ is measured in output units per input unit. Worked example (ours): a kettle at T(t) °C after t minutes with T′(3) = 8 is warming 8 °C per minute at 3 minutes, so it will be roughly 8 °C warmer a minute later.
- **Pitfalls:**
  - **Three ways to have no slope:** a corner (have), a break (link to continuity), and an upright tangent: ∛x at 0, whose secant slopes grow without bound.
  - **A tangent is not "the line that touches once".** The tangent to x³ − 3x at x = 2 is y = 9x − 16, and it meets the curve again at x = −4, because x³ − 12x + 16 = (x − 2)²(x + 4). And the tangent to x³ at 0 crosses the curve.
  - Extend "a small h is not exact": an h that is too small also fails on a computer. For x² at 1, h = 10⁻⁸ gives 1.99999999, but h = 10⁻¹⁵ gives 2.22.
- **Worked example, a smooth join** (the continuity page's join, taken one step further): x² for x ≤ 2 and ax + b for x > 2 join without a corner when 4 = 2a + b and the slopes agree, 4 = a. So a = 4 and b = −4.
- **Step 8** gets the link sentence (Part 2).

**Keep:** the hook (s = t² at 1 s). Its secant slopes (4, 2.5, 2.001) are our own, even though x² at 1 is the most common example there is.

**Going deeper**
- Method: estimating a slope from a table by averaging the two neighbouring secants.
- Practice: from the definition for √x and 1/x², and reading f′ in words.
- Aside: x·sin(1/x) and x²·sin(1/x) under a zoom slider. The first never straightens, the second flattens to slope 0. Our own drawing.

### B4. Integral as area (PR C4)

**Add**
- **Story step "The gap is one rectangle"**, after "Rectangles from above". For a rising curve, the right sum minus the left sum stacks into one rectangle of width Δx and height f(b) − f(a). For x² on [0, 2] with n = 4: 3.75 − 1.75 = 2 = 0.5 × 4. So the gap shrinks to 0 as Δx does, which is why the sums must meet. Well known, but the drawing is ours.
- **Explore:**
  - a **trapezoid** rule beside left, right and midpoint;
  - an **error race** readout: doubling n halves the left error and quarters the midpoint and trapezoid errors. For x² on [0, 2]:

    | n | left | midpoint | trapezoid |
    |---|---|---|---|
    | 4 | −0.9167 | −0.04167 | +0.08333 |
    | 8 | −0.4792 | −0.01042 | +0.02083 |
    | 16 | −0.2448 | −0.002604 | +0.005208 |

  - a **"Level it" toggle** that shows the average height as the flat rectangle with the same area. For x² on [0, 2] it is 4/3.
- **Theory:**
  - average value, (1/(b − a))∫f;
  - odd halves cancel and even halves double;
  - area under a speed graph is distance.
- **Replace:** "Between two curves" uses y = x and y = x², a standard pair. Use y = x − 1 and y = x² − 1 on [0, 1] instead. The area is still 1/6 although both curves sit below the axis, which shows that only the gap matters.

**Going deeper**
- Method: Simpson's rule as two parts midpoint to one part trapezoid, exact for cubics.
- Practice: average values, symmetry shortcuts, error estimates.
- Aside: a parabola's slice is 4/3 of the triangle inside it (Archimedes), drawn our own way.

### B5. Fundamental theorem (PR C4)

**Add**
- **Theory, net change:** add up a rate and you get the total change, with units. Worked example (ours): water flows into a tank at 2t litres per minute. Over 5 minutes, 25 litres flow in.
- **Explore:** a "+C stack" toggle that draws F + C for several C. Challenge: choose C so that F passes through a marked point.
- **Example:** the area under xⁿ on [0, 1] is 1/(n + 1), so the curve splits its box 1 to n. This generalizes the integral page's "one third".
- **Pitfall:** an antiderivative that jumps. arctan(1/x) has slope −1/(1 + x²) everywhere except 0. Using it on [−1, 1] gives +π/2 for a curve that lies entirely below the axis. The true value is −π/2. This sits beside the existing 1/x² trap and is subtler, because here the integrand is fine and the antiderivative is at fault.
- **Proof link:** the Part 2 proof's "follows from the mean value theorem" now links to the new page.

**Going deeper**
- Method: drawing F from the graph of f, by letting the height of f steer the pencil.
- Practice: moving limits (∫₀^{x²}), net change, piecewise rates.
- Aside: a positive area equal to 22/7 − π proves π < 22/7 (∫₀¹ x⁴(1 − x)⁴/(1 + x²) dx; a widely known result).

---

## Part C: New pages

### C1. "Derivative rules: why products have two parts" (PR C2)

**Question:** "A café sells 200 cups a day at $3 each. Every day the price goes up 10 cents and sales drop by 4 cups. Are the day's takings going up or down right now, and how fast?"
**Answer:** up, by $8 a day. The higher price adds 0.10 × 200 = $20 and the lost cups take away 3 × 4 = $12. (The takings after t days are 600 + 8t − 0.4t² dollars.)

**Steps**
1. *Takings as a rectangle:* $3 wide, 200 cups tall, area $600.
2. *One day later:* $3.10 × 196 = $607.60. The change splits into a price strip (+$20), a cups strip (−$12) and a small corner (−$0.40).
3. *Guess first:* sales are falling, so are takings rising or falling?
4. *Rising.* Shrink the step to half a day: both strips halve, the corner drops to a quarter. In the limit only the strips are left: (fg)′ = f′g + fg′.
5. *The tempting wrong rule,* multiplying the two slopes: 0.10 × (−4) = −0.40. That is exactly the corner, the one part that disappears.
6. *Powers:* x² = x·x gives 2x, and x³ = x·x² gives x² + x·2x = 3x². The pattern is nxⁿ⁻¹ (a cube grows by three slabs).
7. *Chain rule: rates multiply.* Sales drop 40 cups per dollar of price, and the price rises $0.10 a day, so sales drop 40 × 0.10 = 4 cups a day, the hook's own number.
8. *Dividing:* f/g = f·(1/g). The slope of 1/x is −1/x², which matches the derivative page's −1/4 at 2.
9. *Back to the question.*

**Surprise:** step 5. The wrong rule gives exactly the piece that vanishes.
**Explore:** pick f and g (constant, x, x², √x, a line), see the product rectangle grow with its strips and corner, and a chain mode with two linked number lines and their zoom factors.
**Challenges**
1. Set the daily price rise so that takings neither rise nor fall today. $0.06 a day.
2. For f = x² and g = x³, find the product's slope at x = 1 using the strips. 5, which is the slope of x⁵.
3. In chain mode, make the combined rate −6 from two rates. For example 3 and −2.

**Theory:** sum, constant multiple, product, quotient, power (whole numbers proved, other powers stated), chain.
- Why (collapsed): the product rule by adding and subtracting f(x)g(x + h); the chain rule with "change = (slope + small error) × step" for each link, which avoids dividing by a Δu that may be 0.
- Examples: our own polynomial product, (3x + 1)⁵, 1/(x² + 1).
- Pitfalls: (fg)′ ≠ f′g′; forgetting the inner slope; the slope of e² is 0, because it's a number; the order of terms in the quotient rule.

### C2. "Slopes of eˣ, ln x and sin x" (PR C2)

**Question:** "The graphs of 2ˣ, 3ˣ and 10ˣ all pass through (0, 1). For which base does the graph cross that point at exactly 45°?"
**Answer:** e ≈ 2.71828. 2ˣ crosses with slope ≈ 0.6931 and 3ˣ with ≈ 1.0986.

**Steps**
1. *2ˣ at 0, by secants:* (2ʰ − 1)/h settles near 0.6931.
2. *Everywhere else:* 2^(x+h) − 2ˣ = 2ˣ(2ʰ − 1), so the slope at any x is 2ˣ × 0.6931. Slope is proportional to height.
3. *Guess first:* the base with factor exactly 1 is between 2 and 3, exactly 3, or above 3?
4. *Drag the base:* the factor is 1 at b ≈ 2.71828 = e. So eˣ is its own slope (the derivative page's fact, now with its reason).
5. *Every tangent to eˣ meets the x-axis exactly 1 to the left of its point:* the tangent at a is y = eᵃ(x − a + 1).
6. *ln by mirroring:* ln is eˣ reflected in y = x, so slopes become reciprocals. The slope of ln at x is 1/x.
7. *Any base:* bˣ = e^(x ln b), so the slope is bˣ·ln b by the chain rule. The 0.6931 of step 1 is ln 2.
8. *sin:* the tip of a radius turning at 1 radian per unit moves at right angles to it with speed 1, so its height changes at cos θ: (sin)′ = cos and (cos)′ = −sin. In degrees every slope picks up π/180, which is the best short answer to "why radians?".
9. *Back to the question.*

**Surprise:** step 7. The odd number 0.6931 is ln 2.
**Explore:** a base slider with a draggable tangent, a mirror toggle for ln, and the unit circle with the tip's velocity arrow beside the sine graph.
**Challenges**
1. Find the base whose slope at 0 is 2. e² ≈ 7.389.
2. Find the point where the tangent to ln x passes through the origin. x = e.
3. Find an angle where sin θ equals its own slope. π/4 (45°), or 5π/4.

**Theory:** e as the base with slope 1 at 0; the slopes of eˣ, bˣ, ln x, ln|x|, sin and cos.
- Why (collapsed): the factoring of step 2; sine by the difference formula and the two limits on the limits page.
- Examples: e^(3x); 10ˣ at 0 (ln 10 ≈ 2.303); sin 2θ, used on the next page.
- Pitfalls: (10ˣ)′ is not x·10ˣ⁻¹; degrees; ln needs x > 0, so use ln|x| for both sides.

### C3. "Highest and lowest points" (PR C3)

**Question:** "A garden sprinkler's jet always leaves at the same speed. Tilt it from flat to straight up. At which angle does the water land farthest away? And do 30° and 60° land at different distances?"
**Answer:** 45°. With our speed it lands 10 m away. 30° and 60° land at the same spot, 5√3 ≈ 8.66 m. (On flat ground, ignoring air, the range is R(θ) = 10 sin 2θ metres.)

**Steps**
1. *Three trials:* 30° → 8.66 m, 45° → 10 m, 60° → 8.66 m.
2. *The whole graph from 0° to 90°:* zero at both ends, one hump.
3. *Guess first:* at the top of the hump, is the tangent tilted up, flat or tilted down?
4. *Flat:* R′(θ) = 20 cos 2θ (per radian) is 0 at 45°.
5. *The sign strip:* the slope is + before 45° and − after, so it is a peak.
6. *Traps:*
   - slope 0 without a peak (x³ at 0);
   - a peak with no slope (a corner);
   - an end that wins: on [0°, 30°] the best angle is the end, 30°.
7. *Bending:* the slope of the slope, R″ = −40 sin 2θ < 0. The curve lies below its tangents, so a flat point there is a hilltop.
8. *Bend points:* the bell curve e^(−x²/2) switches from bending down to bending up at x = ±1, exactly one standard deviation out (link to the normal distribution page).
9. *Back to the question.*

**Surprise:** step 1 (30° and 60° tie) and step 8.
**Explore:** a function picker (the sprinkler, x³ − 3x, our own quartic), draggable interval ends, sign strips for f′ and f″, and the list of candidates.
**Challenges**
1. On x³ − 3x, choose an interval where the highest point is an end, not the hill top. For example [−3, 3]: f(3) = 18 > f(−1) = 2.
2. Find the bend point of x³ − 3x. x = 0.
3. Find two angles that land exactly 5 m away. 15° and 75°.

**Theory:** global and local highs and lows; the extreme value theorem; a flat slope at an inside high point (Fermat); the closed-interval method; the first and second derivative tests; bending and bend points.
- Why (collapsed): the slopes on the left are ≥ 0 and on the right ≤ 0, so the slope is 0.
- Examples:
  - x³ − 3x on [0, 2]: the candidates are 0 → 0, 1 → −2 and 2 → 2;
  - the largest rectangle under the arch y = 4 − x²: half-width 2/√3, area 32√3/9 ≈ 6.158;
  - the bell's bend points.
- Pitfalls: f′ = 0 is not enough (x³); f″ = 0 is not a bend (x⁴); forgetting the ends; an open interval can have no highest point.
- Book scenes to avoid: the fence by a river, the can, the open box, the pipe round a corner, the paper crease, road and field. All appear in the books.

### C4. "The mean value theorem: the speed you must have hit" (PR C3)

**Question:** "Two speed cameras 10 km apart photograph a car at 10:00 and 10:05. The limit is 100 km/h. The driver says they never went over it. Can that be true?"
**Answer:** no. The average was 120 km/h, and a smooth trip shows exactly 120 km/h on the speedometer at some moment.

**Steps**
1. *Distance against time:* the chord from (0, 0) to (5 min, 10 km) has slope 120 km/h.
2. *Other trips with the same ends:* slow then fast, a stop in the middle.
3. *Guess first:* can a trip with these ends avoid showing 120 at every moment?
4. *Slide a line parallel to the chord until it just touches the curve.* There, the speed is 120.
5. *The flat case first:* the same height at both ends gives a flat spot (Rolle). Tilt the picture and you have the theorem.
6. *What it needs:* no breaks (teleporting) and no corners (an instant change of speed).
7. *What it buys:*
   - slope 0 everywhere means constant;
   - equal slopes mean the graphs differ by a shift. **This is why "+C" works** (link to the fundamental theorem page).
8. *A speed limit as a bound:* at most 100 km/h for 5 minutes covers at most 8.33 km, which is less than 10.
9. *Back to the question.*

**Surprise:** challenge 3. The only trip that never goes faster than its average is the steady one.
**Explore:** a smooth trip drawn through draggable handles with fixed ends, the chord, the parallel line, a speedometer, and markers wherever the speed equals the average.
**Challenges**
1. Draw a trip that hits the average speed at three separate moments.
2. Change the arrival time so that the average is exactly 100 km/h. 10:06.
3. Draw a trip whose speed never goes above 120 km/h. Only the straight line works.

**Theory:** Rolle and the mean value theorem (continuous on [a, b], a slope at every point of (a, b)).
- Proof (collapsed): Rolle applied to f minus its chord; Rolle itself from the extreme value theorem (link to the previous page).
- Consequences: constant functions; "+C"; the bound |f(b) − f(a)| ≤ M(b − a).
- Examples: x² on [1, 3] (c = 2); sin x ≤ x for x ≥ 0; the bound in step 8.
- Pitfalls: it says neither where nor how many times; it needs no corners; on two separate pieces, slope 0 doesn't give one constant.

### C5. "Undoing the rules: substitution and by parts" (PR C4)

**Question:** "The curve 3x²·sin(x³) makes one hump between x = 0 and x = ∛π ≈ 1.465. Its area is a number you've met before. Which?"
**Answer:** exactly 2, the area of one arch of sin on [0, π] (an example on the fundamental theorem page). Substituting u = x³ carries this hump onto that arch without changing its area.

**Steps**
1. *The hump:* rectangles give about 2.
2. *Spot the chain rule:* 3x²·sin(x³) is the slope of −cos(x³).
3. *Guess first:* compared with one sine arch, is the area the same, bigger or smaller?
4. *The same:* stretch the x-axis into the u-axis (u = x³). Each strip gets wider by the factor 3x² and its height loses that same factor, so the area is kept.
5. *Change the ends too:* x from 0 to ∛π becomes u from 0 to π.
6. *By parts is the product rule backwards.* Picture: the box of u by v, split by the curve into two areas, so one area is the box minus the other.
7. *Example:* the area under x·cos x from 0 to π/2 is π/2 − 1 ≈ 0.5708.
8. *When neither works:* e^(−x²) has no antiderivative made of the usual functions, yet its area still exists (links to integral as area and the normal distribution).
9. *Back to the question.*

**Surprise:** step 4. A squashed curve and the plain sine arch hold exactly the same area.
**Explore:** a substitution mode (the curve and its stretched image side by side, with matching strips) and a parts mode (the box picture for a chosen u and v).
**Challenges**
1. Choose the right end so that the hump's area is 1. b = (π/2)^(1/3) ≈ 1.162.
2. Find the area under 2x/(x² + 1) from 0 to 1. ln 2 ≈ 0.6931.
3. Show that the signed area of x·cos x from 0 to π is −2.

**Theory:** substitution for definite integrals; ∫u dv = uv − ∫v du.
- Why (collapsed): both rules come from the chain and product rules plus the fundamental theorem.
- Pitfalls: forgetting to change the ends; forgetting the du factor; choosing a u that gets more complicated; when parts brings the integral back, solve for it (named only).

### C6. "Endless regions: infinite length, finite area?" (PR C4)

**Question:** "Two curves start at height 1 above x = 1 and sink toward the axis forever. One is 1/x, the other 1/x². Is the area under each one finite?"
**Answer:** under 1/x² it is exactly 1. Under 1/x it grows without limit: it passes 10 by x ≈ 22,026.

**Steps**
1. *Two curves that look alike.*
2. *Guess first:* both finite, both endless, or one of each?
3. *Under 1/x² up to b:* 1 − 1/b, so 0.5, 0.9, 0.99, and it heads to 1.
4. *Under 1/x up to b:* ln b, so 2.30 at 10, 4.61 at 100, and it never stops.
5. *The definition:* the area to infinity is the limit of the area up to b (links to the limits page's "Far out").
6. *Spikes:* 1/√x on (0, 1] has area 2, but 1/x on (0, 1] is endless.
7. *Comparison:* beyond x = 1 the bell e^(−x²/2) lies under e^(−x/2), whose area from 1 is 2e^(−1/2). So the bell's tail is finite (link to the normal distribution page).
8. *A trap:* ∫ from −b to b of x dx is 0 for every b, but the area over the whole line doesn't exist. Each end needs its own limit.
9. *Back to the question.*

**Surprise:** the question itself. Two near-identical curves, one area exactly 1 and the other endless.
**Explore:** a power slider p for 1/xᵖ, a right end b on a log scale, an area readout, and a toggle for spikes on (0, 1].
**Challenges**
1. Find the power p whose area from 1 to infinity is exactly 2. p = 1.5.
2. Push b until the area under 1/x passes 5. b > e⁵ ≈ 148.4.
3. Find a p for which both the tail beyond 1 and the spike on (0, 1] are finite. There is none, and the page asks why.

**Theory:** the definitions; the p-test at both ends; comparison.
- Why (collapsed): ∫₁ᵇ x^(−p) dx = (b^(1−p) − 1)/(1 − p).
- Examples: 1/x²; e^(−x) from 0 (area 1); the bell's tail bound.
- Pitfalls: heights shrinking to 0 doesn't make the area finite; the symmetric-limit trap; 1/x² across 0 (link to the fundamental theorem page).

---

## Part D: Values the math check must contain

- **Limits:**
  - (2x² + x)/(x² + 1) → 2, and it crosses 2 at x = 2.
  - √(x² + 4x) − x → 2; (1 − cos x)/x → 0.
  - (x − sin x)/x³ → 1/6 (≈ 0.16658 at 0.1).
  - (1 − cos x)/x² ≈ 0.5 at 10⁻⁴, and the computer gives 0 at 10⁻⁸.
  - (x² − 5x + 6)/(x − 3) → 1; (√(x + 4) − 2)/x → 1/4.
- **Continuity:** (x² − 3x)/x → −3; x⁵ + x − 1: −1, 1, −15/32, root ≈ 0.7549.
- **Derivative:**
  - y = 9x − 16 meets x³ − 3x again at −4.
  - Secants at h = 10⁻⁸ and 10⁻¹⁵: ≈ 1.99999999 and ≈ 2.22.
  - The join gives a = 4, b = −4.
- **Integral:**
  - right − left = 2 at n = 4.
  - The error table above; average 4/3.
  - The gap between x − 1 and x² − 1 is 1/6.
- **Fundamental theorem:** 25 L; 1/(n + 1); −π/2 against the wrong +π/2; 22/7 − π.
- **Rules:** 600 + 8t − 0.4t², slope 8 at t = 0, 607.60 on day 1, corner −0.40; the break-even rise 0.06.
- **Exp, log and sin:** ln 2 ≈ 0.6931, ln 3 ≈ 1.0986, e ≈ 2.71828; the tangent meets the axis 1 to the left; e² ≈ 7.389; x = e.
- **Highest and lowest:**
  - 10 sin 2θ gives 8.66, 10 and 8.66; R″(45°) = −40; 15° and 75° land at 5 m.
  - The bell bends at ±1; 32√3/9 ≈ 6.158.
- **Mean value theorem:** 120 km/h; 8.33 km; 10:06.
- **Substitution and parts:** 2; ∛π ≈ 1.465; π/2 − 1 ≈ 0.5708; (π/2)^(1/3) ≈ 1.162; ln 2; −2.
- **Endless regions:** 1; e¹⁰ ≈ 22,026; 2 for the spike; p = 1.5; e⁵ ≈ 148.4; 2e^(−1/2).

## Part E: Not in this spec

- **Calculus ideas for other levels**, to go in those levels' specs: exponential growth (rate view, compounding up to e, the tangent that meets the axis behind), logarithms (ln as area under 1/t), slope fields (a balance that pushes away, logistic growth, separation of variables), sine waves (slope, damping walls), functions (shifts and stretches; a new page, as the algebra group suggests), normal distribution (where √(2π) comes from).
- **Later calculus gaps** from the reading, not proposed now: related rates, linear approximation as its own page (the tangent-plane page has the two-variable version), Newton's method (fits Phase 10), volumes by slices, logistic growth, parametric and polar curves, sequences and series (Phase 9).

## Out of scope

Taylor series (Phase 9), any new package, WebGL, and copying any book's text, problems, figures or examples.

## Verification (each PR)

The same as Phase 6:
- lint and build;
- a math script run against the pages' own code, with every value in Part D;
- six browser setups plus touch on each new or changed page;
- label overlaps and frame-by-frame notices;
- bundles;
- a smoke run on all pages.

C1 also checks the new order in `/learn` and every changed link. **Can't be checked here:** a real iPhone, a real trackpad, screen readers.

## Acceptance criteria

- Six new pages in the one-scroll format. Each has a concrete question without a formula, a guess step, a surprise, three challenges that the starting state doesn't solve, Theory, and Going deeper.
- The five live pages have the changes in Part B. Their four textbook-style examples are replaced.
- The calculus level lists 11 pages in the order of Part 2, with the links of Part 2.
- Every number is exact or marked ≈ in every frame. No book text is copied.

## Decisions for the project owner

1. **The changes to the five live pages** in Part B, including replacing the four textbook-style examples. *Recommended: yes.*
2. **Six new pages:** derivative rules; slopes of eˣ, ln x and sin x; highest and lowest points; the mean value theorem; substitution and by parts; endless regions. *Recommended: yes.* The lighter option drops the mean value theorem page (it becomes one step on the highest-points page) and the endless-regions page, which gives 4 new pages.
3. **A collapsed "Going deeper" section** below Theory on every page, holding methods, practice and one aside. It starts with calculus, and other levels follow in their own specs. *Recommended: yes.*
4. **New order:** the derivative pages first (1–7), then the integral pages (8–11). URLs don't change. *Recommended: yes.*
5. **Four PRs (C1–C4),** each with a build plan first. *Recommended: yes.*
