# Phase 5: Waves, complex numbers and change

Status: **approved by the project owner on 2026-12-25, as written** (all five recommendations in "Decisions" below). Build plan first, then PR 5a.

Goal: finish the original five-phase plan with seven pages. Six of them open the "Advanced" level (`advanced` already exists in `LEVELS`), and one, sine waves, completes Geometry & Trigonometry. The pages follow two threads:
- **Waves and rotation:** sine waves → complex numbers → Euler's formula → Fourier series.
- **Change and descent:** slope fields (differential equations) → partial derivatives and the gradient → gradient descent.

Every page uses the approved one-scroll teaching format (`teaching-format/teaching-format-spec.md`): a concrete question, a scroll story with at least one predict beat, Explore with 3 challenges, and Theory. The guiding principle stays the same. Visitors should come away with a deep, intuitive understanding that lasts, and the pages should be genuinely interesting to use.

Follow all rules in `CLAUDE.md`. **Plan first, wait for approval, then build.** Phases 1–4 and T1–T3 are merged on `main` (latest merge `490d127`, 25 pages). They set the standard for quality, structure and QA. The best models are the Phase 4 pages, the derivative page and the determinant page.

Books are reference only, used for accuracy, topic order and which theory to include. Never copy text, problems or figures, never put a book or an extract in the repo, and add no "Further reading". All hooks, stories, examples and numbers in this spec are original. The pages keep the site's own visual style and do not imitate any video series.

## Changes made while building PR 5a

- **Titles and questions are plain text**, so they can't show raised letters. Euler's page is titled "Euler's formula: a walk around the circle", and its question asks what 1 turns into "if you grow by iπ instead".
- **Sine waves, challenges:** "period 4, amplitude 3" and "0 at t = 0, top at t = 1" have one answer in common. The first two challenges are now "cars from 3 m up to 27 m" and "first top after exactly 3 minutes".
- **Sine waves, shift:** the step shows a second car, 2 minutes behind. When the car first reaches 35 m is a worked example.
- **Exact values:** "=" at multiples of 30° and 45°, "≈" at 15°, 75° and so on, as on the unit circle page.
- **Complex numbers, "angles add":** the proof turns and stretches the whole square grid. It doesn't use the angle-sum formulas, because Euler's page derives those from it.
- **Complex numbers, picture:** products can lie up to 50 from 0, so Explore has three fixed sizes (5, 20 and 50). The smallest reaches 5.4, so a point at 5 can still be grabbed on a phone. The scale never changes during a drag, and a point outside the picture says so.
- **Euler's formula, challenge:** within 0.1 of −1 (52 steps), not 0.01 (496 steps). The slider has every number of steps from 1 to 100, then 200, 500 and 1000.
- **Helix:** the landing page's drawing moved to `src/components/HelixScene.tsx`, so both pages use the same one. On a phone only a sideways drag turns it. `MafsFrame` has a new `plain` option for pictures that don't need a plane.
- **Euler's method (`ode.ts`)** moves to 5b, where the first page uses it.
- **Theory formulas on a phone:** twelve formulas on ten pages were wider than a 390 px screen, not two. All twelve now take two lines.

---

## Changes made while building PR 5b

The build plan for PR 5b was approved on 2026-12-25 with these changes to the spec below. Where the two differ, this list is right.

- **Tea question.** "Each minute its temperature falls by a tenth of its difference from the room", read word for word, gives 44.41 °C, which is the answer of Euler's method. The page now says that the tea cools "at every moment at a rate of one tenth of the gap to the room per minute", which gives 20 + 70/e ≈ 45.75 °C. The difference between the two readings is part of the story.
- **Fourier question.** A light that is on or off is a wave between 0 and 1, but every number in the spec is for a wave between −1 and 1. The question now uses a signal that jumps between −1 and 1.
- **Fourier title.** "Building waves from sine waves" instead of "building any wave": sine waves alone don't build every wave. Theory says which waves are covered and that others need cosines too.
- **"Multiply and average"** gives half the amount, because sin² averages 1/2 (for sin 5x: 2/(5π), not 4/(5π)). The page doubles the average and shows why.
- **Bars** go from k = 1 to 20, because ten waves of the square wave reach sin 19x. Longer sums use a row from 1 to 100.
- **Second slope field challenge.** "Start where Euler's method lands closest" had the same answer as the first challenge (20 °C). The new one: start at t = 0 and pass exactly through (2, 3) for y′ = t.
- **Why the cooling curve is an exponential.** Differentiating the formula needs the chain rule, which no page teaches yet. Theory uses the limit from the page on Euler's formula and the derivative of eˣ at 0 instead.
- **A fourth field**, y′ = t − y, in Explore: in all fields of the spec, the slope depends on only one of the two variables.
- **`ode.ts`** holds only Euler's method. All four fields have an exact formula, so no fine-step reference solution is needed.

---

## Changes made while building PR 5c

The build plan for PR 5c was approved on 2026-12-26 with these changes to the spec below. Where the two differ, this list is right.

- **Hill question** without the formula: "You stand halfway up an oval hill and can see the summit. Is walking straight toward it the steepest way up?" The start (2, 1) is at 6 of 12 m.
- **Units.** One square of the map is 10 m wide, and slopes are in meters up per square. With x and y in meters, a slope of 5.657 would be a cliff of about 80°. The pictures from the side draw heights 3 times too tall and say so.
- **Order of the steps.** The guess comes before the gradient arrow, because the arrow gives the answer away.
- **Second hill challenge:** steepest slope exactly 5 with both partial derivatives not 0. "Exactly 4" had only answers that also solve the first challenge.
- **Third hill challenge:** a direction exactly half as steep as the steepest one. Step 7 already shows the direction with slope 0.
- **Fog question** without the formula: "Can you still end up higher than you started?" The best step size is step 7 of the story.
- **"Fastest" is measured by height.** From (4, 1), a step size of 0.2 then beats every other fixed step size after any number of steps, and Theory proves it. Measured by the distance to the bottom that isn't true: for a single step, 0.3125 is best.
- **First descent challenge:** below a height of 0.001 after 10 steps. Only 0.2 works on a slider with steps of 0.01. "Within 0.1 of the bottom" had seven answers.
- **Fitting a line** is proved, not only shown. For seven points at x = −3 to 3, the mean squared error is exactly (b − 4)² + 4(m − 1)² + 9/14, the same valley as x² + 4y².
- **First steps.** A page opens with step 1 in its end state, without animation. So the hill starts in 3D, and pressing Map tilts it.
- **Labels** in pictures full of lines can have a patch of paper behind them (`solid` in `PlaneLabels`).

## Delivery

Three PRs, built one after the other, each from the latest `main`. Branch names say what the PR does (the owner's rule from 2026-12-25), for example `phase-5a-waves-complex-euler`, `phase-5b-fourier-slope-fields` and `phase-5c-gradient-descent`.

- **PR 5a:** Part A (framework and leftovers), then *Sine waves*, *Complex numbers* and *Euler's formula*.
- **PR 5b:** *Fourier series* and *Slope fields*. Branch after 5a is merged.
- **PR 5c:** *Partial derivatives and the gradient* and *Gradient descent*, plus ticking Phase 5 in `CLAUDE.md` and the README roadmap. Branch after 5b is merged.

Never merge, never push to `main`, never force-push. PR descriptions and commit messages must not name any person, leave out a "Requested by" line, and contain no Claude session links.

---

## Where Phase 5 stops and later phases start

The proposal for later phases (`teaching-format/curriculum-beyond-phase-5.md`) has phases that touch every Phase 5 topic. The boundaries:

| Phase 5 (this spec) | Later |
|---|---|
| Fourier **series** of simple periodic waves; coefficients by "multiply and average"; the overshoot near a jump shown, not proved | **Phase 9:** convergence theorems, pointwise vs uniform convergence, the Fourier **transform** and the discrete Fourier transform |
| e introduced by compounding; e^{iθ} as walking around the circle; the power series appears once, collapsed, as a second way to see it | **Phase 9:** Taylor polynomials, power series and the radius of convergence as their own pages |
| The gradient: partial derivatives as slices, the gradient as steepest uphill, at right angles to contour lines. One beat shows that the slope in direction u is ∇h · u, because that is why the gradient is steepest | **Phase 6:** tangent planes, the chain rule along a path, Lagrange multipliers, double integrals, vector fields. Directional derivatives there build on this beat, so the Phase 6 row is updated once this boundary is approved |
| Gradient descent with a fixed step on bowl-shaped functions: zig-zag, too-big steps, the best fixed step for one bowl | **Phase 10:** convexity, step-size rules and line search, Newton's method, constraints |
| First-order differential equations y′ = f(t, y): slope fields, solution curves, Euler's method | Not in any planned phase: second-order equations, systems and phase portraits. They can be proposed later. |
| Complex numbers: arithmetic as moves in the plane, polar form, roots of unity | **Phase 14** uses roots of unity. Complex functions and complex analysis are out of scope. |

---

## Part A: Framework and leftovers (PR 5a)

1. **Complex arithmetic** (`src/lib/math/complex.ts`, pure, with Node checks). Add, multiply, divide, integer powers, conjugate, modulus and argument. Results with whole or half-integer parts are exact: |3 + 4i| = 5, and |1 + i| = √2 through `exactSqrt`. Arguments are exact for multiples of 15°, using the existing special-angle code, and "≈" otherwise. Text is written as "2 − i" with a real minus sign, never "2 + -1i".
2. **3D without WebGL.** Move the orthographic projection out of `src/components/landing/helix.ts` into a shared helper (`src/lib/project3d.ts`): `project(p, camera)`, depth sorting, and a camera that turns by drag, arrow keys and preset buttons (Top, Front, Side, 3D). The landing hero keeps working unchanged and is re-checked. Euler's formula uses it for one optional helix beat, and the gradient page (5c) uses it for the surface. See decision 2.
3. **Euler's method** (`src/lib/math/ode.ts`, pure): steps of y′ = f(t, y) with a given step size, and a fine-step reference solution (or the exact formula when one exists) for comparison. Decimal steps such as 0.9ⁿ terminate, but they still show "≈" once they pass 4 significant figures.
4. **Plane pictures.** Complex numbers use the existing Mafs plane, with axes labelled "real" and "imaginary". The real part uses `basisI` and the imaginary part `basisJ`, as the landing hero already does. Contour maps (5c) draw level curves as SVG paths with `svg.ts`. Add a new palette name only if no existing one fits, with light and dark values that pass the palette script.
5. **Registry and links.** Register the new slugs. Replace `sine-waves` in `planned.ts` with the real page, and add the 5b and 5c slugs to `planned.ts` until they land. Add `next` links: unit circle → sine waves (it is already there), derivative → slope fields, dot product → gradient (5c).
6. **Leftovers from the PR 16 review** (small, in 5a):
   - Binomial theory, "At least one six": change "Adding P(1) to P(4)" to "Adding P(1) through P(4)".
   - The two theory formulas that scroll sideways on a 390 px phone, on the expected value and spread pages: split them over two lines, as was done on the normal curve page.
7. **Theory length:** about 600–800 words including the collapsed parts, as in Phase 4.

Keep everything else unchanged: the one-scroll format, PlaneLabels, the number rules (`fmt`, `rel`, `fraction`, no exponent notation, no NaN or ∞ on screen, "under 0.01%"-style bounds for tiny values), per-concept code loading, server-only theory, the D3 smooth-scroll and touch rules, and the 4a lesson: every notice, readout, label and screen-reader text must stay true **in every animation frame**, checked frame by frame.

---

## Concept list

| Order | Slug | Title | Level | Prerequisites | Next | PR |
|---|---|---|---|---|---|---|
| 3 | `sine-waves` | Sine waves: height, speed and timing | geometry-trig | `unit-circle`, `functions` | `complex-numbers`, `fourier-series` | 5a |
| 1 | `complex-numbers` | Complex numbers: turning with arithmetic | advanced | `unit-circle`, `vectors` | `eulers-formula` | 5a |
| 2 | `eulers-formula` | Euler's formula: e^{iθ} walks the circle | advanced | `complex-numbers`, `unit-circle` | `fourier-series` | 5a |
| 3 | `fourier-series` | Fourier series: building any wave from sine waves | advanced | `sine-waves`, `integral-as-area`, `dot-product` | — | 5b |
| 4 | `slope-fields` | Slope fields: following the arrows of change | advanced | `derivative`, `fundamental-theorem` | `gradient` | 5b |
| 5 | `gradient` | Partial derivatives and the gradient | advanced | `derivative`, `vectors`, `dot-product` | `gradient-descent` | 5c |
| 6 | `gradient-descent` | Gradient descent: walking downhill in fog | advanced | `gradient` | — | 5c |

Why this order: sine waves need only the unit circle, and the other wave pages build on them. Complex multiplication is "turn and stretch", which makes e^{iθ} natural. Fourier needs sine waves and the integral, and its "multiply and average" is the dot product again. Slope fields need only the derivative, so they can come before the gradient, which starts the descent thread.

---

## Part B1: "Sine waves: height, speed and timing" (PR 5a)

**Question:** "A Ferris wheel is 40 m across, its center is 25 m above the ground, and it turns once every 8 minutes. How high is your car 1 minute after it leaves the bottom?"
**Answer:** exactly 25 − 10√2 ≈ 10.86 m. The height is h(t) = 25 − 20 cos(2πt/8), and cos(π/4) = √2/2.

**Visual:** the wheel beside the graph of height over time, with the car's height traced as the wheel turns (the unroll idea from the unit circle page, now with real units). Sliders for amplitude, period, phase shift and center line. A second wave can be added to the first.

**Math:** exact values at special angles (multiples of π/12 through the existing tables), "≈" otherwise. Period and frequency as exact fractions.

**Story (about 8 beats):** the car's height is a shifted, stretched cosine → amplitude is the radius, the center line is the axle → period and frequency (8 minutes per turn, 1/8 of a turn per minute) → **predict:** after 1 of the 4 minutes to the top, has the car climbed a quarter of the 40 m? → reveal: only 20 − 10√2 ≈ 5.86 m, about 14.6%, because the car rises slowly at the bottom and fastest halfway up → phase: when does the car first reach 35 m? At exactly 8/3 minutes, 2 min 40 s → adding waves: sin t + cos t is one wave again, with amplitude √2 (the surprise: two same-speed waves always add up to one) → two different speeds give beats → back to the question.
**Explore challenges (ideas):** make a wave with period 4 and amplitude 3; make a wave that is 0 at t = 0 and reaches its top at t = 1; add a shifted copy that cancels the first wave completely.
**Theory:** the general form A sin(2π(t − t₀)/T) + c and what each letter does; why sin t + cos t = √2 sin(t + π/4) (collapsed, via the angle-sum formula or rotating a vector); worked examples; pitfalls (period vs frequency, shifting by t₀ vs by 2πt₀/T, degrees vs radians).
**References:** N11 ch 3, AR-TRIG ch 1, AR-GR ch 2 §2.4, WIL ch 2 §2.6.4.

---

## Part B2: "Complex numbers: turning with arithmetic" (PR 5a)

**Question:** "Turn the point (3, 1) a quarter turn counterclockwise around the origin, then turn it again. Where does it land, and can a single number do the turning?"
**Answer:** (−1, 3), then (−3, −1). Written as 3 + i, the turn is multiplication by i: i(3 + i) = −1 + 3i. Two turns multiply by i² = −1.

**Visual:** the plane with the real and imaginary axes. Draggable points z and w, with z + w (arrows end to end, as on the vectors page) and z · w (lengths multiply, angles add). Grid snapping on halves, and a "show polar" toggle with length and angle.

**Math:** exact complex arithmetic from Part A. Modulus with surds (√10, 2√5), angles exact at multiples of 15°.

**Story:** numbers as points; adding is sliding arrows → multiplying by 2 stretches, by −1 turns halfway → is there a number for a quarter turn? Call it i, so i · i = −1 → multiply 3 + i by i, twice → **predict:** what does multiplying by 1 + i do: stretch only, turn only, or both? → reveal: it turns by 45° and stretches by √2, so (1 + i)(3 + i) = 2 + 4i and |2 + 4i| = √2 · √10 → the rule: lengths multiply, angles add → the surprise: (1 + i)² = 2i and (1 + i)⁸ = 16, eight 45° turns making a full circle → back to the question.
**Explore challenges:** find z with z · (2 + i) = 5 (2 − i); find a z off the axes with |z| exactly 5 (3 + 4i, among others); find a z with z² = −8i (2 − 2i or −2 + 2i).
**Theory:** a + bi, the rules of arithmetic, the conjugate and modulus; polar form r(cos θ + i sin θ); why multiplication adds angles (collapsed, from the angle-sum formulas); pitfalls (i is not "imaginary" in the sense of fake; √(−4)·√(−9) ≠ √36; the argument is only defined up to full turns).
**References:** N11 ch 4 §4.5, AR-ALG ch 1, WIL ch 5, VG ch 11, LON ch XXII.

---

## Part B3: "Euler's formula: e^{iθ} walks the circle" (PR 5a)

**Question:** "Growing by 100%, compounded more and more often, gives e ≈ 2.718. What do you get if you 'grow' by iπ instead: what is e^{iπ}?"
**Answer:** exactly −1. Multiplying by (1 + iπ/n) n times walks around the circle by small turns. As n grows, the walk ends at −1 (n = 10: ≈ −1.593 + 0.1561i; n = 100: ≈ −1.051 + 0.001085i).

**Visual:** the complex plane, with the n steps of (1 + iθ/n)ⁿ drawn as a chain of small triangles, a slider for n (1 to 1000, steps shown up to about 60) and a slider for θ. One optional beat shows the helix (cos t, sin t, t) through the Part A projection, linking back to the landing page.

**Math:** (1 + iθ/n)ⁿ evaluated stepwise, always "≈". e^{iθ} exact at multiples of π/12. Roots of unity exact where the unit circle tables allow (the cube roots: −1/2 ± (√3/2)i).

**Story:** e from compounding: (1 + 1/n)ⁿ → 2.718… → multiplying by 1 + iπ/n is a small turn plus a tiny stretch → **predict:** as n grows, does the chain spiral outward, shrink to 0, or settle on a point? → reveal: it settles on −1 (the stretch per step dies out faster than the turns add up) → e^{iθ} = cos θ + i sin θ: walking θ along the unit circle → e^{2πi} = 1, so whole turns give back 1 → the surprise: e^{iπ} + 1 = 0 ties together five famous numbers, and it is just "walk half the circle" → roots of unity: e^{2πik/n} make a regular n-gon → back to the question.
**Explore challenges:** find θ with e^{iθ} = i; make the chain land within 0.01 of −1 with as few steps as possible (496 steps is the least); select all sixth roots of unity.
**Theory:** the definition of e^{z} for complex z through the limit; Euler's formula; why (collapsed: the power series, grouped into the cosine and sine series, presented as a second way to see it, with convergence left to Phase 9); multiplying e^{iα}e^{iβ} = e^{i(α+β)} gives the angle-sum formulas for free; pitfalls (e^{iθ} is not a real power; the formula needs radians).
**References:** LON ch XXI and XXV, N11 ch 4.

---

## Part C1: "Fourier series: building any wave from sine waves" (PR 5b)

**Question:** "A light switches on for one second, off for one second, forever: a square wave. Sine waves are perfectly smooth. Can adding them up ever make a sharp corner?"
**Answer:** almost. (4/π)(sin x + sin 3x / 3 + sin 5x / 5 + …) approaches the square wave everywhere away from the jumps. Next to each jump the sum overshoots by about 9% of the jump (≈ 0.179 above the flat value of 1), however many terms you add.

**Visual:** a target wave with the partial sum on top of it. Below it, an "equalizer" of bars, one for the amount of each sine wave sin kx (k = 1 to 15). A slider for the number of terms. Explore lets you set the bars by hand or pick a target (square, sawtooth, triangle).

**Math:** coefficients exact in symbolic form: 4/(kπ) ≈ 0.4244 for k = 3. Partial sums always "≈". The overshoot is shown with the number of terms (one term: 4/π ≈ 1.273; ten terms: ≈ 1.180; it settles near ≈ 1.179).

**Story:** a sine wave is smooth → add sin 3x/3 and the top flattens → **predict:** with many more terms, will the bumps next to the jump shrink away? → keep adding: the wiggles crowd into the jump, but the first bump stays about 9% of the jump tall (the surprise) → how much of each sine? Multiply the target by sin kx and average over a period: the "multiply and average" is a dot product for functions, and different sines are at right angles to each other → why only odd k: the square wave's symmetry → at x = π/2 the sum gives 1 − 1/3 + 1/5 − … = π/4 (a second surprise) → other waves (sawtooth, triangle): the smoother the wave, the faster its bars shrink → back to the question.
**Explore challenges (ideas):** using only sin x and sin 3x, both turned on, make the sum exactly 0 at x = π/2; match a mystery wave made of two sines; find how much sin 5x the "multiply and average" gives for the square wave (4/(5π)).
**Theory:** periodic functions; the series and the coefficient formula bₖ = (1/π)∫ f(x) sin kx dx; why sines at different speeds average to 0 against each other (collapsed); the overshoot named, with a pointer to Phase 9 for convergence; pitfalls (the sum at the jump itself is the midpoint, 0; more terms do not remove the overshoot).
**References:** SS ch 1–3, RUD ch 8, MEY ch 5. None of the school books covers this, so each claim is checked against these.

---

## Part C2: "Slope fields: following the arrows of change" (PR 5b)

**Question:** "A cup of tea at 90 °C sits in a 20 °C room. Each minute its temperature falls by a tenth of its difference from the room. Without solving anything, how warm is it after 10 minutes?"
**Answer:** about 45.75 °C. The rule dT/dt = −0.1(T − 20) gives T = 20 + 70e^{−t/10}, so T(10) = 20 + 70/e. Stepping a minute at a time (Euler's method) gives ≈ 44.41 °C, a little too cold.

**Visual:** a slope field (a short arrow at every grid point with slope f(t, y)), draggable starting points whose solution curves follow the arrows, and Euler's method drawn as straight segments with a step-size slider.

**Math:** fields and Euler steps from Part A. Exact values when they terminate (0.9 per step), "≈" for e and long decimals.

**Story:** the rule gives a slope at every temperature, so draw the arrows → the same temperature always gets the same arrow, whatever the time → follow the arrows from 90 °C → **predict:** will the tea ever reach exactly 20 °C? → no: the closer it gets, the slower it falls → Euler's method: walk straight for one minute, then look again → steps of 1 minute give ≈ 44.41 °C, steps of half a minute ≈ 45.09 °C, and steps of 0.1 minute ≈ 45.62 °C: the error is roughly proportional to the step (the surprise: halving the step only halves the error) → solution curves never cross → other fields: y′ = t gives the parabolas of the integral pages (antiderivatives), and y′ = y gives eˣ → back to the question.
**Explore challenges (ideas):** start a curve that stays flat forever (an equilibrium); with steps of 1, find the start for which Euler's method lands closest to the true curve after 5 steps; choose a step size for which the Euler error at t = 10 is under 0.2 °C.
**Theory:** a differential equation as a rule for slopes; solution, initial value; why the exponential solves the cooling equation (collapsed check by differentiating); Euler's method and why its error shrinks with the step; pitfalls (a slope field gives directions, not speeds along the curve; Euler's method drifts on curved solutions).
**References:** STW §9.2, N12 Part II ch 9, AR-IC ch 4, VG ch 7.

---

## Part D1: "Partial derivatives and the gradient" (PR 5c)

**Question:** "A hill has height h = 12 − x² − 2y² meters, with its summit at (0, 0). You stand at (2, 1). Is walking straight toward the summit the steepest way up?"
**Answer:** no. The steepest direction is the gradient, (−4, −4), at 45° to the axes, with slope 4√2 ≈ 5.657. Straight toward the summit, the slope is only 12/√5 ≈ 5.367.

**Visual:** a contour map (ellipses x² + 2y² = c) with a draggable point and its gradient arrow, plus the surface itself through the Part A projection, which can be turned. Slices in the x and y directions show the partial derivatives as ordinary slopes.

**Math:** partial derivatives and the gradient exact at grid points. Slopes in a direction exact with surds, "≈" beside them.

**Story:** a map of a hill, with contour lines → slice it along x: h(x, 1) = 10 − x², slope −4 at x = 2, which is ∂h/∂x → slice along y: h(2, y) = 8 − 2y², slope −4, which is ∂h/∂y → the gradient packs both into one arrow → **predict:** at (2, 1), does the steepest way up point at the summit? → reveal: no, 45° instead → the slope in direction u is ∇h · u (a dot product), so it is largest when u points along the gradient, and 0 along a contour line → the gradient is always at right angles to the contour lines → the surprise: always walking steepest uphill from (2, 1) takes the curved path y = x²/4, not a straight line → back to the question.
**Explore challenges (ideas):** find a point where the gradient points straight at the summit; find a point where the steepest slope is exactly 4; find a direction from (2, 1) in which the slope is 0.
**Theory:** partial derivatives; the gradient; slope in a direction = ∇h · u (collapsed: from the two slices and linearity of small changes); why the gradient is at right angles to contour lines; pitfalls (the gradient lives on the map, not on the surface; steepest uphill is not toward the top).
**References:** MT ch 2, STW ch 14, STW-MV ch 14.

---

## Part D2: "Gradient descent: walking downhill in fog" (PR 5c)

**Question:** "You are in thick fog in a valley shaped like f(x, y) = x² + 4y², at the point (4, 1). You can only feel the slope under your feet, so you step downhill: step size times the gradient, again and again. What step size gets you to the bottom fastest, and what happens if it is too big?"
**Answer:** a step size of 0.2 is the fastest fixed choice: both coordinates shrink by a factor 0.6 at every step. At 0.25 the walker bounces across the valley forever (y flips between 1 and −1). Above 0.25 it flies off.

**Visual:** the contour map with the walker's path, a step-size slider and a step counter, plus a one-dimensional version first (f(x) = x²). Explore adds other valleys and starting points.

**Math:** each step multiplies x by (1 − 2η) and y by (1 − 8η), so every position is exact while it terminates and "≈" beyond 4 significant figures. Values below 0.0001 say "under 0.0001", never exponent notation.

**Story:** one dimension: f(x) = x², step x → x − η·2x → step 0.1 creeps, 0.5 lands in one step, 1 bounces forever, more than 1 runs away → two dimensions, step 0.1: from (4, 1) to (3.2, 0.2), then (2.56, 0.04). The steep y direction is done almost at once, but x crawls → step 0.2: the walker zig-zags across the valley (y flips sign every step) and still arrives faster → **predict:** with step 0.25, will the walker reach the bottom? → reveal: x shrinks, but y flips between 1 and −1 forever, because the steep direction overshoots → the surprise: every step goes downhill locally, yet a step that is too big can climb overall → the best fixed step balances the gentle and the steep direction: 0.2, where both shrink by 0.6 per step → where this is used: fitting a line to data by walking downhill on the error (shown, not proved) → back to the question.
**Explore challenges (ideas):** get within 0.1 of the bottom in at most 10 steps (step sizes from 0.155 to 0.224 work; within 0.01 is impossible, since no fixed step shrinks faster than 0.6 per step); find the largest step size that still converges for this valley; on a rounder valley (x² + y²), find the step that lands in one step.
**Theory:** the update rule; why it goes downhill for small steps (from the gradient page); the exact factors for a bowl x² + ay² (collapsed); pitfalls (too big a step, too small a step, getting stuck where the gradient is 0). Convergence theory and step-size rules: pointer to Phase 10.
**References:** STW-MV §17.2, BV ch 9, NW (line-search chapters). No school book covers this.

---

## Part E: Values the math check must contain

- Sine waves: 25 − 10√2 ≈ 10.86; 20 − 10√2 ≈ 5.858 (≈ 14.64% of 40); 8/3 minutes; amplitude of sin t + cos t is √2.
- Complex numbers: i(3 + i) = −1 + 3i; (1 + i)(3 + i) = 2 + 4i; |3 + i| = √10, |2 + 4i| = 2√5; (1 + i)² = 2i; (1 + i)⁸ = 16; 5/(2 + i) = 2 − i; (2 − 2i)² = −8i.
- Euler's formula: (1 + iπ/n)ⁿ ≈ −1.593 + 0.1561i for n = 10 and ≈ −1.051 + 0.001085i for n = 100; e^{iπ} = −1; e^{2πi/3} = −1/2 + (√3/2)i.
- Fourier: coefficients 4/π ≈ 1.273, 4/(3π) ≈ 0.4244, 4/(5π) ≈ 0.2546; maximum of one term ≈ 1.273, of ten terms ≈ 1.180, limit ≈ 1.179 (overshoot ≈ 8.949% of the jump); the alternating sum at π/2 tends to π/4.
- Slope fields: 20 + 70/e ≈ 45.75; Euler with step 1: 20 + 70 · 0.9¹⁰ ≈ 44.41; step 0.5: ≈ 45.09; step 0.1: ≈ 45.62.
- Gradient: h(2, 1) = 6; ∇h = (−4, −4); 4√2 ≈ 5.657; 12/√5 ≈ 5.367; the path y = x²/4.
- Gradient descent: step 0.1 gives (3.2, 0.2) and (2.56, 0.04); step 0.2 gives factors 0.6 and −0.6, and after 10 steps ≈ (0.02419, 0.006047); step 0.25 gives y = ±1 forever; step 0.3 gives |y| growing by 1.4 per step.

---

## Out of scope for Phase 5
- Everything in the "Later" column above: Fourier transforms and convergence proofs, power series pages, tangent planes and the rest of multivariable calculus, optimization theory, second-order and systems of differential equations, complex analysis.
- WebGL and new 3D libraries (see decision 2).
- New dependencies (any one needs approval first). A test framework.

## Verification (each PR)
- `npm run lint`: 0 errors. `npm run build`: passes, with every page prerendered.
- Routes: every page returns 200 and `/concepts/nope` returns 404. The library shows the new pages in the right levels and order, with glyphs.
- Browser QA as in Phase 4: six setups (1280 light, 1280 dark reduced motion, 390 light reduced motion, 390 dark, 1024 light, 768 dark reduced motion) plus touch on an emulated iPhone, for each new page. Cover every step, live notes, drags, every challenge at failing and passing states, Reset, "Show in Explore", theory by keyboard, no overflow, no console errors, and the "=" / "≈" and no-exponent scans.
- The frame-by-frame number check on every animated step.
- The labels check, and a smoke run on all existing pages (the landing hero is checked closely in 5a, because its projection code moves).
- Bundle check: each page loads only its own code, no theory text reaches client chunks, and three.js stays out of every bundle.
- Frame times on a slowed-down processor for the Fourier sums, the slope field and the turning surface.
- Math script with every value in Part E.
- Screenshots and a report in project files under `phase-5/`.
- **Not verifiable in the cloud:** a real iPhone, a real trackpad, screen readers. Say so in the report.

## Acceptance criteria
- Seven new pages in the one-scroll format, each passing the engagement review (a concrete question, a predict beat, a surprise, 3 challenges).
- No rounded number shown as exact, in any frame.
- The landing hero looks and behaves as before.
- Existing pages behave as before, apart from the two PR 16 leftovers.
- Every value in this spec matches the math script and the page.

---

## Decisions for the project owner

1. **The seven pages and their order** (sine waves, complex numbers, Euler's formula, Fourier series, slope fields, gradient, gradient descent), with sine waves in Geometry & Trigonometry and the rest in Advanced. *Recommended: yes, as listed.* When Phase 6 starts, it may add a "Multivariable" level and move the gradient pages there. Their web addresses would not change.
2. **3D without WebGL.** Only two pictures gain from 3D: the helix on Euler's page and the hill surface on the gradient page. Both work with the SVG projection the landing page already uses, which costs a few KB. WebGL would add about 250 KB and need a fallback for phones. *Recommended: SVG projection, no WebGL in Phase 5.*
3. **Remove the unused 3D packages.** `three`, `@react-three/fiber`, `@react-three/drei` and `@types/three` are installed but no page uses them, and with decision 2 none will in Phase 5. *Recommended: remove them in 5a.* They don't reach any page today, so this only shortens installs and keeps the package list honest. They can be added back if a later phase needs WebGL. The other option is to keep them.
4. **Three PRs** (5a, 5b, 5c, as above). *Recommended: yes.*
5. **The boundaries** in the table above, including updating the Phase 6 row of the curriculum proposal so that its directional-derivative page builds on the Phase 5 beat. *Recommended: yes.*
