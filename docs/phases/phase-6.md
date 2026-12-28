# Phase 6: Multivariable calculus

Status: **approved by the project owner on 2026-12-27, as written.** Each PR gets its own build plan first.
Timing: after Phase F (PR 22 merged, main `7edeae9`, 37 pages).
Base: the approved one-scroll teaching format (`teaching-format/teaching-format-spec.md`): question → story with a guess step → Explore with three challenges → Theory (about 600–800 words) → links.
References: `teaching-format/book-index.md`. Mainly STW ch 14–16 (Stewart, in project files), MT ch 2–8 (Marsden & Tromba) and PUG ch 5. They are private references only, used to check definitions, scope and topic order. No text, problems or figures are copied. Each build plan checks that no worked example matches a book's own example too closely, as 5c did with Boyd & Vandenberghe.

## Changes made while building PR 6a

The build plan for PR 6a (tangent planes, the chain rule, summits, valleys and passes) was approved on 2026-12-27 with these changes to the spec below. Where the two differ, this list is right.

- **Tangent planes, question:** it now ends in "?", like every opening question. Same numbers, same answer.
- **Tangent planes, order:** steps 1 to 5 stay on the flat garden, where the strips and the corner are easy to see. The landscape z = xy and its plane come in step 6, the zoom on the oval hill in step 7.
- **A tangent plane may cross its surface.** On z = xy it does, on the oval hill it doesn't. The page says so, and it is a pitfall.
- **Pitfall for partial derivatives:** √|xy| in place of xy/(x² + y²), which is a textbook exercise.
- **Chain rule, question:** "on the map" you walk a circle around the summit. Through the air, the distance to the top changes.
- **Time has a unit.** You walk 2 squares (20 m) a minute, and t is in minutes. Rates are per minute, slopes per square.
- **The round hill** has its own step about contour lines, and walking twice as fast has the next one.
- **Chain rule challenges:** the fastest climb is asked for clockwise walking, and a new one uses the straight path through (2, 1).
- **Summits page, guess:** you see only the two cuts, and the question is what the ground does to the northwest.
- **The ground of the question** is x² + 4xy + y² (D = −12). The spec's x² + 3xy + y² is a textbook exercise. The new one falls in exactly a third of all directions.
- **Summits page challenges:** "a = 1 and c = 4, find the negative b for a flat floor" (Explore opens with b = 4, which would solve it by accident), and "stand on a pass" on a second landscape, x³ − 3x + y³ − 3y.
- **Theory example:** a meeting point for three friends in place of the open box, which is a textbook example.
- **A lake** in step 8 fills the valley of x³ − 3x + y² until it runs over the pass at 2 m.
- **`Surface3D`** paints level layers from the bottom up instead of sorting the cells of a mesh. Higher ground always hides lower ground when you look from above, so nothing has to be sorted, and the edges of the layers are the contour lines. While the shape itself changes, the drawing is coarser, so that every frame stays short. The gradient page keeps its own drawing.

## Changes made while building PR 6b

The build plan for PR 6b (Lagrange multipliers, double integrals) was approved on 2026-12-28 with these changes to the spec below. Where the two differ, this list is right.

- **Lagrange, question:** "closest" means closest on the map, and the trail doesn't go over the summit. Otherwise the answer could be yes.
- **Lagrange, guess:** it comes in step 2, on the map alone. The graph of your height would give it away, so it appears in step 3.
- **Crossing or touching:** you raise a contour line yourself until it only touches the trail.
- **A round trail** is a new step. Around (1, 0) with radius 2, the arrows line up at four places: 11 m, 3 m and twice 2 m. The 3 m place is a small top. The equations only name candidates.
- **Lagrange challenge:** find the radius for which λ = 0 at the highest point (1), in place of the highest point on a circle around the summit. The chain rule page already shows that one, and it is close to a textbook example.
- **Lagrange theory examples:** the closest point by the same method, a second trail with a prediction, and a current that splits between two resistors. The spec's rectangle and can are textbook exercises.
- **"To the east":** between x + y = 3 and x + y = 3.3 the trail moves 0.3 squares to the east, but only ≈ 0.21 at a right angle to itself.
- **Blocks and tiles:** volume is counted in blocks (one square of the map, 1 m tall, 100 m³), and the area of an upright slice in tiles (one square wide, 1 m tall, 10 m²).
- **Double integrals, guess:** it comes in step 2, before any number.
- **A third, a half, two thirds:** a new step shows cone, hill and dome in the same can, each with the graph of its slice areas.
- **The average height** is something you see: the hill sinks inside its can until it is level at 6 m.
- **Explore** has the oval hill, a cone, a dome and the landscape xy. The grid challenge is on the dome, where grid 1/3 is the first within 1%. The third challenge asks for the level cut with a quarter of the hill above it.
- **The hill grows toward you.** Upright slices are added from the south or from the west, seen from the northeast, so the newest slice is always in front.
- **Drawing:** cone, hill and dome are exact ovals painted by `Surface3D`. Boxes are sorted from far to near.

## Changes made while building PR 6c

The build plan for PR 6c (vector fields, divergence and curl, Green's theorem) was approved on 2026-12-28 with these changes to the spec below. Where the two differ, this list is right.

**Vector fields**
- **Question:** two sentences instead of three, with the same answer.
- **A model for the push:** arrows of water speed are not a force. The page says that it uses a simple model: where the water flows at 1 m/s, it pushes a toy boat with 1 N. One square is 1 m, so totals are in joules. On the hill, totals are meters of height.
- **Guess:** it moves to the bent route. Pulling its corner from (0, 1) out to (2.5, 1) leaves the work at exactly 2 J. For the three simple routes, the arrows give the answer away.
- **Why only the height of the corner counts:** the work on a straight leg is twice the triangle between the leg and the middle. This prepares Green's theorem.
- **A lap that doesn't close:** the work so far is drawn as a height above the lap. On the hill the curve closes, in the whirlpool it ends 2π higher.
- **Challenges:** work exactly −3 J in the whirlpool, exactly 1 J in the shear flow (y, 0), and a start on the hill 4.5 m below the summit.

**Divergence and curl**
- **Question and guess:** the wheel in the stream is the question, so the guess comes in step 2, and curl comes before divergence.
- **Drift along:** a new step shows the stream from the wheel. South of it the water runs ahead, north of it the water falls behind.
- **The bathtub drain** gets its own step instead of a pitfall: the wheel goes around and always points the same way.
- **Challenges:** "every wheel clockwise at 1 rad/s, no spreading" gets the condition that every drop flows straight, because (y, −x) was not the only answer. In the stream, the wheel should turn clockwise at 0.25 rad/s, because the story shows 0.5.
- **Theory examples:** three of our own. The spec's are worked examples in a textbook.

**Green's theorem**
- **Question:** without the coordinates. They come in step 1.
- **Guess:** a lap around a circle twice as wide gives 4 times as much, so the total grows like the area.
- **The tower:** the point that the triangles are measured from can be moved, also outside the field. Then some triangles count negative, and the sum stays 18.5.
- **The planimeter** is a working drawing. Its reading is worked out from the motion of the wheel. After the full lap it is the area.
- **Challenges:** the walk that gives −18.5 took one click. In its place, the total should be 0 around real ground (a figure eight).
- **Theory examples:** a triangle away from the tower, a running track, and a field with curl 7. The bathtub drain stays as a pitfall, and the oval gets one sentence.

**Shared:** `components/field/` and `lib/field.ts` hold the arrows, routes, wheel and exact totals. Nothing moves on its own for ever: leaves, wheels and dye follow a time slider. Slope fields links to vector fields, and no page is "coming soon" any more.

---

## Why this phase, and what it builds on

The live **gradient** page (Phase 5) already covers:
- partial derivatives as slopes of two cuts;
- the slope in any direction as ∇h · u. This is the directional derivative, though the page doesn't use that name;
- the gradient as the steepest way up, at right angles to the contour lines;
- the steepest path.

It proves these facts only for its own hills, because no page teaches the chain rule (noted in the 5c review). **Gradient descent** walks downhill but never asks what kinds of flat spots exist.

Phase 6 starts from there. It covers:
- what "the derivative" of a surface is: the tangent plane;
- the chain rule, which also proves the gradient page's facts for every smooth function;
- summits, valleys and passes;
- the highest point on a path (Lagrange);
- volume by slices;
- arrow fields, with the work they do, and their spreading and spinning;
- Green's theorem.

## The pages: what changed from the outline

The curriculum outline listed: directional derivative, tangent plane, Lagrange multipliers, double integrals, vector fields, divergence and curl, Green's theorem.

| Outline | Spec | Why |
|---|---|---|
| Directional derivative | **Dropped as a page.** The name and the formula D_u h = ∇h · u go into the chain rule page's Theory | The gradient page already teaches it in full (steps 5 and 6). A second page would repeat it. |
| Tangent plane | **Kept**, first new page | It is the two-variable derivative: zoom in and the surface goes flat. |
| — | **Chain rule along a path: added** | Missing so far. It proves the gradient page's three facts for all smooth functions, and the Lagrange page needs it. |
| — | **Summits, valleys and passes: added** | The gradient and gradient descent pages both warn that a gradient of 0 can be a pass. No page shows how to tell them apart. |
| Lagrange multipliers | **Kept** | |
| Double integrals | **Kept** | |
| Vector fields | **Kept, with work along a path** (line integrals and path independence) | A field alone has no question to answer. "Does the route matter?" does. |
| Divergence and curl | **Kept** | |
| Green's theorem | **Kept**, last page | |

That makes **8 new pages**. Considered and left out: triple integrals, surface integrals, Stokes' and Gauss's theorems in 3D, and change of variables (Jacobians). They need real 3D surfaces with flow through them, which SVG does poorly. They are named in Theory only (see "Where Phase 6 stops").

## Level and order

There is a new level, **"Multivariable Calculus"**, placed between Probability & Statistics and Advanced. The **gradient page moves into it as page 1**. Its address `/concepts/gradient` doesn't change, only where it is listed. Gradient descent stays in Advanced as its last page, so it is listed after the page it depends on. Advanced is left with complex numbers, Euler's formula, Fourier, slope fields and gradient descent. This needs a new entry in `LEVELS`. *(Decision 2.)*

## Delivery

Three PRs. Each starts from current main, uses a branch name that says what it does, and posts a build plan first. The reviewer reviews each PR, including the engagement review.

- **PR 6a** (`multivariable-a-tangent-chain-critical`): Part A (framework, the new level, the gradient move), then tangent plane, chain rule, and summits, valleys and passes.
- **PR 6b** (`multivariable-b-lagrange-double-integrals`): Lagrange multipliers and double integrals.
- **PR 6c** (`multivariable-c-fields-green`): the vector field renderer, then vector fields and work, divergence and curl, and Green's theorem. It ticks Phase 6 in `CLAUDE.md` and the README.

## Where Phase 6 stops and later phases start

| Phase 6 | Later |
|---|---|
| Tangent plane as the first-order approximation | **Phase 9:** Taylor polynomials and series. Second-order terms appear in Phase 6 only as the curvature behind the test for flat spots. |
| The test for flat spots with f_xx f_yy − f_xy² | **Phase 7:** eigenvalues of the Hessian, linked from the eigenvectors page. **Phase 10:** convexity and Newton's method. |
| Lagrange with one equality constraint in two variables | **Phase 10:** inequality constraints (KKT), linear programming |
| Double integrals over rectangles and simple regions, slices both ways | Polar coordinates and Jacobians: one Theory paragraph only. Triple integrals: out of scope. |
| Vector fields in the plane: work, path independence, divergence, curl, Green | 3D curl, Stokes and Gauss: named in Theory, not built |
| Derivatives of eˣ and ln x | Still not covered by any page (noted in Phase F). Not added here. |

## Part A: Framework (PR 6a, plus the vector field part in 6c)

1. **Shared surface renderer (SVG, no WebGL).**
   - It generalizes the gradient page's layered hill into `Surface3D`. That component draws a mesh of z = f(x, y) back to front, using the existing `project3d.ts`.
   - It also draws contour lines (marching squares), a cutting plane, a tangent plane patch, and boxes on grid squares for 2D Riemann sums.
   - The gradient page is moved onto it only if that changes nothing it shows. Otherwise it keeps its own code.
   - Budget: about 40 × 40 cells at most, with the same speed check as 5c (4× slower processor, median frame time).
2. **Vector field renderer (PR 6c).** It generalizes the slope-field arrows: arrows with length, flow lines, a path with its F · dr shading, and small paddle wheels.
3. **Exact helpers:**
   - Polygon area and the work along a polygon, both exact on the half grid.
   - Results with π and √2 in them, shown as text: for example "36√2 π ≈ 159.9".
   - Nothing new in `fmt`.
4. **Registry:** the new level, the eight slugs, the gradient move, and the links in the table below. Slugs from 6b and 6c show as "coming soon" until they exist.
5. **No new dependencies and no new palette colors.** Every notice, label and aria-label must be true in every animation frame, checked frame by frame as in 5c and Fa.

## Concept list and links

| Level | Order | Slug | Title | Prerequisites | Next | PR |
|---|---|---|---|---|---|---|
| multivariable | **1** (moved) | `gradient` | (unchanged) | (unchanged) | + `tangent-plane`, `chain-rule` | 6a |
| multivariable | 2 | `tangent-plane` | Tangent planes: flat up close | `gradient`, `derivative` | `chain-rule`, `critical-points` | 6a |
| multivariable | 3 | `chain-rule` | The chain rule: height along a path | `tangent-plane`, `dot-product` | `lagrange-multipliers`, `vector-fields` | 6a |
| multivariable | 4 | `critical-points` | Summits, valleys and passes | `gradient`, `quadratics` | `lagrange-multipliers`, `eigenvectors` | 6a |
| multivariable | 5 | `lagrange-multipliers` | Lagrange multipliers: the highest point on a trail | `chain-rule`, `critical-points` | `double-integrals` | 6b |
| multivariable | 6 | `double-integrals` | Double integrals: volume by slices | `integral-as-area`, `fundamental-theorem`, `gradient` | `greens-theorem` | 6b |
| multivariable | 7 | `vector-fields` | Vector fields: does the route matter? | `vectors`, `dot-product`, `gradient`, `slope-fields` | `divergence-curl` | 6c |
| multivariable | 8 | `divergence-curl` | Divergence and curl: spreading and spinning | `vector-fields` | `greens-theorem` | 6c |
| multivariable | 9 | `greens-theorem` | Green's theorem: the area from a walk around it | `divergence-curl`, `double-integrals` | — | 6c |
| advanced | 6 → **5** | `gradient-descent` | (unchanged) | (unchanged) | + `critical-points` | 6a |

Other back-links:
- `slope-fields` → `vector-fields` (6c).
- `integral-as-area` → `double-integrals` (6b).
- `eigenvectors` → `critical-points` (6a).
- The gradient page's "why" gets one sentence: the proof for every smooth function is on the chain rule page (6a).

---

## Part B1: "Tangent planes: flat up close" (PR 6a)

**Question:** "A garden is 10 m by 5 m. You make it 0.2 m longer and 0.3 m wider. Estimate in your head how much area you gain."
**Answer:** about 4 m², from two strips: 5 · 0.2 + 10 · 0.3 = 4. The exact gain is 4.06 m², and the extra 0.06 is the corner, 0.2 · 0.3.

**Steps**
1. *Area as a landscape.* Every garden (x, y) gets the height z = xy. The garden is the point (10, 5) at height 50.
2. *Two slopes.* One more meter of length adds a strip 5 m wide, so ∂z/∂x = y = 5. One more meter of width adds 10, so ∂z/∂y = x = 10.
3. *Guess first:* is the gain exactly the two strips, a bit more, or a bit less?
4. *The corner.* 1 + 3 = 4 m² from the strips, plus a 0.06 m² corner: 4.06.
5. *Zoom in.* Halve both changes: the strips halve (2 m²), and the corner drops to a quarter (0.015 m²). The error shrinks much faster than the step.
6. *The tangent plane.* z ≈ 50 + 5Δx + 10Δy is a flat plane that touches the surface at the point. Zoomed in far enough, the surface and the plane look the same.
7. *On the oval hill.* At (2, 1) the plane is h ≈ 6 − 4Δx − 4Δy. A step of (0.1, 0.1) gives 5.2 from the plane and 5.17 on the hill. The 0.03 is −(0.1² + 2 · 0.1²), the same leftover the gradient page found.
8. *Where it fails.* A crease (|x| + |y| at the origin) never flattens out, however far you zoom in. There is no tangent plane there.
9. *Back to the question.*

**Surprise:** step 5. Ten times closer makes the error a hundred times smaller.
**Explore:** surfaces (garden xy, oval hill, saddle x² − y², crease |x| + |y|), a point, a step (Δx, Δy) and a zoom.
**Challenges**
1. Garden at (10, 5): find a step whose plane estimate is a gain of 0 although the area changes. Example: (0.2, −0.1). The estimate is 0, and the real change is −0.02.
2. Oval hill: find the point where the plane climbs 2 per square to the east and 4 per square to the north. (−1, −1)
3. Garden: find a step whose estimate is off by exactly 0.01 m². Any Δx · Δy = 0.01, such as (0.1, 0.1).

**Theory:**
- Definition: differentiable means the error of the plane divided by the step length goes to 0. The tangent plane is z = f(a, b) + f_x(a, b)(x − a) + f_y(a, b)(y − b).
- Why (collapsed): for xy the error is exactly ΔxΔy, and |ΔxΔy| ≤ (Δx² + Δy²)/2, so error / step → 0.
- Examples:
  - A can: the radius grows 1% and the height shrinks 1%. The estimate is +1%, and the exact change is +0.9899%.
  - The hill at (2, 1).
  - A plane through three heights.
- Pitfalls:
  - Partial derivatives can exist where there is no tangent plane: xy/(x² + y²) with value 0 at the origin.
  - The plane is good near the point, not far from it.
  - Δx and Δy must be small together.

## Part B2: "The chain rule: height along a path" (PR 6a)

**Question:** "You walk once around the summit of the oval hill, always staying 20 m from the top. Do you stay at the same height?"
**Answer:** no. Using the hill and units of the gradient page, a circle of radius 2 squares goes from 8 m (due east and west) to 4 m (due north and south), up and down twice per lap. Walking counterclockwise, you climb fastest in the northwest and the southeast, at 2 m per square.

**Steps**
1. *A path is a moving point:* (x(t), y(t)) = (2 cos t, 2 sin t).
2. *Height along the path, as a graph of t:* 8 − 4 sin² t.
3. *Guess first:* level all the way, up and down once, or up and down twice?
4. *Twice.* The hill is narrower north–south, so the circle reaches lower ground there.
5. *A small step.* Moving by (dx, dy) changes the height by about h_x dx + h_y dy. That is the tangent plane from the previous page.
6. *The chain rule:* dh/dt = ∇h · (x′, y′), the gradient dotted with your velocity.
7. *Along a contour line* the height doesn't change, so ∇h · velocity = 0. The gradient is at right angles to every contour, for every smooth hill, not just these two.
8. *Walk twice as fast,* and the height changes twice as fast. On the round hill the same circle is perfectly level.
9. *Back to the question.*

**Surprise:** steps 4 and 7. The fastest climbs are at the diagonals, not where the height is highest or lowest.
**Explore:** hill (oval or round), path (circle of radius r around the summit, or a straight line through a point in a direction), speed, a time slider.
**Challenges**
1. Find the circle around the summit whose height changes by exactly 1 m over a lap. (r = 1, since the range is r²)
2. On the circle of radius 2, walking counterclockwise, stop where you climb fastest. (135° or 315°)
3. Find a circle on which the fastest climb is exactly 1.5 m per square. (r = 1.5, since the fastest climb is r)

**Theory:**
- Statement: d/dt f(x(t), y(t)) = f_x x′ + f_y y′.
- The directional derivative D_u f = ∇f · u, as a special case: a straight path.
- Why (collapsed): from differentiability (B1), the error term divided by dt goes to 0. Then the gradient page's three facts follow for every differentiable function.
- Examples:
  - The circle walk.
  - A car driving through a temperature map.
  - The slope of a contour line, dy/dx = −f_x / f_y.
- Pitfalls:
  - The rate is |∇h| · speed only when you walk along the gradient.
  - Keep track of units: per second against per square.
  - The rule needs f to be differentiable, not just to have partial derivatives.

## Part B3: "Summits, valleys and passes" (PR 6a)

**Question:** "From a flat spot, the ground rises whether you walk due east, west, north or south. Must the flat spot be the bottom of a valley?"
**Answer:** no. On z = x² + 3xy + y², the ground rises along both axes but falls toward the northwest and the southeast (z = −x² along y = −x). The spot is a pass.

**Steps**
1. *Flat spots:* ∇f = 0, the places gradient descent can stop.
2. *Three shapes:* a bowl x² + y², a dome −x² − y², and a pass x² − y².
3. *Their maps:* closed rings for a bowl or a dome, crossing lines through a pass.
4. *Guess first:* the ground rises along all four compass directions. Bowl, pass, or can't tell?
5. *Turn the cut around.* The bend of the cut in direction θ is 2 + 3 sin 2θ. It is negative only in a narrow band around the northwest (about 111° to 159°) and the opposite band around the southeast.
6. *The test:* D = f_xx f_yy − f_xy². Here 2 · 2 − 3² = −5 < 0, so it is a pass.
7. *Slide the mixed term* in x² + bxy + y² from 0 to 3. At b = 2 it becomes (x + y)², a trough with a flat floor (D = 0). Beyond 2 it is a pass.
8. *A real landscape:* x³ − 3x + y² has a valley at (1, 0), height −2, and a pass at (−1, 0), height 2.
9. *Back to the question.*

**Surprise:** step 4's answer, and the flip at b = 2.
**Explore:** ax² + bxy + cy² with whole-number sliders, plus preset landscapes. A cut through the point in any direction, the map, and D.
**Challenges**
1. With b = 3, choose a and c so that (0, 0) is a valley bottom. (4ac > 9 with a, c > 0, for example a = c = 2)
2. Make a flat-bottomed trough: D = 0, but not all coefficients 0.
3. On x³ − 3x + y², find the pass. (−1, 0)

**Theory:**
- Definitions: critical point; local maximum, minimum, saddle.
- The second derivative test, including the case D = 0 that it can't decide.
- Why (collapsed): complete the square, ax² + bxy + cy² = a(x + by/(2a))² + (4ac − b²)y²/(4a). Then state that near a critical point a smooth f looks like its quadratic part.
- Examples: x³ − 3x + y²; a rectangular box; checking the endpoints of a region.
- Pitfalls:
  - Checking only along the axes.
  - D = 0 decides nothing: x⁴ + y⁴ is a bowl, x⁴ − y⁴ a pass.
  - A local minimum need not be the lowest point.
- Link: the eigenvectors page, for the two main bending directions.

## Part B4: "Lagrange multipliers: the highest point on a trail" (PR 6b)

**Question:** "A straight trail crosses the oval hill. Is the highest point of the trail the point that comes closest to the summit?"
**Answer:** no. On the trail x + y = 3, the closest point (1.5, 1.5) is 5.25 m up, but the highest point is (2, 1) at 6 m. There the trail just touches the 6 m contour line, and the gradient (−4, −4) is at right angles to the trail.

**Steps**
1. *The trail on the map,* and its height as a graph along it.
2. *Up, then down,* with one top.
3. *Guess first:* is the top at the closest point, before it, or after it?
4. *(2, 1), not (1.5, 1.5).*
5. *Touching, not crossing.* Where the trail crosses a contour line, it still goes up on one side. At the top it only touches one.
6. *Two arrows in line:* ∇h = λ ∇g, with g = x + y.
7. *Solve it:* (−2x, −4y) = λ(1, 1) gives x = 2y, so (2, 1) and λ = −4.
8. *What λ means.* For the trail x + y = c, the top is 12 − 2c²/3, and its change at c = 3 is −4 = λ. Moving the trail out by a small ε lowers its top by about 4ε.
9. *Back to the question.*

**Surprise:** step 4, and λ as a price in step 8.
**Explore:** the trail ax + by = c (direction and offset), or a circle; the hill; the contour that touches it.
**Challenges**
1. Move the trail x + y = c so that its top is exactly 10.5 m. (c = ±1.5)
2. Turn the trail so that its top is also its closest point to the summit. (any trail parallel to an axis)
3. On a circle around the summit, find the highest point. (due east or due west)

**Theory:**
- The method, with one constraint.
- Why (collapsed): along the constraint, f′ = ∇f · T = 0 at a top, and ∇g · T = 0 always. In the plane, two arrows that are both at right angles to T point along the same line.
- λ as the rate at which the best value changes with c.
- Examples: the largest rectangle with perimeter 20 (5 × 5); the closest point on a line; a can of fixed volume with the least metal (height = diameter).
- Pitfalls:
  - The method finds candidates: tops, bottoms and neither.
  - Points where ∇g = 0.
  - λ can be negative.

## Part B5: "Double integrals: volume by slices" (PR 6b)

**Question:** "Put a can around the oval hill: the same oval base, and as tall as the summit. What fraction of the can is filled by the hill?"
**Answer:** exactly half. The hill holds 36√2 π ≈ 159.9 (squares² · m), and the can 72√2 π.

**Steps**
1. *Columns.* Put a box on every grid square, as tall as the hill at its center. It is a 2D version of the integral page's rectangles.
2. *Finer grids* close in on one number.
3. *Slices.* Fix y, and the cut is an area under a parabola, (4/3)(12 − 2y²)^{3/2}.
4. *Stack the slices:* ∫ A(y) dy.
5. *Guess first:* a third (like a cone), a half, or two thirds?
6. *Horizontal slices.* At height z the slice is an oval whose area falls in a straight line, from the base to 0 at the top. Stacking a straight-line profile gives half of the can.
7. *Either order.* On a rectangle, ∬ xy over [0, 2] × [0, 3] = 9, slicing either way.
8. *More than volume:* the average height is the volume divided by the area. For the hill that is 6 m, half the summit.
9. *Back to the question.*

**Surprise:** exactly half, against a third for a cone.
**Explore:** surfaces (oval hill, round hill, a tent, xy on a rectangle), the grid size of the column sum, the slice direction, and slice or column mode.
**Challenges**
1. The smallest grid at which the column sum of the round hill is within 1% of the true volume. (Found by the build plan's brute force.)
2. The average height of xy over [0, 2] × [0, 3]. (1.5)
3. Any shape whose slices give exactly a third of its can. (the tent or pyramid preset)

**Theory:**
- Definition as a limit of sums.
- Iterated integrals in both orders (Fubini, for continuous f on a rectangle).
- Regions bounded by two curves.
- One paragraph on polar coordinates (dA = r dr dθ, stated).
- Why (collapsed): Cavalieri's principle, and the half for this paraboloid.
- Examples: xy over a rectangle; a triangle in both orders; average temperature.
- Pitfalls:
  - The inner limits may depend on the outer variable.
  - The order changes the limits, not the answer.
  - Area against volume.

## Part B6: "Vector fields: does the route matter?" (PR 6c)

**Question:** "Two boats cross a whirlpool from one side to the other, one around the north half, one around the south half. The current has the same speed along both. Does it help both boats equally?"
**Answer:** no. In the whirlpool (−y, x), from (1, 0) to (−1, 0), the current does work +π on the north route and −π on the south route. The straight route through the middle gets 0.

**Steps**
1. *An arrow at every point.* Slope fields gave only directions. Now each arrow has a length too. The gradient is one example.
2. *Flow lines:* a leaf follows the arrows.
3. *Work along a path:* add up F · dr, the dot product along the way.
4. *Guess first:* same work on both routes, more on the north route, or more on the south?
5. *π, 0, −π.*
6. *Fields that come from a hill.* If F = ∇h, the work is h(end) − h(start), whatever the route.
7. *A loop.* On a hill a closed walk gives 0. In the whirlpool it gives 2π, so no hill has these arrows.
8. *A bent route* through a corner (a, b) gets work 2b in the whirlpool. Only the height of the corner matters.
9. *Back to the question.*

**Surprise:** steps 5 and 7.
**Explore:** fields (whirlpool, a hill's gradient, shear, source), routes (north arc, south arc, straight, bent through a draggable corner), and the running total of the work.
**Challenges**
1. Whirlpool: bend the route so that the work is exactly 3. (b = 1.5)
2. Whirlpool: bend it so that the work is exactly 0. (b = 0)
3. Hill field: start from a place from which walking to the summit gains exactly 6.

**Theory:**
- The line integral ∫ F · dr.
- The fundamental theorem for gradient fields.
- Path independence ⇔ 0 around every loop.
- Why (collapsed): the chain rule turns ∇h · r′ into (h ∘ r)′.
- Examples: gravity near the ground; the whirlpool loop; work along a polygon.
- Pitfalls:
  - Direction matters: going backward flips the sign.
  - Arrows that look tidy can still fail to be a gradient.
  - Work is not the length of the route.

## Part B7: "Divergence and curl: spreading and spinning" (PR 6c)

**Question:** "A river flows straight downstream, fastest in the middle and slower near the banks. A tiny paddle wheel floats off-center. Does it spin, even though every drop of water flows straight?"
**Answer:** yes. In the flow (1 − y², 0), the curl is 2y, so the wheel turns counterclockwise north of the middle and clockwise south of it, at the rate y (half the curl). In the middle it doesn't turn.

**Steps**
1. *Two things a flow can do near a point:* spread out or spin.
2. *Divergence:* the net outflow from a tiny box, per area, ∂P/∂x + ∂Q/∂y. The source (x, y) has divergence 2.
3. *A patch of dye* grows in area at the rate of the divergence.
4. *The river:* divergence 0. Water is neither made nor lost.
5. *Guess first:* does the wheel spin? Clockwise, counterclockwise, or not at all?
6. *Curl:* circulation around a tiny box, per area, ∂Q/∂x − ∂P/∂y = 2y.
7. *The whirlpool* (−y, x) has curl 2 everywhere, so the wheel turns at rate 1 wherever you put it.
8. *Hills don't spin:* a gradient field has curl 0, because the mixed partial derivatives are equal. This ties back to the loops on the previous page.
9. *Back to the question.*

**Surprise:** step 5's answer. Also, straight flow lines can still spin a wheel.
**Explore:**
- A linear field P = ax + by, Q = cx + dy, with whole-number sliders. Its divergence is a + d (the trace), and its curl is c − b.
- Nonlinear presets.
- Wheels and dye patches you can drop anywhere.

**Challenges**
1. A linear field that is not 0 everywhere, with divergence 0 and curl 0. (for example (x, −y))
2. A field that spins every wheel clockwise at rate 1 and doesn't spread. ((y, −x))
3. In the river, put the wheel where it turns at rate 0.5. (y = 0.5)

**Theory:**
- Definitions in the plane.
- Why (collapsed): the flux out of a small square, from the difference across opposite sides; the circulation in the same way.
- A note: in 3D the curl is an arrow (not built).
- Examples: the source; the whirlpool; curl(∇h) = 0.
- Pitfalls:
  - Curved flow lines don't mean curl. The vortex (−y, x)/(x² + y²) has curl 0 away from its center.
  - Straight flow lines don't mean no curl.
  - Divergence is not speed.

## Part B8: "Green's theorem: the area from a walk around it" (PR 6c)

**Question:** "A surveyor walks once around a five-sided field and notes only its corners: (0, 0), (4, 0), (5, 3), (2, 5) and (0, 3), in squares of 10 m. Can she find its area without ever going inside?"
**Answer:** yes, 18.5 squares (1850 m²), from the corners alone.

**Steps**
1. *Circulation around a big loop.*
2. *Tile the inside with small squares.* Each inner edge is walked twice, once each way, so it cancels.
3. *So the walk around the edge = the sum of the small circulations = ∬ curl.*
4. *Guess first:* can a walk around the edge tell the area?
5. *Choose a field with curl 1,* such as (−y, x)/2. Its circulation is the area.
6. *Straight sides.* Each side adds (x₁y₂ − x₂y₁)/2: the shoelace formula, a fan of triangles from the origin.
7. *18.5.*
8. *A machine that does it:* the planimeter traces the boundary of a shape and reads off its area.
9. *Back to the question.*

**Surprise:** the inside is never visited, and the inner edges cancel.
**Explore:** a polygon with draggable corners on the half grid, the direction of the walk, the field ((−y, x)/2, (0, x), (−y, 0), or the whirlpool), the tiles, and the circulation next to ∬ curl.
**Challenges**
1. Drag the corners so that the area is exactly 20.
2. Make the walk give −18.5. (walk clockwise)
3. Find another field from the list that also measures area. (any one with curl 1)

**Theory:**
- Statement: ∮ P dx + Q dy = ∬ (Q_x − P_y) dA, counterclockwise.
- Why (collapsed): for a rectangle, by the fundamental theorem on opposite sides, then gluing.
- Examples:
  - The oval hill's base from its boundary, πab = 6√2 π, which matches the double integrals page.
  - The shoelace formula.
  - The vortex loop, where the theorem's conditions fail at the center.
- Pitfalls: the orientation; holes (the inner boundary is walked clockwise); the field must be smooth everywhere inside.

---

## Part D: Values the math check must contain

- **Garden:**
  - 10.2 · 5.3 − 50 = 4.06, and the estimate is 4.
  - 10.2 · 4.9 − 50 = −0.02 against the estimate 0.
  - The half step: estimate 2, corner 0.015.
- **Oval hill** h = 12 − x² − 2y²:
  - The plane at (2, 1) gives 5.2, the hill 5.17 at (2.1, 1.1).
  - The plane climbs (2, 4) at (−1, −1).
  - The can: 1.01² · 0.99 − 1 = 0.009899.
- **Circle walk** (r = 2): heights 8, 6, 4, 6, 8, 6, 4, 6 at every 45°. The climb is 0, −2, 0, +2, … per square, the fastest +2 at 135° and 315°. The range is r², and the fastest climb is r.
- **Passes:**
  - D = 4 − 9 = −5.
  - The bend 2 + 3 sin 2θ.
  - x³ − 3x + y²: −2 at (1, 0), 2 at (−1, 0).
- **Lagrange:** h(1.5, 1.5) = 5.25 and h(2, 1) = 6; λ = −4; the top of trail c is 12 − 2c²/3, which is 10.5 at c = 1.5.
- **Volume:**
  - The hill is 36√2 π ≈ 159.94, the can 72√2 π, the ratio 1/2.
  - The base is 6√2 π ≈ 26.66, and the average height 6.
  - ∬ xy over [0, 2] × [0, 3] = 9.
- **Work:**
  - The whirlpool gives π, −π and 0 on the three routes, 2π around the loop, and 2b along a bent route.
  - The pentagon's area is 18.5.

## Out of scope for Phase 6

Triple integrals, surface integrals, Stokes and Gauss in 3D, Jacobians beyond one stated paragraph, Taylor series (Phase 9), constrained optimization with inequalities (Phase 10), WebGL or any new package, and copying any book's examples.

## Verification (each PR)

The same as Phase 5 and F:
- lint and build;
- a math script run against the pages' own code, with every value in Part D;
- six browser setups plus touch on each new page;
- label overlaps;
- frame-by-frame notices;
- bundles;
- speed with a 4× slower processor (median frame under about 20 ms while a surface turns);
- a smoke run on all pages.

6a also checks the new level in `/learn`, the gradient move, and the changed links.
**Can't be checked here:** a real iPhone, a real trackpad, screen readers.

## Acceptance criteria

- Eight new pages in the one-scroll format. Each has a concrete question without a formula, a guess step, a surprise, three challenges that the starting state doesn't solve, and Theory with an answer, a definition, a collapsed "why", three examples, pitfalls and check-yourself questions.
- The new level lists 9 pages, with the gradient page first. Advanced lists 5. Links are as in the table above.
- Every number is exact or marked ≈ in every frame. No book text is copied.
- Phase 6 is ticked in `CLAUDE.md` and the README in 6c.

## Decisions for the project owner

1. **The eight pages:** tangent planes, chain rule, summits/valleys/passes, Lagrange multipliers, double integrals, vector fields with work, divergence and curl, Green's theorem. There is no separate directional-derivative page, because the gradient page already teaches it. *Recommended: yes.*
2. **A new level, "Multivariable Calculus",** before Advanced, with the gradient page moved into it as page 1 (its address doesn't change). *Recommended: yes.* The alternative is to keep everything in Advanced, which would grow to 14 pages.
3. **3D stays in SVG,** with no WebGL and no new packages, using the hill renderer from 5c made shared. *Recommended: yes.*
4. **Three PRs (6a, 6b, 6c),** each with a build plan first. *Recommended: yes.*
5. **Leave the 3D theorems out** (triple and surface integrals, Stokes, Gauss) and name them in Theory only. *Recommended: yes.*
