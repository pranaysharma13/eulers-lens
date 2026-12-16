# Phase 1: Framework + first two concepts

Goal: build the shared framework and two complete concepts, so the Guided + Sandbox format is proven before it is repeated for ~20 more concepts. Quality over quantity: these two concepts set the bar for everything after.

Follow all rules in `CLAUDE.md`. **Plan first, wait for approval, then build.**

---

## Step 0: Mafs runtime check (do this first, before anything else)

Mafs has a peer-dependency warning on React 19 (see CLAUDE.md). Before building on it:
1. Make a temporary page that renders a Mafs plane with `Coordinates.Cartesian`, a `Plot.OfX` of `sin(x)`, and one draggable `MovablePoint`.
2. Run `npm run dev`, load the page, drag the point, resize the window.
3. Check for errors in the terminal and (if you can) the browser console.
4. **If it works:** delete the temp page and continue.
**If it fails:** stop, report the exact error, and propose alternatives (e.g. a custom SVG plane). Do not switch libraries without approval.

---

## Part A: Framework

1. **Types** (`src/lib/concepts/types.ts`)
   - `Level`: `foundations | algebra | geometry-trig | calculus | linear-algebra | probability-stats | advanced`, with display names and an order.
   - `ConceptMeta`: `slug`, `title`, `level`, `order` (position within its level), `intuition` (one sentence), `summary` (1–2 sentences for cards and search), `prerequisites: string[]` (slugs), `next: string[]` (slugs), `tags: string[]`.
   - `GuidedStep<S>`: `title`, `body`, `instruction`, `notice` ("What to notice"), the state the step sets (optionally animated), and which controls are enabled.
   - `ConceptDefinition<S>`: meta, initial state, the Visual, guided steps, the Sandbox.
   - Use generics so each concept's state is fully typed. No `any`.
2. **Registry** (`src/lib/concepts/registry.ts`): the single list of concepts, plus helpers: get by slug, group by level, search, resolve prerequisite/next slugs to titles. Prerequisite slugs that aren't built yet should show as "coming soon" (not a broken link).
3. **Palette** (`src/lib/palette.ts`): semantic colors, e.g. `input`, `output`, `slope`, `secant`, `area`, `basisI`, `basisJ`, `grid`, `highlight`, each with light and dark mode values, colorblind-friendly, usable both in Mafs/SVG and in KaTeX `\textcolor`.
4. **Components**
   - `Formula`: KaTeX render (inline + display), with props or helpers to color parts of a formula using palette names. Import KaTeX CSS once globally.
   - `ConceptShell`: title, level badge, intuition line, Guided/Sandbox tabs, prerequisites + next links at the bottom.
   - `GuidedPlayer`: step counter ("Step 3 of 7"), Back/Next, step title/body/instruction, a highlighted "What to notice" box, keyboard support (← →), and it drives the Visual's state. When entering a step, the visual moves smoothly to that step's state (instant if `prefers-reduced-motion`).
   - Controls: `Slider` (label, value readout, min/max/step, keyboard-accessible), `Select`, and a `Reset` button.
5. **Pages**
   - Home (`/`): the "Euler's Lens" title and a one-line tagline; a search box (title, summary, tags); concepts grouped by level in order. Levels with no concepts yet show "coming soon". Cards show title + summary.
   - Concept page (`/concepts/[slug]`): statically generated for every registry slug; 404 for unknown slugs; a page title/metadata per concept.
6. Remove the create-next-app starter content and give the site a clean, consistent layout with light and dark mode.

---

## Part B: Concept 1, "The derivative: slope at a point"

Slug: `derivative`. Level: calculus. Prerequisites: `slope`, `limits` (not built yet, so they show as coming soon). Next: `integral-as-area`.

Intuition: *"The derivative tells you how steep a curve is at a single point: it's the slope of the line that just touches the curve there."*

**Visual (Mafs):**
- Graph of f(x). Functions: `x²`, `x³ − 3x`, `sin x`, `eˣ`.
- Point P = (a, f(a)), draggable along the curve (constrained to the curve).
- Second point Q = (a + h, f(a + h)) and the secant line through P and Q.
- The tangent line at P (shown when enabled).
- A "rise over run" triangle for the secant (Δx = h, Δy = f(a+h) − f(a)).
- Live readouts: a, h, secant slope = (f(a+h) − f(a)) / h, true derivative f′(a).
- Optional: a second panel (or overlay) plotting f′(x) that gets traced out as P moves.

**Math requirements:**
- Use exact derivatives: (x²)′ = 2x, (x³ − 3x)′ = 3x² − 3, (sin x)′ = cos x, (eˣ)′ = eˣ.
- h slider: e.g. −2 to 2, never exactly 0. At h = 0 the secant formula is 0/0 (undefined). Instead, snap to a small minimum |h| (e.g. 0.001) and explain that the derivative is the **limit** as h → 0, not the value at h = 0.
- Round readouts sensibly (e.g. 3–4 significant figures) and label rounded values as approximate where it matters.
- Formulas: secant slope = (f(a+h) − f(a)) / h and f′(a) = lim_{h→0} (f(a+h) − f(a)) / h, color-linked to the picture.

**Guided steps (about 7):**
1. Meet the curve, f(x) = x². Pick a point P. Notice: steepness changes along the curve.
2. Slope needs two points. Q appears at distance h. The secant line's slope = rise/run (show the triangle).
3. Shrink h (animate h from 2 to 0.5). Notice: the secant rotates and its slope changes.
4. Make h tiny (animate toward 0.001). Notice: the secant slope settles on one number; the secant becomes the tangent.
5. That number is the derivative f′(a). Show the limit formula, color-linked. Notice: for x², f′(a) = 2a; check it at the current point.
6. Move P along the curve. Notice: the tangent slope changes; where the curve is flat, f′ = 0.
7. Trace f′(x) as P moves (if implemented) and try another function. Notice: the derivative is itself a function.

**Sandbox:** choose the function, drag P, set h, toggle secant / tangent / triangle / f′ trace, Reset.

---

## Part C: Concept 2, "A matrix transforms space"

Slug: `matrix-transformation`. Level: linear-algebra. Prerequisites: `vectors` (not built yet). Next: `determinant`, `eigenvectors`.

Intuition: *"A 2×2 matrix is a recipe for warping the plane, and its two columns tell you exactly where the two basis arrows land."*

**Visual (Mafs):**
- Background: the original grid, faint.
- Transformed grid lines (the image of the integer grid under A), drawn in a clear color.
- Basis vectors î = (1, 0) and ĵ = (0, 1) shown before (faint) and after (A·î = column 1, A·ĵ = column 2), in their own palette colors.
- The landing tips of A·î and A·ĵ are draggable, and dragging them updates the matrix.
- The unit square and its image (a parallelogram), lightly shaded.
- An optional sample vector v = (x, y) and its image A·v = x·(col 1) + y·(col 2), shown as a sum of scaled columns.
- The matrix [[a, b], [c, d]] displayed with column 1 colored like î and column 2 like ĵ, plus numeric inputs.
- A smooth "animate transformation" toggle that morphs from the identity to A (linear interpolation of the matrix is fine; say so in a comment).

**Math requirements:**
- Columns of A are A·î and A·ĵ: A = [[a, b], [c, d]] ⇒ A·î = (a, c), A·ĵ = (b, d).
- A·(x, y) = (a·x + b·y, c·x + d·y).
- Show the area of the unit square's image = |det A| = |ad − bc| as a readout (light preview; determinant is its own concept later). If det < 0, note "orientation flipped". If det = 0, note "the plane is squashed onto a line (or a point)".
- Presets: identity [[1,0],[0,1]]; rotation by 90° [[0,−1],[1,0]]; shear [[1,1],[0,1]]; scale [[2,0],[0,0.5]]; reflection over the x-axis [[1,0],[0,−1]]; squash [[1,2],[0.5,1]] (det = 0).
- Optional snap-to-grid (0.5 steps) when dragging, toggleable.

**Guided steps (about 7):**
1. The plane and its grid; meet î and ĵ.
2. Every vector is a combination of î and ĵ: v = x·î + y·ĵ (show a sample v).
3. A matrix moves î and ĵ. Show A's columns landing as the new î and ĵ. Notice: column 1 = where î lands.
4. The whole grid follows. Animate identity → A. Notice: grid lines stay parallel and evenly spaced; the origin stays put.
5. Famous transformations: step through rotation, shear, scale, reflection presets.
6. Area changes: the unit square becomes a parallelogram with area |ad − bc|. Notice: reflection flips orientation (det < 0).
7. Squash: det = 0 collapses the plane onto a line. Notice: information is lost, so the transformation can't be undone (a preview of invertibility).

**Sandbox:** drag A·î and A·ĵ, type matrix entries, presets, toggles (grid, unit square, sample vector, snap), animate, Reset.

---

## Out of scope for Phase 1
- Any concepts beyond these two (prerequisite/next links show "coming soon").
- 3D visuals, user accounts, progress saving, a concept map graph view, tests framework setup (we'll decide on testing in a later phase).

## Acceptance criteria
- Step 0 passed (or stopped and reported).
- Both concepts fully work in Guided and Sandbox modes on desktop and at phone width (~390px).
- Formulas are color-linked to the visuals using the shared palette.
- Lint and build pass; the dev server was run and the pages were checked.
- Math checks: report at least 3 hand-computed checks per concept (e.g. x² at a = 1.5 gives f′ = 3; shear [[1,1],[0,1]] sends (1, 2) to (3, 2) with det = 1).
- Final report in the format from CLAUDE.md.