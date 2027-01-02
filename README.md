# Euler's Lens

An interactive web app that makes math concepts easier to understand by letting you *see* them and *play* with them.

Every concept is one scroll page:

- **A one-line intuition** in plain English, before any formula.
- **The question**: a concrete question the page answers.
- **The story**: short steps you scroll through beside a visual that stays in view and changes as you read. Each step has one idea, one instruction and a "What to notice" line, and at least one step asks you to predict before you see.
- **Explore**: every control unlocked, with live numeric readouts, a Reset button and small challenges.
- **Theory**: the answer, a definition, why it works, worked examples, common pitfalls and check-yourself questions.
- **Going deeper** (on the foundations, algebra and calculus pages so far): an optional, closed section with methods, practice questions with full answers, and a surprising aside.
- **Color-linked formulas**: the same color means the same thing in the picture and in the formula.
- **Links** to the concept's prerequisites and to what comes next.

Numbers are never shown as exact when they are rounded: a rounded value is always shown with ≈.

The look is "color means math": the page itself is ink on warm paper, so the only colors on screen are the ones that carry mathematical meaning. Headings use Instrument Serif, text uses Geist and numbers use Geist Mono, all loaded with `next/font`.

## Concepts available now

| Level | Concept | Page |
|---|---|---|
| Foundations | Negative numbers: the line goes both ways | `/concepts/negative-numbers` |
| Foundations | Fractions: the points between whole numbers | `/concepts/fractions` |
| Foundations | Ratios and percentages: comparing by multiplying | `/concepts/ratios-and-percentages` |
| Foundations | The coordinate plane: an address for every point | `/concepts/coordinate-plane` |
| Foundations | Functions: one input, one output | `/concepts/functions` |
| Algebra | Solving equations: keep the balance | `/concepts/solving-equations` |
| Algebra | Slope: rise over run | `/concepts/slope` |
| Algebra | Moving and stretching graphs | `/concepts/graph-transformations` |
| Algebra | Parabolas: the shape of x² | `/concepts/quadratics` |
| Algebra | Inequalities: which numbers fit? | `/concepts/inequalities` |
| Algebra | Polynomials: roots, factors and turns | `/concepts/polynomials` |
| Algebra | Exponential growth: multiply, don't add | `/concepts/exponential-growth` |
| Algebra | Logarithms: counting the multiplications | `/concepts/logarithms` |
| Algebra | Sequences and sums: steady steps, steady factors | `/concepts/sequences-and-sums` |
| Geometry & trigonometry | The Pythagorean theorem | `/concepts/pythagorean-theorem` |
| Geometry & trigonometry | The unit circle: where sine and cosine come from | `/concepts/unit-circle` |
| Geometry & trigonometry | Sine waves: height, speed and timing | `/concepts/sine-waves` |
| Calculus | Limits: where a function is heading | `/concepts/limits` |
| Calculus | Continuity: no breaks, no jumps | `/concepts/continuity` |
| Calculus | The derivative: slope at a point | `/concepts/derivative` |
| Calculus | Derivative rules: why products have two parts | `/concepts/derivative-rules` |
| Calculus | Slopes of eˣ, ln x and sin x | `/concepts/derivatives-exp-log-sin` |
| Calculus | Highest and lowest points | `/concepts/maxima-minima` |
| Calculus | The mean value theorem: the speed you must have hit | `/concepts/mean-value-theorem` |
| Calculus | The integral as area | `/concepts/integral-as-area` |
| Calculus | The fundamental theorem of calculus | `/concepts/fundamental-theorem` |
| Calculus | Undoing the rules: substitution and by parts | `/concepts/substitution-and-parts` |
| Calculus | Endless regions: infinite length, finite area? | `/concepts/improper-integrals` |
| Linear algebra | Vectors: arrows you can add and stretch | `/concepts/vectors` |
| Linear algebra | The dot product: how much two arrows agree | `/concepts/dot-product` |
| Linear algebra | A matrix transforms space | `/concepts/matrix-transformation` |
| Linear algebra | The determinant: how much area scales | `/concepts/determinant` |
| Linear algebra | Matrix multiplication: one transformation after another | `/concepts/matrix-multiplication` |
| Linear algebra | Eigenvectors: directions that don't turn | `/concepts/eigenvectors` |
| Probability & statistics | Center: mean and median | `/concepts/mean-median` |
| Probability & statistics | Spread: how far from the middle | `/concepts/spread` |
| Probability & statistics | Probability: counting equally likely outcomes | `/concepts/probability` |
| Probability & statistics | Counting: arrangements and choices | `/concepts/counting` |
| Probability & statistics | Conditional probability: when you already know something | `/concepts/conditional-probability` |
| Probability & statistics | Expected value: the average you play for | `/concepts/expected-value` |
| Probability & statistics | Coin flips and the binomial | `/concepts/binomial` |
| Probability & statistics | The normal curve | `/concepts/normal-distribution` |
| Multivariable calculus | Partial derivatives and the gradient | `/concepts/gradient` |
| Multivariable calculus | Tangent planes: flat up close | `/concepts/tangent-plane` |
| Multivariable calculus | The chain rule: height along a path | `/concepts/chain-rule` |
| Multivariable calculus | Summits, valleys and passes | `/concepts/critical-points` |
| Multivariable calculus | Lagrange multipliers: the highest point on a trail | `/concepts/lagrange-multipliers` |
| Multivariable calculus | Double integrals: volume by slices | `/concepts/double-integrals` |
| Multivariable calculus | Vector fields: does the route matter? | `/concepts/vector-fields` |
| Multivariable calculus | Divergence and curl: spreading and spinning | `/concepts/divergence-curl` |
| Multivariable calculus | Green's theorem: the area from a walk around it | `/concepts/greens-theorem` |
| Advanced | Complex numbers: turning with arithmetic | `/concepts/complex-numbers` |
| Advanced | Euler's formula: a walk around the circle | `/concepts/eulers-formula` |
| Advanced | Fourier series: building waves from sine waves | `/concepts/fourier-series` |
| Advanced | Slope fields: following the arrows of change | `/concepts/slope-fields` |
| Advanced | Gradient descent: walking downhill in fog | `/concepts/gradient-descent` |

The home page (`/`) introduces the site with a helix you can turn: one object that is a circle, a sine wave and a cosine wave depending on where you look from. The library (`/learn`) lists every concept by level, with a search box.

## Run it locally

You need [Node.js](https://nodejs.org) 20.9 or newer (the minimum for Next.js 16) and npm.

```bash
git clone https://github.com/pranaysharma13/eulers-lens.git
cd eulers-lens
npm ci            # install the exact versions in package-lock.json
npm run dev       # start the dev server at http://localhost:3000
```

Other commands:

```bash
npm run lint      # ESLint (must pass with 0 errors)
npm run build     # production build; every concept page is prerendered as static HTML
npm run start     # serve the production build (after npm run build)
```

`npm ci` prints a few peer-dependency warnings (ESLint plugins list ESLint up to 9, and a Mafs helper lists React up to 18). Lint, build and the app work with the installed versions.

## Tech stack

Versions are the ones in `package.json`.

- [Next.js](https://nextjs.org) 16.5.2 (App Router), [React](https://react.dev) 19.3.1, TypeScript 5
- [Tailwind CSS](https://tailwindcss.com) 4.3.3
- [Mafs](https://mafs.dev) 0.21.0 for interactive 2D math (planes, plots, draggable points, vectors)
- [KaTeX](https://katex.org) 0.19.1 for formulas
- [Lenis](https://github.com/darkroomengineering/lenis) 1.3.32 for smooth mouse-wheel and trackpad scrolling (laptops only; off under reduced motion)
- ESLint 10 with `eslint-config-next`

## Project structure

```
src/
  app/
    page.tsx                    # landing page
    learn/page.tsx              # the library: search + one shelf per level
    concepts/[slug]/page.tsx    # one statically generated page per concept
  concepts/
    <slug>/                     # one self-contained folder per concept
      meta.ts                   # title, level, intuition, prerequisites, next, tags
      math.ts                   # the concept's state and pure math
      Visual.tsx                # the interactive picture, driven by the state
      Controls.tsx              # sliders, toggles, presets
      Readouts.tsx              # live numbers and formulas
      steps.tsx                 # the story steps
      Sandbox.tsx               # the Explore layout around the same Visual
      challenges.ts             # optional Explore challenges
      theory.tsx                # optional Theory section, with an optional Going deeper part (rendered on the server only)
      glyph.tsx                 # optional small drawing for its library card
      index.tsx                 # exports the concept definition
  components/                   # shared UI: page shell, story and Explore, Theory, Formula (KaTeX), controls, landing, library
  lib/
    concepts/                   # shared types, the registry, per-concept code loading, search
    math/                       # shared math: 2D linear algebra, function catalog, exact arithmetic, plain decimals, seeded randomness, the normal curve
    format.ts                   # number formatting and the = / ≈ rule
    palette.ts                  # semantic color names (values live in src/app/globals.css)
docs/phases/                    # the spec for each build phase
```

Each concept has one state object. Story steps set or animate it, and Explore lets you change its own copy freely, so both share the same picture.

## Adding a concept

1. Create `src/concepts/<slug>/` with the files above (copy an existing concept as a starting point).
2. Add its `meta` to `CONCEPT_METAS` in `src/lib/concepts/registry.ts`.
3. Add one line for it to `CONCEPT_COMPONENTS` in `src/lib/concepts/components.ts`. TypeScript fails the build if the two lists don't match.
4. If the slug was listed as "coming soon", remove it from `src/lib/concepts/planned.ts`.
5. If it has a `theory.tsx`, add it to `THEORIES` in `src/lib/concepts/theories.ts` (server only, so the theory text never ships to the browser).
6. Optional: draw a `glyph.tsx` for its library card (plain SVG through `src/components/glyph/kit.tsx`) and add it to `src/lib/concepts/glyphs.ts`. Without one, the card shows the lens glyph.

Use colors only through the names in `src/lib/palette.ts`, and show live numbers through `fmt` and `rel` in `src/lib/format.ts`.

## Roadmap

| Phase | Scope | Status |
|---|---|---|
| 0 | Project setup (Next.js and libraries) | Done |
| 1 | Framework, the derivative, a matrix as a transformation | Done |
| 2 | The rest of calculus (limits, integral, fundamental theorem) and linear algebra (vectors, determinant, eigenvectors) | Done |
| 3 | Foundations, algebra, trigonometry, plus the dot product and matrix multiplication | Done |
| 4 | Probability and statistics: mean and median, spread, probability, counting, conditional probability, expected value, the binomial and the normal curve | Done |
| 5 | Advanced: sine waves, complex numbers, Euler's formula, Fourier series, slope fields, the gradient, gradient descent | Done |
| F | More foundations and algebra: negative numbers, fractions, solving equations, exponential growth, logarithms | Done |
| 6 | Multivariable calculus: tangent planes, the chain rule, summits and passes, Lagrange multipliers, double integrals, vector fields, divergence and curl, Green's theorem | Done |
| R | Deeper calculus: a "Going deeper" section on every calculus page, plus derivative rules, slopes of eˣ, ln x and sin x, highest and lowest points, the mean value theorem, substitution and by parts, endless regions | Done |
| R | Deeper foundations, algebra and trigonometry: a "Going deeper" section on every page, plus seven new pages. Built so far: ratios and percentages, moving and stretching graphs, inequalities, polynomials, sequences and sums | In progress |
