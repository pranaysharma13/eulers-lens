# Phase R, Stage 2: Deepening foundations, algebra and trigonometry

Status: **APPROVED by the project owner on 2027-01-01, as written (all five decisions as recommended).** Each PR posts a build plan first, and no code is written before that plan is approved.
Base: main `0b49bb4` (PR 29 merged, calculus part of Phase R done). The three levels have 12 live pages:
- foundations (4): negative numbers, fractions, coordinate plane, functions;
- algebra (5): solving equations, slope, parabolas, exponential growth, logarithms;
- geometry & trig (3): Pythagorean theorem, unit circle, sine waves.

Sources:
- private reading notes on algebra, geometry and trigonometry textbooks, used to check definitions, scope and topic order;
- the 12 live pages, read in full on main: story, Explore challenges and Theory. Every "the page lacks" below was checked against the page's own `steps.tsx` and `theory.tsx`, not a word search.

Rules kept from the plan and the calculus spec:
- The books are private references. Every example below is our own or generic, and was checked against the **Avoid** lists in the chunk notes.
- Every number was worked out again in Python (sympy), not taken from the notes.
- Where one of our live examples matches a book, this spec replaces it (the only one found is in 2.7).
- **Lessons from the calculus build plans,** applied here: each opening question was checked to have exactly one right answer and not to give it away, no claim about a graph is made without computing it, and two ideas I first picked turned out to be book examples and were dropped (the rope round the Earth, and the circle regions 1, 2, 4, 8, 16, 31). Build plans should still re-check each one.

## Changes made while building PR A1

The build plan for PR A1 (the foundations pages; ratios and percentages) was approved on 2027-01-01 with these changes to the spec below. Where the two differ, this list is right.

- **Functions, aside:** the machine that comes home after three rounds is −1/(x + 1), "add 1, flip, change the sign": 1 → −1/2 → −2 → 1. It works for every x except 0 and −1.
- **Functions, practice:** |x|/x replaces x · |x| as the odd function.
- **Fractions, method:** the repeating decimal is 0.216216… = 8/37. The sequences page (A3) should use this number too.
- **Ratios, question:** it asks for square kilometers, so that "2 km by 1.5 km" is not a second right answer.
- **Ratios, one picture for both halves:** a sheet of 100 squares copied at 120% has 12 × 12 = 144 squares. So percentages are factors too, and areas scale twice there as well.
- **Ratios, example:** a bill of $54 with 8% tax in it ($50 before tax) replaces the $60 sale price, which is a step of the story.
- **Negative numbers, pitfall:** going from 2 < 3 to −2 < −3 replaces "−5 is bigger than −2". The thirds are in the practice.
- **Negative numbers, practice:** the numbers that are twice as far from −4 as from 2 (0 and 8) replace the account read backward, which is the page's own question.
- **Coordinate plane:** the balance point of a triangle is found in the practice. The aside shows where the rule stops: with a fourth corner marked on a side, the average of the corners moves and the balance point doesn't.
- **Coordinate plane, practice:** the shortest walk from a tent to a river and on to a tree replaces "2/5 of the way".
- **Three examples and four pitfalls at most:** "3/8 as a percentage" moved from fractions to the ratios page. "Undoing 2x + 1" moved to Going deeper on the functions page, and the pitfall about rejecting x² made room there, because step 5 of the story covers it.
- **Links to pages that don't exist yet** are only at the bottom of a page, where they say "coming soon". Sentences that link to a page come with that page. So does "Moving and stretching graphs" as a prerequisite of parabolas and sine waves (A2).

## Changes made while building PR A2

The build plan for PR A2 (solving equations, slope and parabolas; moving and stretching graphs; inequalities) was approved on 2027-01-01 with these changes to the spec below. Where the two differ, this list is right.

- **Moving graphs, question:** it gives three of yesterday's temperatures and asks about 9 am today, so that readers have to look back 2 hours and meet the surprising minus. The answer is still 15 °C.
- **Moving graphs, step 8** is called "You will meet these moves again", because parabolas and sine waves come later in the new order.
- **Moving graphs, challenge 2** accepts every graph that fits: −2|x − 1| + 4 and −|2(x − 1)| + 4 are the same V. Theory says why two moves can give one picture.
- **Inequalities, the guess and the trap** use the question itself: dividing x > x² by x gives 1 > x, and that lets in every negative number. Flipping the sign is a step of its own, without a guess, because the page on negative numbers already teaches it.
- **Inequalities, example:** a museum membership ($48, then $5 a visit, against $14 a visit) replaces the gym. It pays off from the 6th visit.
- **Inequalities, aside:** the half planes are x + 3y ≤ 9 and 2x + y ≤ 8.
- **Inequalities, next page:** limits as well as polynomials, because "within r of a" is how a limit is made precise, and polynomials don't exist yet.
- **Solving equations, aside:** x² = 12x − 11, with the solutions 1 and 11, replaces 2ˣ = x², which moves to the page on exponential growth (A3).
- **Solving equations, Theory** shows strangers in two lines (x = 3 and x² = 9). √(x + 6) = x is a method in Going deeper.
- **Slope, methods:** reading the slope from 3x + 2y = 6, and the distance from a point to a line. Where two lines cross is part of the second one.
- **Slope, practice:** a right angle found from slopes, and the lines through one point, replace two ideas that the page already had.
- **Parabolas, example:** 2x² − 10x + 8, with the vertex (2.5, −4.5) and the roots 1 and 4. The vertex of 2x² − 12x + 10 is at −8, which Explore can't show.
- **Parabolas, Going deeper:** the sum and the product of the roots are a method there instead of Theory. The practice has a rope of 28 m and an equation read out over a bad phone line.

## Changes made while building PR A3

The build plan for PR A3 (exponential growth and logarithms; polynomials; sequences and sums) was approved on 2027-01-02 with these changes to the spec below. Where the two differ, this list is right.

- **Polynomials, question:** the roots are −2, 1 and 5, and the curve passes through (0, 5). At x = 3 the height is −10.
- **Polynomials, the guess:** what the curve does where two roots meet. The sign between two roots is already on the page about inequalities.
- **Polynomials, the level line** is on x³ + 3x². A level meets it exactly twice at 0 and at 4, and the challenge asks for the one that isn't 0.
- **Polynomials, example:** the remainder of x³ − 3x + 7 divided by x − 2. It is still 9.
- **Exponential growth, aside:** 2ˣ = x² and its third answer, ≈ −0.7667. The rule of 72 is a method, in place of "percentages multiply", which the page already has twice.
- **Exponential growth, method:** the factor and the start from two readings, 180 after 2 weeks and 405 after 4 (1.5 and 80).
- **Exponential growth, practice:** the views of a video, 1% a day, tinted glass, and 2¹⁰⁰ against 3⁶⁰.
- **Logarithms, method:** the unknown in two exponents (100 · 1.5ᵗ = 900 · 1.2ᵗ) replaces 3ˣ = 20, because the page already solves 1.05ᵗ = 2.
- **Logarithms, practice:** the first digit of 3⁵⁰ replaces its number of digits. The broken proof uses 0.9 and is only in the practice, so the page has four pitfalls.
- **Logarithms, story:** in the steps with the slide rule, the notice no longer says "starts at the left" while the ruler is moving.
- **Sequences, examples:** saving $100 every year at 5%, and 0.216216… = 8/37.
- **Sequences, aside:** cubes add up to a square. The odd numbers that add up to squares are a step of the story.

## 1. What this spec does

1. **Deepens the 12 live pages:** mostly Theory, pitfalls and the collapsed **Going deeper** section, which the calculus spec introduced and which was approved for "other levels in their own specs". Only the unit circle gets a new story step. Explore stays as it is unless noted.
2. **Adds 7 new pages for the biggest gaps:** ratios and percentages; moving and stretching graphs; inequalities; polynomials; sequences and sums; the law of sines; circles.
3. **Replaces one book-matching example** (parabolas, 2.7).

Not added, on purpose (Part 5): two equations in two unknowns (the Phase 7 systems page), conics, 3D and the cross product (Phase 7 list), sets and Venn diagrams (the probability level's spec), inverse trig as a page (it becomes a Theory paragraph and a pitfall on the unit circle).

## 2. Level order after this spec

URLs of live pages don't change, only their place in the list.

| Level | Order | Slug | Title | New? | PR |
|---|---|---|---|---|---|
| Foundations | 1 | `negative-numbers` | (unchanged) | | A1 |
| | 2 | `fractions` | (unchanged) | | A1 |
| | 3 | `ratios-and-percentages` | Ratios and percentages: comparing by multiplying | new | A1 |
| | 4 | `coordinate-plane` | (unchanged; was 3) | | A1 |
| | 5 | `functions` | (unchanged; was 4) | | A1 |
| Algebra | 1 | `solving-equations` | (unchanged) | | A2 |
| | 2 | `slope` | (unchanged) | | A2 |
| | 3 | `graph-transformations` | Moving and stretching graphs | new | A2 |
| | 4 | `quadratics` | (unchanged; was 3) | | A2 |
| | 5 | `inequalities` | Inequalities: which numbers fit? | new | A2 |
| | 6 | `polynomials` | Polynomials: roots, factors and turns | new | A3 |
| | 7 | `exponential-growth` | (unchanged; was 4) | | A3 |
| | 8 | `logarithms` | (unchanged; was 5) | | A3 |
| | 9 | `sequences-and-sums` | Sequences and sums: steady steps, steady factors | new | A3 |
| Geometry & trig | 1 | `pythagorean-theorem` | (unchanged) | | A4 |
| | 2 | `unit-circle` | (unchanged) | | A4 |
| | 3 | `law-of-sines` | Any triangle: the law of sines | new | A4 |
| | 4 | `circles` | Circles: π, arcs and the angles on a chord | new | A4 |
| | 5 | `sine-waves` | (unchanged; was 3) | | A4 |

**Prerequisites and links of the new pages**

| Slug | Prerequisites | Next |
|---|---|---|
| `ratios-and-percentages` | `fractions` | `coordinate-plane`, `slope`, `exponential-growth` |
| `graph-transformations` | `functions`, `slope` | `quadratics`, `sine-waves`, `inequalities` |
| `inequalities` | `solving-equations`, `quadratics` | `polynomials` |
| `polynomials` | `quadratics`, `inequalities` | `derivative-rules`, `maxima-minima` |
| `sequences-and-sums` | `exponential-growth` | `integral-as-area`, `fundamental-theorem` |
| `law-of-sines` | `unit-circle`, `pythagorean-theorem` | `circles`, `vectors` |
| `circles` | `unit-circle` | `sine-waves`, `integral-as-area` |

**Back-links on live pages** (meta only, plus one sentence where noted):
- `negative-numbers` → `inequalities` (the half turn flips the order, 2.1).
- `fractions` → `ratios-and-percentages`.
- `functions` → `graph-transformations`; its answer step keeps its text.
- `quadratics` gains the prerequisite `graph-transformations` and links to `inequalities` and `polynomials`. Steps 2–3 ("Stretch, squash and flip", "Slide the turning point") add one sentence: "the same moves work for every graph".
- `sine-waves` gains the prerequisite `graph-transformations`.
- `solving-equations` → `inequalities`. `exponential-growth` → `sequences-and-sums`. `pythagorean-theorem` → `law-of-sines`. `unit-circle` → `law-of-sines`, `circles`.

## 3. Delivery

Four PRs, one or two levels each. Each starts from current main, uses a branch name that says what it does, and posts a build plan first. The reviewer reviews each one, including the engagement review.

- **A1** (`foundations-deepen-ratios-percentages`): the registry for all of this spec (new orders, the seven slugs, "coming soon" titles for the slugs of A2–A4), the four foundations pages, and the ratios page. Also the pre-existing nit from the PR 29 review: on the integral page at 390 px, the label "b" touches the axis number 2.
- **A2** (`algebra-deepen-graph-moves-inequalities`): solving equations, slope, parabolas, and the pages on moving graphs and inequalities.
- **A3** (`algebra-polynomials-sequences-exp-log`): exponential growth, logarithms, and the pages on polynomials and sequences.
- **A4** (`trig-deepen-triangles-circles`): the three geometry and trig pages, and the pages on the law of sines and circles. It marks this part of Phase R as done in the README and `CLAUDE.md`.

No new dependencies and no new palette colors. Every notice, label and aria-label must be true in every animation frame (the "≈" rule), checked frame by frame as before.

---

## Part 2: Changes to the 12 live pages

### 2.1 Negative numbers (A1)

**Add**
- **Theory, order:** multiplying by a negative number reverses the order, because the half turn swaps the two sides of 0: 2 < 3, but −2 > −3. One paragraph, linked to the new inequalities page.
- **Pitfall:** "−1/2 is bigger than −1/3, because 2 is bigger than 3" is wrong the same way: −1/3 > −1/2.

**Going deeper**
- Method: distances on the line. |x − a| = r has the two answers a ± r, and |x − a| < r is the stretch between them (leads into inequalities).
- Practice: −1 + 2 − 3 + 4 − … + 100 = 50, by pairing; the sign of a product of five negative numbers; ordering −0.3, −1/3 and −0.33; an account that changes by −4 dollars a day, read backward in time.
- Aside: |x| folds the line at 0. Its graph is a V, which the page on moving graphs uses.

### 2.2 Fractions (A1)

**Add**
- **Theory, dividing:** the page adds and multiplies but never divides. "How many times does 3/4 fit into 2?" Lay pieces of 3/4 along the line: 2 ÷ 3/4 = 8/3. Dividing by a fraction is multiplying by it upside down, because a/b · b/a = 1.
- **Worked example (ours):** 6 litres fill 6 ÷ 3/4 = 8 bottles of 3/4 litre.
- **Pitfall:** splitting the bottom, 1/(2 + 3) = 1/2 + 1/3. It is never true for real numbers: 1/5 against 5/6.
- The existing pitfall "1/2 + 1/3 = 2/5" stays, with one added sentence: 2/5 does mean something, see Going deeper.

**Going deeper**
- Method: repeating decimals into fractions by shifting and subtracting. 0.272727… = 27/99 = 3/11. And back to the check question: 0.58333… = 7/12.
- Practice:
  - Is 0.999… equal to 1?
  - Is there a fraction with denominator below 10 between 5/7 and 3/4? No. The simplest one between them is 8/11.
  - 2 ÷ 3/4 as a picture.
  - A share of a share: 2/3 of the class, and 3/5 of those.
- Aside, **the wrong sum that means something:** a player makes 1 of 2 shots in the first half and 1 of 3 in the second, so 2 of 5 over the game. Adding tops and bottoms gives the pooled share, and it always lies between the two: 1/3 < 2/5 < 1/2.

### 2.3 Coordinate plane (A1)

**Add**
- **Theory:**
  - the mirror y = x swaps the two numbers. The unit circle uses it to go from 30° to 60°, and the functions page uses it to draw inverses;
  - sliding a shape adds the same two numbers to every point. This leads to moving graphs and to vectors.

**Going deeper**
- Method: testing a shape with midpoints. A four-sided shape is a parallelogram exactly when its diagonals have the same midpoint.
- Practice:
  - Three corners of a parallelogram are (0, 0), (4, 1) and (1, 3). The fourth can be (3, −2), (−3, 2) or (5, 4): three answers.
  - The balance point of a triangle is the average of its corners. For those three corners it is (5/3, 4/3).
  - Reflecting in y = x and then in the x-axis makes a quarter turn.
  - The point 2/5 of the way between two corners.
- Aside: the balance point. A cardboard triangle balances on the average of its corners.

### 2.4 Functions (A1)

**Add**
- **Theory, inverses in the mirror:** the graph of an inverse is the graph reflected in y = x, with a small picture: x² for x ≥ 0 and √x.
- **Pitfall (ours):** "a function and its inverse meet on y = x". They can meet on it: 2x + 1 and (x − 1)/2 meet at (−1, −1). But −1/x is its own inverse and never meets y = x, because x² = −1 has no real answer.
- **Worked example, a rule in pieces:** delivery costs $5 for orders under $50 and nothing from $50 on. The graph jumps at 50. Link to continuity.
- Shifts and stretches go to the new page, which this page links to.

**Going deeper**
- Method 1: finding the domain of a formula (roots, fractions).
- Method 2: finding an inverse by solving for x, then checking the mirror.
- Practice:
  - f(x) = x + 3 and g(x) = 2x: g(f(x)) = 2x + 6, and its inverse undoes the last step first, x/2 − 3;
  - the domain of 1/√(x − 2) is x > 2;
  - x·|x| is odd;
  - every function on a symmetric domain is an even part plus an odd part.
- Aside, **a machine that comes home after three rounds:** f(x) = 1 − 1/x sends 2 to 1/2, then to −1, then back to 2, and f(f(f(x))) = x for every x except 0 and 1.

### 2.5 Solving equations (A2)

**Add**
- **Theory, "Squaring lets in strangers":** squaring both sides can add solutions, because the step can't be undone (the page's own "why" argument). Example (ours): √(x + 6) = x. Squaring gives x² − x − 6 = 0, so x = 3 or x = −2. Only 3 works: √4 = 2, not −2. The stranger −2 solves the twin equation −√(x + 6) = x. So check every answer.
- **Theory:** the word *identity* for the "every number" case, such as 2(x + 1) = 2x + 2.
- **Pitfall:** throwing away the check after squaring.

**Going deeper**
- Method 1: x in the bottom. Multiply by the bottom, then check that it isn't 0. (x + 3)/(x − 1) = 2 gives x = 5. But x/(x − 2) = 2/(x − 2) gives x = 2, which makes the bottom 0, so there is no solution.
- Method 2: roots. Square, solve, check.
- Practice: four, in the same style.
- Aside, **the answer off the screen:** 2ˣ = x² has the answers 2 and 4, and a third that most people miss: x ≈ −0.7667. Drawing both graphs on a wide enough window finds it.

### 2.6 Slope (A2)

**Add**
- **Theory:**
  - slope as a rate with units. The taxi on the solving equations page costs 2 dollars per kilometre, and that is the slope of its line;
  - y = kx, a line through 0, is a direct proportion (link to ratios).

**Going deeper**
- Method 1: the distance from a point to a line, with the page's own perpendicular rule. From (5, 0) to y = 2x: the perpendicular through (5, 0) has slope −1/2 and meets the line at (1, 2), so the distance is √20 = 2√5.
- Method 2: where two lines cross. This is a pointer to the Phase 7 systems page, not a lesson.
- Practice:
  - the line through (−2, 5) parallel to 3x + 2y = 6 is y = −(3/2)x + 2;
  - that line cuts off a triangle of area 4/3 with the axes;
  - the angle of a slope;
  - three points on one line.
- Aside: a road sign's "10%" is a slope of 0.1, about 5.71°, not 10°.

### 2.7 Parabolas (A2)

**Replace** (it matches a textbook example)
- The worked example "2x² − 8x + 6" → **2x² − 12x + 10**. Vertex (3, −8), D = 144 − 80 = 64 = −4 · 2 · (−8), roots (12 ± 8)/4 = 1 and 5.

**Add**
- **Theory, the roots against the coefficients:** the sum of the roots is −b/a and their product is c/a. From the factors a(x − r)(x − s).
- **Theory, one sentence:** between its roots a parabola has the opposite sign to a, and outside them the same sign. Link to inequalities.

**Going deeper**
- Method: building a quadratic from its roots, and checking factors with the sum and product.
- Practice:
  - **Two wrong copies, one right answer (our numbers):** one person copies b wrongly and finds the roots 2 and 6. Another copies c wrongly and finds −2 and 9. The first pair keeps the product, 12, and the second keeps the sum, 7. So the equation was x² − 7x + 12, with roots 3 and 4.
  - 40 m of fence around a rectangle encloses the most, 100 m², as a 10 × 10 square. This links to `maxima-minima`.
  - Plus two more.
- Aside, **the dish:** for y = x²/4, every ray coming straight down bounces through the point (0, 1). For example, the point (4, 4) is 5 from (0, 1), and also 5 above the line y = −1.

### 2.8 Exponential growth (A3)

**Add**
- **Theory, "The number e", rewritten:** today the page says e is "a growth factor like any other", and that where it comes from is on the Euler's formula page. Replace that with where it comes from here. 100% interest a year, paid once, doubles the money. Paid in two halves, the factor is 2.25. Paid monthly, it is ≈ 2.613. Paid daily, it is ≈ 2.7146. It never passes e ≈ 2.71828. Link to the limits page's aside and to "Slopes of eˣ, ln x and sin x".
- **Theory, one line from the reading:** equal steps always multiply by the same factor. Any 10 doublings multiply by 1024, wherever you start.

**Going deeper**
- Method 1: the factor from two readings. 200 grows to 450 in two steps, so the factor is 1.5 per step.
- Method 2: many percentages in a row multiply. They don't add.
- Practice:
  - 1.01³⁶⁵ ≈ 37.78;
  - doubling every 20 minutes for 3 hours gives 2⁹ = 512 times as much;
  - with a half-life of 5 years, 2^(−2.4) ≈ 0.1895 is left after 12 years;
  - a factor of 0.8 drops below half in the 4th step: 0.8³ = 0.512 and 0.8⁴ = 0.4096.
- Aside, **the rule of 72:** at p% a year, the doubling time is about 72/p years. At 5% that gives 14.4, against the true ≈ 14.21, which the page already has.

### 2.9 Logarithms (A3)

**Add**
- **Theory, why log₂ 3 isn't a fraction:** if log₂ 3 = p/q, then 3^q = 2^p, an odd number equal to an even one. Two lines, like √2 on the fractions page.
- **Pitfall:** log(x²) = 2 log x fails for negative x. The correct rule is 2 log |x|.
- **Pitfall (our own broken proof):** "(1/2)³ < (1/2)², so 3 log(1/2) < 2 log(1/2), so 3 < 2." The broken step divides by log(1/2), which is negative, so the < should flip. This links to negative numbers and inequalities.

**Going deeper**
- Method 1: solving bˣ = c with logs: 3ˣ = 20 gives x = ln 20 / ln 3 ≈ 2.727.
- Method 2: log–log paper straightens powers. y = x³ becomes a line of slope 3, and two points give the power.
- Practice:
  - 3⁵⁰ has 24 digits (50 · log 3 ≈ 23.86);
  - log₄ 8 = 3/2;
  - which is bigger, 2³⁰ or 10⁹? 2³⁰ = 1,073,741,824;
  - the broken proof above.
- Aside, **twenty questions:** yes/no questions that halve the range find any whole number from 1 to 1,000,000 in 20 questions, because 2²⁰ = 1,048,576.

### 2.10 Pythagorean theorem (A4)

**Add**
- **Theory, making whole-number triangles:** (m² − n², 2mn, m² + n²) for whole numbers m > n. For m = 4 and n = 1 that gives 15, 8, 17. This goes with the page's first challenge.
- **Theory, in 3D:** the diagonal of a box is √(a² + b² + c²), by using the theorem twice. A 2 × 3 × 6 box has a diagonal of 7.

**Going deeper**
- Method 1: the triples formula, and why it works: (m² − n²)² + (2mn)² = (m² + n²)².
- Method 2: the box diagonal.
- Practice:
  - is 9, 40, 41 a right triangle? Yes;
  - **a parallelogram's diagonals:** all four sides squared equal both diagonals squared. With sides 4 and 6 and one diagonal 8, the other is √40 ≈ 6.325;
  - **city blocks:** when you may walk only along streets, the points 3 blocks from a corner form a diamond, not a circle. (2, 1) is 3 blocks away but only √5 as the crow flies.
- Aside, **the middle of a sliding ladder:** the page's own 5 m ladder slides down the wall, and its middle always stays 2.5 m from the corner, so it moves on a quarter circle. The reason is that the middle of a rectangle's diagonal is equally far from all four corners. This is common property in the books, so we use our own drawing and our own ladder.

### 2.11 Unit circle (A4)

**Add**
- **Story step "Turn, then turn again",** inserted before "Unroll the walk" (the page goes from 8 to 9 steps). Walk a, then walk b more. The second walk happens in a turned frame: its "east" points at angle a and its "north" a quarter turn further on. So the point at a + b is cos b times the first arrow plus sin b times the second:
  - cos(a + b) = cos a cos b − sin a sin b;
  - sin(a + b) = sin a cos b + cos a sin b.

  Example (ours): 120° then 45° lands at 165°, with sin 165° = (√6 − √2)/4 ≈ 0.2588 and cos 165° = −(√6 + √2)/4 ≈ −0.9659. Today the angle sums appear only on the Euler's formula page, as a consequence. This gives them a picture where they belong.
- **Theory, the calculator's inverse:** one height is reached at two spots in each lap, so sin⁻¹ has to pick one. It always gives an angle from −90° to 90°. So sin⁻¹(sin 150°) = 30°, and sin⁻¹(sin 200°) = −20°.
- **Theory:** arc = rθ on a circle of radius r, which is why a radian doesn't depend on the circle. Link to the circles page.

**Going deeper**
- Method 1: using the angle-sum formulas, including the double angle.
- Method 2: all the angles with a given sine. Find the two spots in one lap, then add whole turns.
- Practice:
  - for what part of a lap are you higher than 1/2? From 30° to 150°, a third;
  - cos 2θ = 2cos²θ − 1, checked at 60°;
  - sin⁻¹(sin 200°) = −20°;
  - sin 165° from 120° + 45°.
- Aside: where the "co" in cosine comes from. It is the sine of the complementary angle, 90° − θ, which is the mirror y = x again.

### 2.12 Sine waves (A4)

**Add**
- **Theory, the beats formula:** the page draws the outline of the beats but never gives its formula. sin a + sin b = 2 sin((a + b)/2) cos((a − b)/2), from the angle sums. The slow cosine is the outline.
- **Theory, one sentence:** a cos t + b sin t is the dot product of (a, b) with a turning unit arrow. The check question 3 sin t + 4 cos t becomes an example of it. Link to the dot product page.

**Going deeper**
- Method 1: turning a cos t + b sin t into one wave: R = √(a² + b²), and the angle of (a, b).
- Method 2: adding waves of different speeds with the beats formula.
- Practice:
  - does sin 2t + sin 3t repeat? Yes, every 2π;
  - does sin t + sin(√2·t) repeat? Never;
  - three equal waves a third of a turn apart add up to 0, and their squares to 3/2;
  - reading A, c, T and t₀ from two readings.
- Aside, **why wheels in films seem to turn backwards:** a wave of 9 turns a second, looked at 8 times a second, shows the same heights as a wave of 1 turn a second. Our own numbers.

---

## Part 3: New pages

### 3.1 "Ratios and percentages: comparing by multiplying" (A1)

**Question:** "On a map at a scale of 1 : 50,000, a park is a rectangle 4 cm long and 3 cm wide. How big is the real park?"
**Answer:** 2 km by 1.5 km, so **3 km²**. The tempting answer, 12 cm² × 50,000 = 60 m², is 50,000 times too small, because the area scales twice.

**Steps**
1. *A ratio compares by multiplying:* 1 : 50,000 means that every length on the map is multiplied by 50,000. So 1 cm stands for 500 m.
2. *Equal ratios are equal fractions:* 4 cm : 2 km. Cross-multiplying checks it (link to fractions).
3. *Guess first:* the park covers 12 cm² on the map. Is the real park 50,000 times as big, more, or less?
4. *More, much more.* A 1 cm square becomes a 500 m square. Areas scale by 50,000² = 2.5 billion, so the park is 3 km².
5. *A percent is a ratio to 100:* 35% = 35/100.
6. *A percent change is a factor:* +20% is × 1.2, and −25% is × 0.75.
7. *Back to the start:* a price after 25% off is $60. The original price was $80, not 60 × 1.25 = $75.
8. *Percent or percentage points?* A rate going from 4% to 5% has gone up 1 point, which is 25%.
9. *Back to the question.*

**Surprise:** step 4. An area grows by the square of the scale.
**Explore:**
- a shape on a grid with a scale slider, where lengths × k and areas × k² are shown side by side;
- a 100-square percent grid, with a before-and-after factor bar.

**Challenges**
1. Scale a square so that its area is exactly 9 times as big. The factor is 3.
2. Find the price that is $48 after 20% off. It is $60.
3. Find the discount that exactly undoes a 25% rise. It is 20%.

**Theory:**
- ratio and proportion: a : b = c : d means ad = bc;
- lengths × k, areas × k², volumes × k³;
- percent, percent change as a factor, finding the original, percentage points.
- Why (collapsed): areas scale by k², because every unit square becomes a k × k square and any shape is filled by small squares.
- Examples (ours):
  - a drink mixed 1 : 6 from syrup and water: 1.4 L needs 0.2 L of syrup;
  - a 1 : 20 model needs 1/400 of the paint and 1/8000 of the material;
  - the $60 sale price.
- Pitfalls:
  - scaling an area by k instead of k²;
  - finding the original price by adding the percent back on;
  - mixing up percent and percentage points;
  - 1 : 6 means 1/7 of the drink, not 1/6.

**Going deeper**
- Method: unit rates. 750 g for $4.20 is $5.60 per kg, and 1.2 kg for $6.36 is $5.30 per kg, so the bigger pack is cheaper.
- Practice: scales, reverse percentages, percentages of percentages.
- Aside, **why there are no giant ants:** at twice the size, weight goes × 8 and the strength of the legs × 4.

### 3.2 "Moving and stretching graphs" (A2)

**Question:** "Today's temperatures rise and fall exactly as yesterday's did, but everything happens 3 hours later and 4 degrees warmer. It was 15 °C at 1 pm yesterday. What will it be at 4 pm today?"
**Answer:** **19 °C.** Today at 4 pm repeats yesterday at 1 pm, plus 4. So if yesterday was f(t), today is f(t − 3) + 4: "later" shows up as a minus.

**Steps**
1. *Lift:* f(x) + k moves every point up by k.
2. *Guess first:* to slide a graph 3 to the right, do you write f(x + 3) or f(x − 3)?
3. *Minus moves right:* the new graph at x shows what the old one showed at x − 3. It is the "today at 4 pm is yesterday at 1 pm" of the question.
4. *Stretch up:* a·f(x). A negative a also flips the graph.
5. *Squeeze sideways:* f(2x) is half as wide. Everything happens twice as fast (link to the period of sine waves).
6. *Mirrors and folds:* f(−x) flips left to right, −f(x) flips upside down, and |f(x)| folds the part below the axis up.
7. *Order matters:* 2f(x) + 1 is not 2(f(x) + 1).
8. *You've seen these moves before:* the parabola's vertex form and the sine wave's formula are these moves applied to x² and sin.
9. *Back to the question.*

**Surprise:** steps 3 and 5. Inside the brackets, everything works backwards.
**Explore:**
- pick a base graph: x², |x|, √x, a wave or a bump;
- sliders for a, b, h and k in y = a·f(b(x − h)) + k;
- the original stays as a ghost, and one point is tracked through the moves.

**Challenges**
1. Move √x so that it starts at (2, −1): h = 2, k = −1.
2. Make a V with its corner at (1, 4) that passes through (3, 0): a = −2, since −2·|3 − 1| + 4 = 0.
3. With only a sideways squeeze, make the wave repeat 3 times as often: b = 3.

**Theory:**
- the four moves as a table;
- why f(x − h) moves right;
- inside moves act in reverse order;
- even and odd functions as mirror symmetry (link to the functions page's check question).
- Pitfalls:
  - x + 3 moves left;
  - f(2x) is narrower, not wider;
  - doing the moves in the wrong order;
  - −f(x) against f(−x).

**Going deeper**
- Method 1: reading a formula as a list of moves.
- Method 2: undoing the moves to find where a point came from.
- Practice: four.
- Aside, **every parabola is the same shape:** y = ax² is y = x² zoomed by the factor 1/a in both directions. Substitute X = ax and Y = ay, and you get Y = X².

### 3.3 "Inequalities: which numbers fit?" (A2)

**Question:** "Which numbers are bigger than their own square?"
**Answer:** **exactly the numbers strictly between 0 and 1.** Negative numbers and numbers above 1 are smaller than their square, and 0 and 1 are equal to theirs.

**Steps**
1. *An inequality picks out part of the line:* x > 2 is a ray. An open dot means the end is not included, a filled dot that it is.
2. *The balance tips the same way:* adding or subtracting on both sides keeps the inequality.
3. *Guess first:* multiply both sides of 2 < 5 by −1. Which way does the sign point now?
4. *It flips:* −2 > −5. This is the half turn from the negative numbers page. So 3 − 2x > 7 gives x < −2.
5. *Distance:* |x − 3| < 2 means "within 2 of 3", so 1 < x < 5.
6. *A sign chart:* x > x² means x(1 − x) > 0. Each factor changes sign once, at 0 and at 1, and the product is positive only between them.
7. *The graph view:* it is where the line y = x lies above the parabola y = x².
8. *The trap:* dividing x² > x by x gives "x > 1", and loses every negative number. Negative numbers also satisfy x² > x.
9. *Back to the question.*

**Surprise:** step 8. Dividing by an unknown drops half the answer without a sound.
**Explore:**
- a number line with a test point and shading;
- a two-graph mode that marks where one graph is above the other;
- a sign chart for (x − p)(x − q).

**Challenges**
1. Find an x below 1 with x² > x. Any negative number.
2. Make |x − a| < r describe exactly the stretch from −1 to 5: a = 2, r = 3.
3. Choose p and q so that (x − p)(x − q) < 0 exactly for 1 < x < 4.

**Theory:**
- the rules: adding keeps the direction; multiplying by a positive keeps it and by a negative flips it; never multiply by an unknown whose sign you don't know;
- |x − a| < r ⇔ a − r < x < a + r;
- sign charts for products and quotients;
- quadratic inequalities from the sign between the roots.
- Why (collapsed): if a < b then b − a > 0. Multiplying by c < 0 gives (b − a)c < 0, so bc < ac.
- Examples (ours):
  - **Gym:** joining costs $30 plus $12 a visit, or a monthly pass costs $90. The pass is cheaper from 6 visits, since 30 + 12v > 90 means v > 5. At exactly 5 visits they cost the same.
  - |2x − 1| ≤ 5 gives −2 ≤ x ≤ 3.
  - (x + 2)/(x − 3) ≤ 0 gives −2 ≤ x < 3. The 3 is left out, because the bottom would be 0.
- Pitfalls:
  - not flipping;
  - dividing by a variable;
  - |x| < −1 has no solutions, and |x| > −1 is true for all x;
  - "5 < x < 1" is impossible.

**Going deeper**
- Method 1: sign charts with several factors.
- Method 2: proving an inequality with a square. (√a − √b)² ≥ 0 gives (a + b)/2 ≥ √(ab).
- Practice: four.
- Aside, **half planes:** y > 2x − 1 shades half of the plane. Several of these together make a polygon, which is where Phase 10's linear programming starts.

### 3.4 "Polynomials: roots, factors and turns" (A3)

**Question:** "A curve made of x³ and lower powers crosses the x-axis at exactly −2, 1 and 3, and passes through (0, 12). How high is it at x = 2?"
**Answer:** **−8.** The curve is a(x + 2)(x − 1)(x − 3). At 0 that is 6a = 12, so a = 2. At 2 it is 2 · 4 · 1 · (−1) = −8. Between the roots 1 and 3, the curve is below the axis.

**Steps**
1. *Adding powers:* degree, and the shapes for degrees 1 to 4 (links to slope and parabolas).
2. *A root means a factor:* if p(r) = 0, then (x − r) divides p.
3. *Built from its roots:* a(x − r₁)(x − r₂)(x − r₃). The factor a stretches the curve without moving the roots.
4. *Guess first:* between the roots 1 and 3, is the curve above the axis, below it, or can't you tell?
5. *Below:* count the signs of the three factors. Each single root flips the sign. A double root only touches the axis, like the parabola with k = 0.
6. *Far out, only the top power matters:* the ends of x³ go opposite ways, and the ends of x⁴ go the same way (link to limits at infinity).
7. *A level line:* y = c cuts a cubic at most 3 times. The remainder theorem says p(x) = (x − r)·q(x) + p(r).
8. *At most n roots:* each root peels off one factor.
9. *Back to the question.*

**Surprise:** step 5. The answer is negative, and the signs of the factors tell you so before any arithmetic.
**Explore:**
- drag up to four roots and set a, with the factored and multiplied-out forms side by side;
- sign bands on the axis;
- a level line that counts crossings.

**Challenges**
1. Make a cubic with a double root at 2, a root at −1, that passes through (0, −4): a = −1.
2. For x³ − 3x, set the level line so that it meets the curve exactly twice: c = 2 or −2.
3. Make a degree-4 curve that touches the axis at two points and never crosses it: a(x − p)²(x − q)² with p ≠ q.

**Theory:**
- definition, degree, the factor theorem and the remainder theorem;
- at most n real roots;
- multiplicity, and end behaviour;
- sums and products of roots, stated for degree 2 and 3.
- Why (collapsed): p(x) − p(r) is a sum of terms c(xᵏ − rᵏ), and each of them has the factor (x − r).
- Examples (ours):
  - the remainder of x³ − 2x + 5 divided by x − 2 is 9;
  - x + 1 is a factor of x³ + kx² − 4 exactly when k = 5, and then it equals (x + 1)(x² + 4x − 4);
  - x³ − 4x² + x + 6 = (x + 1)(x − 2)(x − 3).
- Pitfalls:
  - the factor (x − 3) means the root +3;
  - forgetting a;
  - "a cubic must cross the axis 3 times";
  - dividing without checking that p(r) = 0.

**Going deeper**
- Method 1: dividing by x − r in a table.
- Method 2: the candidates for whole and fractional roots. A root p/q in lowest terms must have p dividing the constant term and q dividing the leading coefficient.
- Practice: four.
- Aside, **"1, 2, 4, 8, …" can go on with 15:** the cubic x³/6 − x²/2 + 4x/3 passes through 1, 2, 4 and 8 at x = 1 to 4, and gives 15 at x = 5. A few terms never fix the rule.

### 3.5 "Sequences and sums: steady steps, steady factors" (A3)

**Question:** "A staircase of blocks has 1 block in its first column, 2 in the next, and so on up to 40 in the last. How many blocks is that?"
**Answer:** **820.** Two such staircases fit together into a 40 × 41 rectangle, which holds 1,640 blocks. The pairing picture is common property, so we use our own drawing and our own size.

**Steps**
1. *Steady steps:* 3, 7, 11, 15, … The n-th term is a + (n − 1)d. Plotted, the terms are dots on a line (link to slope).
2. *Steady factors:* 3, 6, 12, … Plotted, they are dots on an exponential (link to exponential growth).
3. *Guess first:* 1 + 2 + … + 40 is less than 1,000, between 1,000 and 2,000, or more than 2,000?
4. *Two staircases make a rectangle:* n(n + 1)/2. Any sum with steady steps is the number of terms times the average of the first and the last.
5. *A doubling sum:* 1 + 2 + 4 + … + 2⁹ = 2¹⁰ − 1 = 1023, by shifting and subtracting. Each doubling is one more than everything before it, which is the cent page's "half the money arrives on the last day".
6. *A factor below 1:* 1 + 1/2 + 1/4 + … stays below 2 and closes the gap by half each time. Endless sums are Phase 9.
7. *Differences:* 1, 4, 9, 16 have the differences 3, 5, 7 and the second differences 2, 2. Constant second differences mean a quadratic rule.
8. *Sums that collapse:* 1/(1·2) + 1/(2·3) + … + 1/(9·10) = 1 − 1/10 = 9/10. Small changes add up to the total change, the fundamental theorem in steps.
9. *Back to the question.*

**Surprise:** steps 5 and 8. Long sums shrink to two terms.
**Explore:**
- steady steps or steady factors, with the first term, the step or factor, and the number of terms;
- the doubled staircase, and the shift-and-subtract picture.

**Challenges**
1. Make steps whose first term is 5 and whose 10th term is 50: d = 5.
2. Find the first n for which 1 + 2 + … + n passes 1000: n = 45, since n = 44 gives only 990.
3. With first term 1 and factor 3, make the sum exactly 121: 5 terms.

**Theory:**
- the n-th terms;
- the sums n(a₁ + aₙ)/2 and a(rⁿ − 1)/(r − 1);
- differences;
- collapsing sums, and Σ notation.
- Why (collapsed): pairing, and shift-and-subtract.
- Examples (ours):
  - 15 rows of seats, 20 in the first and 2 more in each row after it: 510;
  - 1 + 3 + 9 + … + 3⁷ = 3280;
  - 0.272727… as a sum with a steady factor, 3/11, which is the same number as in the fractions method.
- Pitfalls:
  - n terms have n − 1 steps;
  - the factor formula with r = 1;
  - where a doubling sum ends: 1 + … + 2ⁿ = 2ⁿ⁺¹ − 1.

**Going deeper**
- Method 1: Σk² = n(n + 1)(2n + 1)/6 from differences. The Riemann sum for x² on the integral page needs it.
- Method 2: collapsing sums.
- Practice: four.
- Aside: the odd numbers add up to squares, 1 + 3 + … + (2n − 1) = n², as L-shaped borders.

### 3.6 "Any triangle: the law of sines" (A4)

**Question:** "Two friends stand 100 m apart on a straight riverbank. Each looks at the same tree on the far bank. The line to the tree makes 40° with the bank at one friend and 65° at the other. How wide is the river?"
**Answer:** **≈ 60.31 m.** The angle at the tree is 75°. The law of sines gives the sides ≈ 93.83 m and ≈ 66.55 m, and the width is 93.83 · sin 40° ≈ 66.55 · sin 65° ≈ 60.31 m. The page may say that land was surveyed this way, with no names or dates.

**Steps**
1. *Same angles, same shape:* similar triangles (link to ratios).
2. *A height splits any triangle:* h = b sin A = a sin B, so a/sin A = b/sin B.
3. *All three agree:* a/sin A = b/sin B = c/sin C.
4. *The shared number has a meaning:* it is 2R, the diameter of the circle through the three corners (link to circles).
5. *Guess first, the swinging side:* side b = 10, angle A = 30° at one end, and the side opposite A is 7. How many triangles fit: 0, 1 or 2?
6. *Two:* the side of length 7 swings and meets the ray twice, because b sin A = 5 < 7 < 10 = b. The full rule: none if a < 5, one if a = 5, two if 5 < a < 10, and one if a ≥ 10. **One of the books states this rule without the condition a < b**. Ours is complete.
7. *Which law when:* two sides and the angle between them, or three sides, use the law of cosines (on the Pythagoras page). A side with its opposite angle uses the law of sines.
8. *Area* = ½ab sin C, with the same height.
9. *Back to the river.*

**Surprise:** step 6. Two sides and an angle don't always settle a triangle.
**Explore:**
- a triangle mode with the angles in whole degrees and one side, showing the three ratios and the circle through the corners;
- a swinging-side mode that counts the triangles.

**Challenges**
1. In swinging mode with b = 10 and A = 30°, make exactly one triangle with a < b: a = 5.
2. Make b exactly twice a: A = 30°, B = 90°. This is checked with the exact sine table.
3. Set the angles so that the centre of the circle lies on side c: C = 90°, which previews Thales on the circles page.

**Theory:**
- the law of sines with 2R;
- the rule for the swinging side;
- a reminder of the law of cosines;
- area ½ab sin C;
- which law to use when.
- Why (collapsed): the height proof, and 2R from the angle on a chord.
- Examples (ours):
  - the river;
  - a triangle with sides 6 and 7 and the angle 30° between them has area 10.5;
  - one worked case of the swinging side.
- Pitfalls:
  - sin⁻¹ gives only the acute angle (link to the unit circle pitfall);
  - pairing a side with the wrong angle;
  - the longest side must face the largest angle, which is a quick check.

**Going deeper**
- Method 1: solving a triangle step by step.
- Method 2: a height from two sightings (our numbers).
- Practice: four.
- Aside: surveying by triangles. A chain of triangles from one measured line maps a whole country.

### 3.7 "Circles: π, arcs and the angles on a chord" (A4)

**Question:** "A camera sees exactly 60° from side to side. A building's front is 30 m wide. Where can you stand so that the front exactly fills the picture?"
**Answer:** **anywhere on an arc of a circle through the two corners, with radius 10√3 ≈ 17.32 m.** Straight in front, that is 15√3 ≈ 25.98 m back. But there is a whole curve of spots, and every point on it sees the front at the same 60°.

**Steps**
1. *Why π is one number:* all circles are zoomed copies of each other, so the distance around divided by the width is always the same.
2. *Squeeze it:* the hexagons inside and outside the circle give 3 < π < 2√3 ≈ 3.464 (our own drawing; the squeeze is common property).
3. *Area:* cut the disk into thin slices and lay them head to tail. They make a near-rectangle, r by πr.
4. *Arcs and sectors:* in radians, an arc is rθ and a sector is ½r²θ (link to the unit circle).
5. *Guess first:* is there one spot where the building fills the picture, two spots, or a whole curve of them?
6. *Angles on a chord:* every point of an arc sees the chord at the same angle, half the angle at the centre.
7. *A diameter is seen at 90°:* Thales, the special case (link to the Pythagoras page and to challenge 3 of the law of sines).
8. *The chord and the diameter:* chord = 2R · sin(angle), which is the law of sines again.
9. *Back to the question.*

**Surprise:** step 6. A whole arc of spots sees the chord at the same angle.
**Explore:**
- a circle with a draggable chord and a point on the circle, showing the angle at the point and the angle at the centre;
- a radius slider with the circumference, area and arc;
- a camera mode.

**Challenges**
1. Make the angle at the point exactly 30°. The chord must then be as long as the radius.
2. Find the radius at which the circumference and the area are the same number: r = 2.
3. On a circle of radius 2, make a sector with area exactly 3: θ = 1.5 rad.

**Theory:**
- π = C/d, C = 2πr, A = πr²;
- arc and sector;
- the angle on a chord and Thales;
- the tangent is at a right angle to the radius;
- π is not a fraction (stated, linked to the fractions page's √2).
- Why (collapsed): the angle on a chord, with the isosceles triangles at the centre.
- Examples (ours):
  - one pizza 30 cm across against two 20 cm across: 225π against 200π cm², so the single one is bigger by 25π ≈ 78.5 cm²;
  - a 12 cm minute hand sweeps 10π ≈ 31.42 cm of arc in 25 minutes;
  - a chord as long as the radius.
- Pitfalls:
  - π = 22/7 exactly. It is off by ≈ 0.00126, and the fundamental theorem page already has a picture of that difference;
  - doubling the radius doubles the area (it quadruples it);
  - degrees in rθ;
  - points on the other arc see the chord at 180° minus the angle.

**Going deeper**
- Method 1: two chords that cross. The products of their pieces are equal.
- Method 2: the length of a tangent from a point outside, by Pythagoras.
- Practice: four.
- Aside: a coin rolled around an equal coin turns twice, not once.

---

## Part 4: Values the math check must contain

- **Negative numbers:** −1 + 2 − … + 100 = 50; −1/3 > −1/2.
- **Fractions:**
  - 2 ÷ 3/4 = 8/3; 6 ÷ 3/4 = 8;
  - 27/99 = 3/11; 7/12 = 0.58333…;
  - no denominator below 10 between 5/7 and 3/4, and 8/11 is the first;
  - 1/3 < 2/5 < 1/2.
- **Coordinate plane:** the fourth corners (3, −2), (−3, 2) and (5, 4); the balance point (5/3, 4/3).
- **Functions:** 2 → 1/2 → −1 → 2 under 1 − 1/x; 2x + 1 and (x − 1)/2 meet at (−1, −1); −1/x never meets y = x.
- **Solving equations:** √(x + 6) = x: 3 only, with −2 a stranger; 2ˣ = x²: 2, 4 and ≈ −0.7667; (x + 3)/(x − 1) = 2 gives 5; x/(x − 2) = 2/(x − 2) has none.
- **Slope:** the foot (1, 2) and the distance 2√5; y = −(3/2)x + 2 with area 4/3; 10% ≈ 5.71°.
- **Parabolas:**
  - 2x² − 12x + 10: vertex (3, −8), D = 64, roots 1 and 5;
  - the copied equation: product 12 and sum 7, so roots 3 and 4;
  - 100 m² from 40 m of fence;
  - the dish: (4, 4) is 5 from (0, 1).
- **Exponential growth:**
  - 2, 2.25, ≈ 2.613 and ≈ 2.7146, below e ≈ 2.71828;
  - 72/5 = 14.4 against ≈ 14.21;
  - 1.01³⁶⁵ ≈ 37.78; 2⁹ = 512; 2^(−2.4) ≈ 0.1895; 0.8³ = 0.512 and 0.8⁴ = 0.4096; the factor 1.5.
- **Logarithms:** 3⁵⁰ has 24 digits; log₄ 8 = 3/2; 3ˣ = 20 at ≈ 2.727; 2³⁰ = 1,073,741,824; 2²⁰ = 1,048,576.
- **Pythagoras:** 15, 8, 17; the box 2 × 3 × 6 gives 7; 9, 40, 41; √40 ≈ 6.325; the ladder's middle at 2.5 m.
- **Unit circle:** sin 165° ≈ 0.2588 and cos 165° ≈ −0.9659; sin⁻¹(sin 150°) = 30° and sin⁻¹(sin 200°) = −20°; a third of the lap above 1/2.
- **Sine waves:** the beats formula; three waves summing to 0, with squares summing to 3/2; 9 turns a second seen 8 times a second match 1 turn a second.
- **Ratios:** 3 km² against 60 m²; 0.2 L; $80, $60, 20%; +25% for one point; $5.60 and $5.30 per kg.
- **Moving graphs:** 19 °C; −2·|3 − 1| + 4 = 0.
- **Inequalities:** 0 < x < 1; x < −2; 1 < x < 5; 6 visits (equal at 5); −2 ≤ x ≤ 3; −2 ≤ x < 3; a = 2 with r = 3.
- **Polynomials:** −8 (a = 2); 9; k = 5; (x + 1)(x − 2)(x − 3); a = −1; the level ±2; 15.
- **Sequences:** 820; 45 (990 at 44); 121; 510; 3280; 9/10; 1023.
- **Law of sines:** 75°, ≈ 93.83, ≈ 66.55 and ≈ 60.31; the boundary 5; area 10.5.
- **Circles:** 10√3 ≈ 17.32 and 15√3 ≈ 25.98; 2√3 ≈ 3.464; 25π ≈ 78.5; 10π ≈ 31.42; ≈ 0.00126; r = 2; θ = 1.5.

## Part 5: Not in this spec

- **Two equations in two unknowns:** the Phase 7 draft's first page, "Systems of equations", covers it. The slope page only points to it.
- **Conics** (focus, eccentricity, the cone slicer) and **triangle centres**: later. The parabola's dish is the only piece now, as an aside.
- **3D points, lines and the cross product:** already on `for-later.md` for the Phase 7 draft.
- **Sets and Venn diagrams, and ratios in probability:** for the probability level's spec, with the two items already on `for-later.md` (the counting page's opening and the disease-test numbers).
- **Kinds of numbers and completeness:** Phase 9. Primes and induction: Phase 11. Endless sums: Phase 9.

## Out of scope

Any new package, WebGL, and copying any book's text, problems, figures or examples.

## Verification (each PR)

The same as for C1–C4:
- lint and build;
- a math script run against the pages' own code, with every value in Part 4;
- six browser setups plus touch on each new or changed page;
- label overlaps and frame-by-frame notices;
- bundles;
- a smoke run on all pages.

A1 also checks the new orders in `/learn` and every changed link. **Can't be checked here:** a real iPhone, a real trackpad, screen readers.

## Acceptance criteria

- Seven new pages in the one-scroll format. Each has a concrete question without a formula, a guess step, a surprise, three challenges that the starting state doesn't solve, Theory, and Going deeper.
- The 12 live pages have the changes in Part 2, each with a Going deeper section. The parabola example that matches a textbook is replaced.
- The three levels list their pages in the order of Part 2 (the table in section 2), with the links given there.
- Every number is exact or marked ≈ in every frame. No book text is copied.

## Decisions for the project owner

1. **The changes to the 12 live pages** in Part 2, mostly Theory, pitfalls and Going deeper, with one new story step on the unit circle and one replaced example. *Recommended: yes.*
2. **Seven new pages:** ratios and percentages; moving and stretching graphs; inequalities; polynomials; sequences and sums; the law of sines; circles. *Recommended: yes.* The lighter option drops sequences and circles (their key facts fit as Going deeper on the integral and unit circle pages), which gives 5 new pages.
3. **New orders:** new pages slot in where they are needed, so the coordinate plane, functions, parabolas, exponential growth, logarithms and sine waves move down the list. URLs don't change. *Recommended: yes.*
4. **Four PRs (A1–A4),** one level or half a level each, each with a build plan first. *Recommended: yes.*
5. **Left to other phases:** two equations in two unknowns (Phase 7), conics and 3D (later), sets and Venn diagrams (the probability level's spec). *Recommended: yes.*
