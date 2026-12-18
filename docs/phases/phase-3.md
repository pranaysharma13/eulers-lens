# Phase 3: Foundations, algebra and trigonometry

Goal: fill in the levels below calculus and linear algebra, so the "coming soon" links (`coordinate-plane`, `functions`, `slope`) become real pages, and add the algebra and trig pages that the later phases build on. These concepts are simpler than Phase 2's, but they must reach the same standard: an intuition line, an interactive visual, color-linked formulas, Guided and Sandbox tabs, and exact math.

Follow all rules in `CLAUDE.md`. **Plan first, wait for approval, then build.** Phases 1 and 2 are merged on `main` (latest merge commit `e8d619d`). They are the reference for quality, structure and QA.

---

## Delivery

Three PRs. Each PR goes on its own branch from the latest `main`, built one after the other:

- **PR 3a** (`phase-3a-foundations`): Part A (framework and Phase 2 leftovers) plus Part B (coordinate plane, functions, slope).
- **PR 3b** (`phase-3b-algebra-trig`): Part C (quadratics, Pythagorean theorem, unit circle). Branch from `main` after 3a is merged.
- **PR 3c** (`phase-3c-linear-algebra-extras`): Part D (dot product, matrix multiplication), the two concepts deferred from Phase 2 (included by the project owner). Branch from `main` after 3b is merged.

Never merge, never push to `main`, never force-push. PR descriptions must not name any person and must leave out a "Requested by" line.

---

## Part A: Framework and leftovers (PR 3a)

1. **Phase 2 leftovers.**
   - `CLAUDE.md`: tick the Phase 2 box. Change nothing else in that file.
   - Eigenvectors: after a full sweep (Sandbox "Sweep" and the guided rotation step), θ ends at 2π, so the angle readout says "360°". Wrap θ into [0, 2π) in `normalize` (use `>= 2π`, not `> 2π`, and wrap negatives too), so a finished sweep reads 0° and v reads (1, 0). The point must not jump visibly. Re-run the eigenvectors QA.
2. **Exact-value helpers** in `src/lib/math/exact.ts` (pure; add Node checks):
   - `fraction(num, den)`: a reduced fraction from integers (den ≠ 0, with the sign on the numerator). It returns text ("3/4", "−1", "2/3"), TeX (`\frac{3}{4}`) and the decimal. When the decimal terminates within 4 significant figures, show it with "=" (3/4 = 0.75). Otherwise show it with "≈" (2/3 ≈ 0.6667). Inputs that sit on a 0.01 grid are scaled to integers first (reuse `toScaled`).
   - `exactTrig(deg)` for whole-degree angles: the exact cos, sin and tan when deg is a multiple of 30° or 45°, using 0, ±1/2, ±√2/2, ±√3/2, ±1, and for tan 0, ±√3/3, ±1, ±√3, or "undefined" at 90° and 270°. For any other angle it returns null, and the caller shows a ≈ decimal.
   - `radiansOf(deg)`: whole degrees as an exact multiple of π, reduced (30° → π/6, 150° → 5π/6, 180° → π, 360° → 2π, 1° → π/180), plus a ≈ decimal.
3. **Function catalog** (`src/lib/math/functions.ts`): add `linear` (2x + 1), `sqrt` (√x, domain x ≥ 0) and `reciprocal` (1/x, domain x ≠ 0), with f, df, TeX and an optional `domain(x): boolean`. Existing entries and their behavior stay the same. Plots must not draw outside a function's domain or join across x = 0 for 1/x.
4. **Touch dragging check (QA only).** The iPhone touch drag has not been tested yet. In the Playwright QA, emulate an iPhone (Playwright's device descriptor, with `hasTouch` and `isMobile`). On every concept page, drag at least one point with real touch events through CDP `Input.dispatchTouchEvent` (touchStart, touchMove, touchEnd). Check that the state changes and the page doesn't scroll during the drag. Also check that a swipe on an empty part of the plane still scrolls the page (`touch-action: pan-y` from `globals.css`). If CDP touch input doesn't drive Mafs in this setup, say so in the report and don't fake it. A check on a real phone stays with the project owner.
5. **Registry and links.** Register the new concepts. Update `planned.ts`: remove built slugs, and add titles for new referenced slugs that aren't built yet (for example `sine-waves`,). Set `order` from the concept table. The existing pages' prerequisite links to `functions`, `coordinate-plane` and `slope` become real links. The home page now has five levels with concepts. Check that it still reads well at 390 px.

Keep everything else from Phases 1 and 2 unchanged: Next/Back determinism (each step's first keyframe complete), reduced motion, per-concept code loading, the color block, the `.MafsView` override, KaTeX placeholder colors, and the number rules. Every live number goes through `fmt` / `texNum`, the sign comes from `rel` / `texRel`, and exponent notation never reaches the screen. New palette names are allowed only when no existing name fits, with light and dark values that pass the palette script.

---

## Concept list

| Level | Order | Slug | Title | Prerequisites | Next | PR |
|---|---|---|---|---|---|---|
| foundations | 1 | `coordinate-plane` | The coordinate plane: an address for every point | — | `functions`, `pythagorean-theorem`, `vectors` | 3a |
| foundations | 2 | `functions` | Functions: one input, one output | `coordinate-plane` | `slope`, `quadratics`, `limits` | 3a |
| algebra | 1 | `slope` | Slope: rise over run | `functions` | `quadratics`, `derivative` | 3a |
| algebra | 2 | `quadratics` | Parabolas: the shape of x² | `functions`, `slope` | `derivative` | 3b |
| geometry-trig | 1 | `pythagorean-theorem` | The Pythagorean theorem | `coordinate-plane` | `unit-circle`, `vectors` | 3b |
| geometry-trig | 2 | `unit-circle` | The unit circle: where sine and cosine come from | `pythagorean-theorem` | `sine-waves` (planned), `dot-product` | 3b |
| linear-algebra | 2 | `dot-product` | The dot product: how much two arrows agree | `vectors`, `unit-circle` | `matrix-multiplication` | 3c |
| linear-algebra | 5 | `matrix-multiplication` | Matrix multiplication: one transformation after another | `matrix-transformation`, `determinant`, `dot-product` | `eigenvectors` | 3c |

Changes to existing metas: in 3b, `vectors` gets the prerequisites `coordinate-plane` and `pythagorean-theorem`. In 3c, the linear-algebra order becomes vectors 1, dot-product 2, matrix-transformation 3, determinant 4, matrix-multiplication 5, eigenvectors 6.

---

## Part B1: "The coordinate plane: an address for every point" (PR 3a)

Intuition: *"Two number lines crossing at right angles give every point in the plane an address, (x, y): how far right, then how far up."*

**Visual:** the plane, a draggable point P with dashed guides to both axes and its coordinates beside it; quadrant labels I–IV; optional reflections of P (across the x-axis, the y-axis and the origin); an optional second point Q and the midpoint of PQ.

**Math requirements:**
- Points snap to a 0.5 grid by default (the Sandbox can switch to 0.01). Coordinates are shown exactly.
- Quadrants: I (+, +), II (−, +), III (−, −), IV (+, −). A point with x = 0 or y = 0 is on an axis and in no quadrant. Say so.
- Reflections: across the x-axis (x, −y), across the y-axis (−x, y), through the origin (−x, −y).
- Midpoint ((x₁ + x₂)/2, (y₁ + y₂)/2), exact.

**Guided steps (about 6):**
1. Two number lines meet at the origin (0, 0). Drag P. Notice: x is how far right, y is how far up.
2. Go to (3, 2) (animate: 3 right, then 2 up). Then show (2, 3). Notice: order matters, (3, 2) ≠ (2, 3).
3. Negative coordinates. Notice: the signs of x and y tell you the quadrant, and points on an axis are in none.
4. Reflections. Notice: flipping across the x-axis changes the sign of y only.
5. Find the point: a target address is shown, and you drag P onto it. Notice: the readout confirms when P is exactly there.
6. Midpoint of (−2, 1) and (4, 3). Notice: it is (1, 2), the average of the x's and of the y's.

**Sandbox:** drag P and Q, snap (0.5 / 0.01), toggles (guides, quadrant labels, reflections, Q and the midpoint), Reset.

---

## Part B2: "Functions: one input, one output" (PR 3a)

Intuition: *"A function is a rule that takes each input and gives back exactly one output."*

**Visual:** a "machine" panel (input x → f → output f(x)) next to the graph; an input slider or a draggable x on the axis; traced dots (x, f(x)) that build the graph; an optional vertical line at x; one relation that is not a function (the circle x² + y² = 4).

**Math requirements:**
- Functions: 2x + 1, x², √x (x ≥ 0) and 1/x (x ≠ 0) from the catalog, plus the circle relation (not in the catalog).
- Outside the domain the machine says "not defined for this input" and shows no point. Never show NaN or Infinity.
- √x shows an exact value when x is a perfect square on the 0.01 grid (√2.25 = 1.5), and otherwise ≈ (√2 ≈ 1.414). Use `exactSqrt`.
- Circle at input x (|x| ≤ 2): the two outputs y = ±√(4 − x²). At x = 1 that is ±√3 ≈ ±1.732. At |x| = 2 there is one output (0), and for |x| > 2 there are none.

**Guided steps (about 6):**
1. The machine for f(x) = 2x + 1. Input 3. Notice: f(3) = 2·3 + 1 = 7.
2. Feed it 3 again. Notice: the same input always gives the same output.
3. The graph is every (x, f(x)) (animate x across, leaving dots, then draw the line). Notice: each dot is one input paired with its output.
4. f(x) = x². Notice: f(−2) = f(2) = 4, and two inputs sharing an output is allowed.
5. Domains: √x and 1/x. Notice: some inputs have no output (x < 0 for √x, x = 0 for 1/x).
6. The circle x² + y² = 4 with the vertical line at x = 1. Notice: it gives two outputs, y = ±√3, so the circle is not a function (the vertical line test).

**Sandbox:** choose the function (or the circle), input slider / drag, trace toggle, vertical-line toggle, Reset.

---

## Part B3: "Slope: rise over run" (PR 3a)

Intuition: *"Slope measures steepness: how much a line goes up for each step to the right."*

**Visual:** a line through two draggable points P₁ and P₂; the rise/run triangle (run in `input`, rise in `output`, slope in `slope`); the equation y = mx + b; a second mode with m and b sliders.

**Math requirements:**
- m = (y₂ − y₁)/(x₂ − x₁), shown as an exact reduced fraction with `fraction()`: 3/4 = 0.75, but 2/3 ≈ 0.6667.
- x₁ = x₂: the slope is undefined (a vertical line, x = x₁). Never show ∞ and never divide. P₁ = P₂: no line, so say so.
- b = y₁ − m·x₁, also exact as a fraction.
- m/b mode: m and b on a 0.05 grid. The line pivots around (0, b) as m changes.

**Guided steps (about 6):**
1. P₁ = (1, 1), P₂ = (5, 4). Notice: rise 3, run 4, so m = 3/4 = 0.75.
2. A bigger triangle on the same line, (1, 1) to (9, 7). Notice: rise 6, run 8, and 6/8 = 3/4 again. The slope is the same everywhere on a line.
3. (0, 3) to (3, 0). Notice: m = −3/3 = −1, so the line goes downhill.
4. Horizontal, then vertical. Notice: horizontal means m = 0; vertical means the run is 0, so the slope is undefined.
5. y = mx + b for the line in step 1. Notice: b = 1 − 3/4 = 1/4, so y = 0.75x + 0.25.
6. The m and b sliders. Notice: m changes the steepness and b slides the line up and down. (A link to the derivative: the slope of a curve at a point.)

**Sandbox:** drag P₁ and P₂ or use the m/b sliders, snap (0.5 / 0.01), toggles (triangle, equation), Reset.

---

## Part C1: "Parabolas: the shape of x²" (PR 3b)

Intuition: *"Every quadratic graph is the same U shape as y = x², just stretched, flipped and slid around."*

**Visual:** y = a(x − h)² + k with sliders a, h and k; the vertex; the axis of symmetry; the real roots marked on the x-axis; the standard form ax² + bx + c shown alongside the vertex form.

**Math requirements:**
- a ∈ [−3, 3] on a 0.25 grid, a ≠ 0 (skip 0 when stepping or animating). h and k ∈ [−5, 5] on a 0.5 grid.
- Standard form: b = −2ah, c = ah² + k. Discriminant D = b² − 4ac = −4ak.
- D > 0: two roots, h ± √(−k/a). D = 0: one root, x = h. D < 0: no real roots. Show the roots exactly when −k/a is a perfect square of a rational number. Otherwise show the simplified surd with a ≈ decimal (1 ± √2 ≈ 2.414, −0.4142; ±√2/2 ≈ ±0.7071 for a = 2, h = 0, k = −1).
- Quadratic formula x = (−b ± √D)/(2a), color-linked to the roots. It must agree with the vertex-form roots.

**Guided steps (about 6):**
1. y = x². Notice: the vertex is (0, 0), and the graph is symmetric: f(−2) = f(2) = 4.
2. Change a (2, then 0.5, then −1). Notice: a bigger |a| makes it narrower, and a negative a flips it upside down.
3. Shift to y = (x − 2)² + 1. Notice: the vertex moves to (2, 1). "Minus h" moves it right.
4. Roots of y = (x − 1)² − 4. Notice: x = 1 ± 2, so −1 and 3. In standard form this is x² − 2x − 3.
5. Raise k from −4 to 1. Notice: D = 16 > 0 gives two roots, D = 0 at k = 0 gives one, and k = 1 (x² − 2x + 2, D = −4) gives none.
6. The quadratic formula for x² − 2x − 3. Notice: (2 ± √16)/2 = 3 or −1, the same roots.

**Sandbox:** a, h and k sliders, toggles (roots, axis of symmetry, standard form, formula), Reset.

---

## Part C2: "The Pythagorean theorem" (PR 3b)

Intuition: *"In a right triangle, the square on the longest side has exactly the same area as the squares on the other two sides together."*

**Visual:** a right triangle with legs a and b (sliders or draggable corners); squares drawn on all three sides with their areas; a rearrangement proof (four copies of the triangle in an (a + b) × (a + b) square, moved between the two arrangements); an optional angle C between the legs for the "not a right angle" step.

**Math requirements:**
- c = √(a² + b²): exact when it is a whole or terminating number (3, 4 → 5; 5, 12 → 13), and otherwise a surd with ≈ (1, 1 → √2 ≈ 1.414).
- The proof: (a + b)² = 4·(ab/2) + c², so c² = a² + b². For 3, 4: 49 = 24 + 25.
- Angle C (whole degrees, 30° to 150°, from `exactTrig` when it applies): c² = a² + b² − 2ab·cos C. For a = 3, b = 4: C = 60° gives c² = 13, so c = √13 ≈ 3.606, and C = 120° gives c² = 37, so c = √37 ≈ 6.083. C < 90° means c² < a² + b², and C > 90° means c² > a² + b².
- Distance formula between two points: √((x₂ − x₁)² + (y₂ − y₁)²). (1, 1) to (4, 5) is 5.

**Guided steps (about 6):**
1. Legs 3 and 4. Notice: 9 + 16 = 25 = 5².
2. Drag the legs. Notice: c = √(a² + b²) every time (1, 1 gives √2).
3. The proof, first arrangement. Notice: the big square minus the four triangles leaves c².
4. Rearranged (animate the four triangles). Notice: the same big square minus the same four triangles now leaves a² + b², so they're equal.
5. Not a right angle. Notice: at 60°, c² = 13 < 25; at 120°, c² = 37 > 25. The theorem needs exactly 90°.
6. Distance between two points. Notice: (1, 1) to (4, 5) is √(9 + 16) = 5, which is how vector lengths work.

**Sandbox:** legs, angle C, toggles (squares, proof animation, distance mode), Reset.

---

## Part C3: "The unit circle: where sine and cosine come from" (PR 3b)

Intuition: *"Walk around a circle of radius 1. Cosine and sine are just your x and y coordinates."*

**Visual:** the unit circle, a draggable point at angle θ, its right triangle (cos θ along x in one color, sin θ along y in another), the arc from 0 to θ, and an optional second panel that unrolls sin θ (and optionally cos θ) against θ.

**Math requirements:**
- θ is stored in whole degrees, 0° to 359° (dragging rounds to 1°, and the Sandbox can snap to multiples of 15°). Radians come from `radiansOf` (exact multiple of π, plus ≈ decimal).
- cos, sin and tan come from `exactTrig` at multiples of 30° and 45°; otherwise ≈ decimals. tan is "undefined" at 90° and 270°, never ∞ or a huge number.
- cos²θ + sin²θ = 1. Show it exactly at the special angles. Elsewhere show "= 1" only if the shown values really combine to exactly 1; otherwise show the rounded values with ≈.
- Arc length = θ in radians (radius 1). 1 rad = 180/π ° ≈ 57.30°.

**Guided steps (about 7):**
1. The point at angle θ is (cos θ, sin θ). Drag it. Notice: cos is the x coordinate and sin is the y coordinate.
2. Radians (animate an arc of length 1). Notice: 1 radian ≈ 57.30°, and 180° = π radians.
3. 30°. Notice: the point is (√3/2, 1/2), from half of an equilateral triangle.
4. 45° and 60°. Notice: (√2/2, √2/2) and (1/2, √3/2).
5. Any angle. Notice: cos²θ + sin²θ = 1 always; it is the Pythagorean theorem with hypotenuse 1.
6. Other quadrants: 150°. Notice: (−√3/2, 1/2). The signs follow the quadrant.
7. Unroll (animate θ from 0° to 360° with the second panel; θ ends wrapped to 0°). Notice: the heights trace the sine wave, which repeats every 2π.

**Sandbox:** drag θ or use the slider, special-angle snap, degrees/radians display, toggles (triangle, unroll panel, tan), Reset.

---

## Part D1 (PR 3c): "The dot product: how much two arrows agree"

Intuition: *"The dot product of two arrows is large when they point the same way, zero when they're at right angles, and negative when they point apart."*

**Math requirements and steps:**
- u·v = u₁v₁ + u₂v₂ = |u||v| cos θ. The projection length of u onto v is u·v/|v|, and the projection vector is (u·v/|v|²)·v.
- Steps: (1) (3, 1)·(1, 2) = 3 + 2 = 5. (2) Geometry: |u| = √10 and |v| = √5, so cos θ = 5/√50 = √2/2 and θ = 45°. (3) The shadow of u on v has length √5 ≈ 2.236, and the projection is (1, 2). (4) (2, 1)·(−1, 2) = 0 means a right angle. (5) (3, 1)·(−2, 1) = −5 gives θ = 135°. (6) u·u = |u|².
- Sandbox: drag u and v, toggles (projection, angle), Reset.

## Part D2 (PR 3c): "Matrix multiplication: one transformation after another"

Intuition: *"Multiplying two matrices gives the single transformation that does one and then the other, and the order matters."*

**Math requirements and steps:**
- AB means: apply B first, then A. The columns of AB are A·(columns of B), and entry (i, j) is row i of A · column j of B (this links to the dot product).
- Steps: (1) Animate B and then A on the grid. (2) The columns of AB are A·(B's columns). (3) Entries come from row · column. (4) The order matters: with R = [[0, −1], [1, 0]] and S = [[1, 1], [0, 1]], RS = [[0, −1], [1, 1]] but SR = [[1, −1], [1, 0]]. (5) det(AB) = det A · det B: diag(2, 1)·diag(1, 3) = diag(2, 3), and 2 · 3 = 6. (6) Undoing: A = [[2, 1], [1, 1]] has det 1 and A⁻¹ = [[1, −1], [−1, 2]], and A⁻¹A = I. If det A = 0, there is no inverse.
- Sandbox: entries and presets for A and B, the order toggle, two-stage animation, Reset. Reuse `linear2d` and `TransformedGrid`.

---

## Out of scope for Phase 3
- Sine waves with amplitude, period and phase (y = A sin(B(x − C)) + D). This goes with Fourier in Phase 5, and `sine-waves` stays "coming soon".
- Other foundations (fractions, exponents, logarithms), 3D, accounts, progress saving, a concept map.
- A testing framework (any new dependency needs approval first). Keep the QA scripts outside the repo.

## Verification (each PR)
- `npm run lint`: 0 errors. `npm run build`: passes, with every concept page prerendered as static.
- Routes: `/` and every concept page return 200, and `/concepts/nope` returns 404.
- Extend the Phase 2 QA scripts (project files `phase-2/qa-scripts/`), kept outside the repo, for every concept including the old ones: 1280 and 390 px, light and dark, reduced motion, every guided step with Next and with ← → (Next/Back deep-equal), drags, sliders, toggles, animations, Reset, no horizontal overflow at 390 px, 0 console errors, the theme DOM check, the "=" / "≈" scan, the no-exponent scan, the bundle check, and the new touch-drag check (A4).
- A math script importing every `math.ts` and `src/lib/math/*`, with at least the hand-computed values in this spec. That includes: midpoint (1, 2); f(3) = 7; ±√3 on the circle; m = 3/4 and b = 1/4; 2/3 ≈ 0.6667; roots −1 and 3 and D = 16, 0, −4; 1 ± √2; 3-4-5, 5-12-13, √2, √13 and √37; distance 5; every multiple of 30° and 45° from 0° to 330° in `exactTrig` and `radiansOf`; and, for 3c, every value in Part D. Re-run all Phase 1 and Phase 2 math checks.
- The palette script, if any colors were added.
- Screenshots for each new concept: {390, 1280} × {light, dark} × {guided, sandbox}, saved to project files under `phase-3/screenshots/`.
- A final report in the `CLAUDE.md` format, saved to project files under `phase-3/`.

## Acceptance criteria
- Every new concept works in Guided and Sandbox, on desktop and at ~390 px.
- No more "coming soon" links for `coordinate-plane`, `functions` and `slope`.
- No rounded number is shown as exact, no exponent notation anywhere, and no NaN, Infinity or ∞ for undefined values.
- Phase 1 and 2 concepts behave as before, apart from the eigenvector angle fix.
- Formulas are color-linked through the shared palette.
- Every value stated in this spec matches the math script and the DOM readouts.
