# Phase 2: Rest of calculus + linear algebra

Goal: add six concepts on top of the Phase 1 framework, three in calculus and three in linear algebra, at the same depth as Phase 1. Also tighten the framework where Phase 1 showed gaps: per-concept code loading, a shared rule for showing rounded numbers, and shared math so the concepts don't each re-implement it.

Follow all rules in `CLAUDE.md`. **Plan first, wait for approval, then build.** Phase 1 (`derivative`, `matrix-transformation`) is merged on `main` and is the reference for quality, structure and QA.

---

## Delivery

Two PRs, built one after the other, each on its own branch from the latest `main`:

- **PR 2a** (`phase-2a-calculus`): Part A (framework) + Part B (calculus concepts).
- **PR 2b** (`phase-2b-linear-algebra`): Part C (linear-algebra concepts), branched from `main` after 2a is merged.

Never merge, never push to `main`, never force-push. PR descriptions must not name any person and must leave out a "Requested by" line.

---

## Part A: Framework changes (PR 2a)

1. **Per-concept code loading.** In Phase 1, `/concepts/derivative` also downloaded the matrix concept's code (one shared ~27 KB chunk). With eight concepts this grows with every addition. Change `components.ts` (or the concept page) so each concept page downloads only its own concept's code.
   - Read the relevant guide in `node_modules/next/dist/docs/` first (lazy loading / `next/dynamic` in the App Router) and follow it. Don't rely on memory of older Next versions.
   - Concept pages must still be prerendered as static (SSG). Don't use `ssr: false` for the concept component. The intuition line and the step 1 text must still be in the prerendered HTML.
   - The compile-time check that the metas list and the components map match must keep working.
   - **Acceptance:** the bundle check shows that each concept page's JS contains no strings unique to any other concept, and that `/` loads no Mafs or concept code.
2. **Numbers: one shared rule.** Phase 1's review found several places where a rounded number appeared after a literal "=". Add helpers to `src/lib/format.ts` so concept code never decides the relation sign by hand:
   - `rel(...values)` returns `"="` or `"≈"` (true if any value is rounded by `fmt`), plus a TeX version that returns `"="` or `"\\approx"`.
   - Every live number shown in readouts, step text, formulas, slider labels and captions goes through `fmt` / `texNum`, with the sign from these helpers.
   - The QA run checks this: it scans the rendered text for "= <number>" patterns and confirms that each number is exact at the current state, or that "≈" is shown instead.
   - Exact irrational values (√2, π, e, eigenvalues like (5 ± √5)/2) may be shown in exact symbolic form. Their decimal must use ≈.
3. **Shared math modules** (pure, no imports, runnable with Node like each `math.ts`):
   - `src/lib/math/linear2d.ts`: `Vec`, `Mat`, `apply`, `det`, `col1`, `col2`, `lerpMatrix`, `add`, `scale`, `dot`, `cross` (z-component), `norm`, `solve2x2` (Cramer's rule, null when det = 0), and `eigen2x2` (see Part C3). Move the Phase 1 helpers out of `matrix-transformation/math.ts` without changing behavior, and re-run the Phase 1 math checks to prove it.
   - `src/lib/math/functions.ts`: a catalog of real functions with exact `f`, `df` (derivative), `F` (an antiderivative), and TeX for each. At least: `x²` (F = x³/3), `x² − 1` (F = x³/3 − x), `x³ − 3x` (F = x⁴/4 − 3x²/2), `sin x` (F = −cos x), `eˣ` (F = eˣ). The derivative concept switches to this catalog; its viewBoxes and a-ranges stay in the concept folder.
4. **Small Phase 1 follow-ups:**
   - Matrix view: the A·î and A·v labels overlap when the tips are close. Offset or hide the lower-priority label when two labelled points are within ~12 px.
   - Derivative with eˣ at 390 px: the lowest x-axis labels sit on the bottom edge. Give the viewBox a little bottom margin.
5. **Registry and links:** register the six new concepts, update `planned.ts` (remove built slugs; add new referenced ones), and update `order` so each level lists concepts in teaching order (see the table below). `derivative`'s prerequisite `limits` becomes a real link.

Keep everything else from Phase 1 unchanged, including Next/Back determinism (each step's first keyframe complete), reduced motion, the color block in `globals.css`, the unlayered `.MafsView` override and the KaTeX placeholder colors. New palette names are allowed when a concept needs a meaning that no existing name covers. Each one needs light and dark values and must pass the palette script (contrast and color-blindness).

---

## Concept list

| Level | Order | Slug | Title | Prerequisites | Next |
|---|---|---|---|---|---|
| calculus | 1 | `limits` | Limits: where a function is heading | `functions` | `derivative` |
| calculus | 2 | `derivative` | (existing) | `slope`, `limits` | `integral-as-area` |
| calculus | 3 | `integral-as-area` | The integral as area | `limits` | `fundamental-theorem` |
| calculus | 4 | `fundamental-theorem` | The fundamental theorem of calculus | `derivative`, `integral-as-area` | — |
| linear-algebra | 1 | `vectors` | Vectors: arrows you can add and stretch | `coordinate-plane` | `matrix-transformation` |
| linear-algebra | 2 | `matrix-transformation` | (existing) | `vectors` | `determinant`, `eigenvectors` |
| linear-algebra | 3 | `determinant` | The determinant: how much area scales | `matrix-transformation` | `eigenvectors` |
| linear-algebra | 4 | `eigenvectors` | Eigenvectors: directions that don't turn | `matrix-transformation`, `determinant` | — |

`functions`, `coordinate-plane` and `slope` remain "coming soon" (Phase 3).

---

## Part B1: "Limits: where a function is heading" (PR 2a)

Intuition: *"A limit is the value a function gets closer and closer to as x approaches a point, whether or not the function is actually defined there."*

**Functions:**
- **Hole:** f(x) = (x² − 1)/(x − 1), c = 1, limit 2. f(1) is undefined (0/0). Draw an open circle at (1, 2).
- **sin x / x:** c = 0, limit 1. Undefined at 0. Open circle at (0, 1).
- **Jump:** the sign function, sgn(x) = −1 for x < 0, 0 at x = 0, 1 for x > 0. c = 0. The left limit is −1 and the right limit is 1, so the limit does not exist even though sgn(0) = 0 is defined. Draw both one-sided ends correctly (open circles at (0, ±1), a closed dot at (0, 0)).
- **Blow-up:** 1/x², c = 0. f grows without bound, so there is no finite limit. Clip the plot to the viewBox.

**Visual:** the graph; a draggable x-point on the x-axis with its point (x, f(x)) on the graph and guide lines; c marked; a table of the last few (x, f(x)) values as x approaches c; an optional ε–δ picture.

**Math requirements:**
- x never equals c while approaching: |x − c| ≥ 10⁻⁶. Evaluate f with its real formula (not a simplified one), and say in the readout that values are rounded (≈).
- ε–δ band: a horizontal band L ± ε and a vertical window c ± δ. Only show a δ where it is exact. For the hole, δ = ε works exactly, because f(x) = x + 1 for x ≠ 1. For the jump, show that no δ works when ε < 1. For sin x/x, show the band only, with no δ value.
- Formula: lim_{x→c} f(x) = L, color-linked (input x, output f(x), highlight L).

**Guided steps (about 6):**
1. Meet f(x) = (x² − 1)/(x − 1). Notice: f(1) is 0/0, undefined, and the graph has a hole.
2. Approach from the left (animate x from 0.5 toward 0.999). Notice: f(x) gets close to 2.
3. Approach from the right (1.5 → 1.001). Notice: also close to 2. Both sides agree, so the limit is 2, even though f(1) doesn't exist.
4. What "close" means: the ε band and the δ window (δ = ε). Notice: however small ε is, some δ keeps the graph inside the band.
5. A jump (sgn). Notice: the left side goes to −1 and the right side to 1, so the limit does not exist, even though sgn(0) = 0.
6. sin x / x. Notice: the limit is 1, even though sin x / x is 0/0 at x = 0. (Leads to the derivative.)

**Sandbox:** choose the function, drag x, approach from the left or right (buttons that animate), ε slider, toggles for the table and the ε–δ picture, Reset.

---

## Part B2: "The integral as area" (PR 2a)

Intuition: *"The integral adds up infinitely many thin slices to find the exact area under a curve."*

**Functions:** x² on [0, 2] (exact 8/3), sin x on [0, π] (exact 2), x² − 1 on [0, 2] (exact 2/3, partly below the axis), eˣ on [0, 1] (exact e − 1). The bounds a < b are draggable in the sandbox. The exact value always comes from F(b) − F(a) in the shared catalog.

**Visual:** the curve, the exact region shaded in `area` (signed: a region below the axis uses a distinct style and a "−" label), and n Riemann rectangles (left, right or midpoint). Rectangles below the axis are drawn hanging down and counted as negative.

**Math requirements:**
- Δx = (b − a)/n. The sample point x_i* is the left end, right end or midpoint. Sum = Σ f(x_i*)·Δx.
- Readouts: n, Δx, the Riemann sum, the exact integral (show exact symbolic forms such as 8/3, 2, 2/3 and e − 1 together with a ≈ decimal), and the error.
- n is an integer from 1 to 200. Animating n steps through integers (for example 4, 8, 16, 32, 64), never fractions.
- Formula: ∫ₐᵇ f(x) dx = lim_{n→∞} Σ f(x_i*) Δx, color-linked (Δx in `input`, f in `output`, area in `area`).

**Guided steps (about 7):**
1. The area under x² from 0 to 2. Notice: no formula from geometry gives this curved area.
2. Four left rectangles. Notice: sum = 1.75, which is too small because f is increasing.
3. Four right rectangles. Notice: sum = 3.75, too big. The true area is between them.
4. Four midpoint rectangles. Notice: sum = 2.625, already close.
5. More rectangles (animate n = 4 → 64). Notice: all three sums close in on one number and the error shrinks.
6. That number is the integral, 8/3 ≈ 2.667. Show the limit formula, color-linked.
7. Signed area: x² − 1 on [0, 2]. Notice: area below the axis counts as negative, so the total is 2/3.

**Sandbox:** function, drag a and b, n slider, rule (left / right / midpoint), toggles (rectangles, exact region), an "increase n" animation, Reset.

---

## Part B3: "The fundamental theorem of calculus" (PR 2a)

Intuition: *"If A(x) is the area under f from a fixed start up to x, then the rate at which that area grows is exactly f(x)."*

**Visual:** two panels with the same x-range. Top: f, with the area from a to x shaded (signed). Bottom: the accumulation function A(x) = ∫ₐˣ f(t) dt, traced as x moves, with a point at (x, A(x)) and its tangent line. An optional thin strip [x, x + Δx] in the top panel with area ≈ f(x)·Δx.

**Math requirements:**
- A(x) = F(x) − F(a), computed exactly from the catalog.
- The tangent slope of A at x is f(x). Show both values side by side, each with the right = / ≈.
- Strip: ΔA = A(x + Δx) − A(x), compared with f(x)·Δx. Label this as an approximation, and show ΔA/Δx → f(x) as Δx shrinks (Δx ≥ 0.001, never 0).
- Formulas: A′(x) = f(x) (part 1) and ∫ₐᵇ f(x) dx = F(b) − F(a) (part 2), color-linked.

**Guided steps (about 6):**
1. Define A(x) for f = x², a = 0. Drag x. Notice: A(1) = 1/3.
2. Trace A as x moves. Notice: A is a new function (here x³/3).
3. A thin strip. Notice: adding Δx adds about f(x)·Δx of area, so ΔA/Δx ≈ f(x).
4. Shrink Δx (animate toward 0.001). Notice: ΔA/Δx → f(x), so A′(x) = f(x).
5. Negative f (x² − 1). Notice: where f < 0, A decreases, and its slope is negative.
6. Part 2: ∫₀² x² dx = F(2) − F(0) = 8/3 for any antiderivative F. Notice: this is why antiderivatives compute areas.

**Sandbox:** function, drag x, the start a, Δx slider, toggles (strip, tangent on A, trace), Reset.

---

## Part C1: "Vectors: arrows you can add and stretch" (PR 2b)

Intuition: *"A vector is an arrow with a length and a direction, and you can stretch it, flip it and add it to other arrows tip to tail."*

**Visual:** draggable u and v (tips; optional snap to 0.5), c·u for a scalar c, u + v (tip to tail, with the parallelogram), and s·u + t·v reaching a target point.

**Math requirements:**
- Components and length: |v| = √(x² + y²). Show the exact radical, simplified when the value under it is a perfect square (√6.25 = 2.5), and otherwise the radical with a ≈ decimal (√5 ≈ 2.236).
- c·(x, y) = (cx, cy). A negative c flips the direction, and c = 0 gives the zero vector.
- (u + v) = (u₁ + v₁, u₂ + v₂).
- Linear combinations: if u and v are not parallel (cross ≠ 0), every target T has unique (s, t) with s·u + t·v = T, from `solve2x2`. If they are parallel, the span is a line (or just the origin), so say "this target can't be reached" when T is off that line.

**Guided steps (about 6):**
1. A vector is an arrow from the origin with components (x, y). Notice: length = √(x² + y²).
2. Scaling c·v (animate c from 1 to 2, then to −1). Notice: positive c stretches, negative c flips, and 0 gives the zero vector.
3. Adding tip to tail. Notice: components add, and the parallelogram gives the same result in either order.
4. Linear combinations s·u + t·v. Use the sliders to reach the target. Notice: the exact s and t are shown.
5. Span: with two non-parallel vectors, every point is reachable.
6. Parallel u and v. Notice: combinations stay on one line (leads to matrix columns and det = 0).

**Sandbox:** drag u, v and the target, sliders c, s and t, a "solve" button that animates s and t to the exact solution, toggles, snap, Reset.

---

## Part C2: "The determinant: how much area scales" (PR 2b)

Intuition: *"The determinant of a matrix is the factor by which it scales every area, and its sign tells you whether the plane got flipped."*

**Visual:** the matrix view from Phase 1 (reusing `linear2d`). Add: an extra shape (a triangle or a 2 × 1 rectangle) and its image with both areas labelled; an orientation marker on the unit square (a curved arrow from î to ĵ) that reverses when det < 0; and the "why ad − bc" box diagram for one fixed matrix.

**Math requirements:**
- Area(image) = |det A| × Area(shape) for any shape. Show both areas and the ratio.
- Box picture for A = [[3, 1], [1, 2]] (columns (3, 1) and (1, 2)): the bounding box (a + b)(c + d) = 4 · 3 = 12, minus 2·(ac/2) = ac = 3, minus 2·(bd/2) = bd = 2, minus 2·bc = 2, which leaves 12 − 3 − 2 − 2 = 5 = ad − bc. Say that this picture fits this arrangement and that the formula holds for every matrix. Don't animate the box for arbitrary matrices.
- Shear [[1, k], [0, 1]] has det = 1 for every k.

**Guided steps (about 6):**
1. Recap: the unit square becomes a parallelogram with area |det A|.
2. Any shape scales by the same factor. Notice: the triangle's area is multiplied by |det| too.
3. Why ad − bc (the box picture). Notice: 12 − 3 − 2 − 2 = 5.
4. Shears keep area (animate k from 0 to 2). Notice: det stays 1 while the shape slants.
5. Negative det: reflection. Notice: the orientation arrow reverses and det < 0.
6. det = 0: the columns are parallel, so the area is 0. Notice: the plane is squashed and can't be unsquashed.

**Sandbox:** drag the columns, entries, presets, the shape choice, toggles (box picture only for the guided matrix, orientation marker), Reset.

---

## Part C3: "Eigenvectors: directions that don't turn" (PR 2b)

Intuition: *"Most vectors get knocked off their line by a matrix, but eigenvectors stay on their own line and only get stretched, by a factor called the eigenvalue."*

**Visual:** the plane with A's transformed grid (optional); a draggable unit-length v (constrained to the unit circle) and Av; the line through v drawn faintly, so you can see whether Av stays on it; eigen-lines drawn when real eigenvalues exist; a "sweep" animation that rotates v once around the circle.

**Math requirements (`eigen2x2`):**
- Characteristic equation λ² − (tr A)λ + det A = 0, discriminant D = (tr A)² − 4 det A.
- D > 0: two real eigenvalues (tr ± √D)/2. D = 0: one repeated eigenvalue tr/2. Then either every vector is an eigenvector (A = kI) or there is a single eigen-line (for example a shear). D < 0: no real eigenvectors, and the eigenvalues are complex: tr/2 ± i·√(−D)/2.
- Eigenvector for a real λ: if b ≠ 0, use (b, λ − a); otherwise if c ≠ 0, use (λ − d, c); otherwise (diagonal) use the axis vectors.
- Use a relative tolerance (for example 1e-9) for D = 0 and for "Av ∥ v" (|cross(Av, v)| ≤ tol·|Av|·|v|). Show eigenvalues exactly when they are rational or a simple surd, and with ≈ otherwise.
- Presets and expected results: [[2, 1], [1, 2]] → λ = 3 on (1, 1) and λ = 1 on (1, −1); [[3, 1], [0, 2]] → λ = 3 on (1, 0) and λ = 2 on (1, −1); reflection [[1, 0], [0, −1]] → λ = 1 on (1, 0) and λ = −1 on (0, 1); shear [[1, 1], [0, 1]] → λ = 1 repeated, one line (1, 0); rotation 90° → λ = ±i, none real; 2I → every vector, λ = 2.

**Guided steps (about 7):**
1. A = [[2, 1], [1, 2]]. Drag v. Notice: Av usually points off v's line.
2. Along (1, 1): Av = 3v. Notice: it stays on its line, stretched by 3.
3. Along (1, −1): Av = 1·v. Notice: λ = 1 means it doesn't change at all.
4. Finding them: Av = λv ⇔ det(A − λI) = 0 ⇒ λ² − 4λ + 3 = 0 ⇒ λ = 3, 1.
5. Reflection. Notice: λ = −1 flips v but keeps it on its line, so it still counts.
6. Shear. Notice: only one eigen-direction (the x-axis).
7. Rotation by 90°. Notice: every vector turns, so there are no real eigenvectors (λ² + 1 = 0).

**Sandbox:** drag A's columns or type entries, presets, drag or sweep v, toggles (grid, eigen-lines), readouts (tr, det, D, eigenvalues and eigenvectors, the case note), Reset.

---

## Out of scope for Phase 2
- Concepts not listed above. Matrix multiplication (composition) and the dot product are candidates for a later phase.
- 3D, accounts, progress saving, a concept map.
- A testing framework (any new dependency needs approval first). Keep the QA scripts outside the repo.

## Verification (each PR)
- `npm run lint`: 0 errors. `npm run build`: passes, with every concept page prerendered as static.
- Routes: `/` and every concept page return 200, and `/concepts/nope` returns 404.
- Reuse and extend the Phase 1 QA scripts (project files `phase-1/qa-scripts/`), kept outside the repo. For every concept, old ones included, at 1280 and 390 px, in light and dark, plus reduced motion:
  - every guided step walked with Next and with ← →, with Next/Back state deep-equal;
  - drags, sliders, selects, number fields, animations and Reset;
  - no horizontal overflow at 390 px;
  - 0 console errors;
  - the theme DOM check (no placeholder hex left anywhere);
  - the "=" / "≈" scan from A2;
  - the bundle check from A1.
- Math script importing every `math.ts` and `src/lib/math/*`, with at least the hand-computed values in this spec. That includes: left/right/midpoint sums for x² on [0, 2] with n = 4 (1.75, 3.75, 2.625); ∫₀^π sin = 2; ∫₀² (x² − 1) = 2/3; A(1) = 1/3 for x²; |(3, 4)| = 5; solve2x2 for a known target; the box picture 12 − 3 − 2 − 2 = 5; and every eigen preset above. Also re-run all Phase 1 checks.
- Palette script, if any colors were added.
- Screenshots per new concept: {390, 1280} × {light, dark} × {guided, sandbox}, saved to project files under `phase-2/screenshots/`.
- Final report in the format from CLAUDE.md, saved to project files under `phase-2/`.

## Acceptance criteria
- All six concepts work in Guided and Sandbox, on desktop and at ~390 px.
- Each concept page downloads only its own concept's code (A1).
- No rounded number is shown as exact anywhere (A2).
- Phase 1 concepts behave exactly as before (their QA and math checks still pass).
- Formulas are color-linked through the shared palette.
- Every value stated in this spec matches the math script and the DOM readouts.
