@AGENTS.md

# Euler's Lens

An interactive web app that makes math concepts easy to understand by letting you *see* and *play with* them, from fractions to Fourier series. Each concept is **one scroll page**: a question, a scroll-driven **Story**, a free-play **Explore** section, a **Theory** section and, on some pages, an optional **Going deeper** section (see "Teaching format" below).

Display name: **Euler's Lens** (with apostrophe). Package/folder/repo name: `eulers-lens`.

---

## Hard rules (never break these)

1. **Never read, open, print, search, or edit `.env` or any `.env.*` file**, by any means (Read tool, `cat`, `grep`, scripts, etc.). If a task seems to need one, stop and ask.
2. **No git writes.** Do not run `git commit`, `git push`, `git merge`, `git rebase`, `git reset`, `git stash`, or delete branches, and do not open PRs, unless the user explicitly asks in this session. Read-only git (`status`, `diff`, `log`, `branch`) is fine. The user commits and pushes.
3. **Plan before building.** For every phase or multi-file change, present a plan first and wait for approval. No code until the plan is approved.
4. **Stay inside the phase.** Only build what the current phase spec (`docs/phases/phase-N.md`) asks for. Note ideas for later in your final report instead of building them.
5. **No new dependencies without asking.** The approved stack is listed below. If you think something else is needed, say why and wait.
6. **Math must be correct.** Every formula, label, numeric readout and explanation must be mathematically accurate. If you are unsure about something, say so in your report. Never present an approximation as exact without saying it is an approximation.
7. **Don't fake verification.** Only say something works if you actually ran it (lint, build, or checked it in the browser). Say exactly what you did and did not check.

---

## Stack (already installed)

- Next.js 16 (App Router, TypeScript, `src/` dir, import alias `@/*`), React 19, Tailwind CSS v4, ESLint
- **mafs**: interactive 2D math (coordinate planes, plots, draggable points, vectors)
- **katex**: formula rendering (we render formulas ourselves; do NOT use Mafs's `<LaTeX>` component)
- 3D pictures are SVG, drawn through `src/lib/project3d.ts` (an orthographic camera). There is no WebGL and no 3D library; adding one needs approval.
- **lenis**: smooth wheel/trackpad scrolling, started by `SmoothScroll.tsx` on mouse/trackpad screens only and never under reduced motion. Any code that scrolls the page itself must use `scrollPageTo()` from `src/lib/scroll.ts`, not `window.scrollTo`/`scrollIntoView`, so it doesn't fight a glide.

Read the relevant guide in `node_modules/next/dist/docs/` before using Next.js APIs. This Next.js version may differ from your training data (see AGENTS.md).

### Known setup notes
- npm shows peer-dependency warnings: ESLint 10 vs plugins listing support up to ESLint 9, and a Mafs helper (`use-resize-observer`) listing React up to 18. Lint and a production build were tested and work. **Mafs at runtime in the browser on React 19 has not been verified yet.** Phase 1 checks this first.
- KaTeX: keep `trust` at its default (false). Never render user-typed input as LaTeX. Color symbols with `\textcolor{...}{...}`, not `\htmlClass` (which needs `trust`).
- Interactive visuals are Client Components (`"use client"`). Keep pages and layout as Server Components where possible.

### Commands
- `npm run dev`: dev server at http://localhost:3000
- `npm run lint`: must pass with 0 errors
- `npm run build`: must pass

---

## Architecture

```
src/
  app/
    page.tsx                      # Landing page: helix hero, how each page works, "start here" shelf
    learn/page.tsx                # The library: search + one shelf row per level, read from the registry
    concepts/[slug]/page.tsx      # One page per concept, statically generated from the registry
    motion.css                    # landing/shelf styles, scroll reveals, view-transition rules
  concepts/
    <slug>/                       # One folder per concept
      meta.ts                     # title, level, hook question, prerequisites, intuition, etc.
      Visual.tsx                  # the interactive picture (driven by a state object)
      steps.ts(x)                 # the story beats (GuidedStep[])
      Sandbox.tsx                 # Explore layout: all controls + readouts around the same Visual
      challenges.ts               # optional Explore challenges (check(state) => boolean)
      theory.tsx                  # optional Theory section (server-rendered, never imported by client code)
      glyph.tsx                   # optional small SVG for library cards (plain SVG, no hooks), listed in lib/concepts/glyphs.ts
      index.ts                    # exports the ConceptDefinition
  lib/
    concepts/types.ts             # shared types (ConceptMeta, ConceptDefinition, GuidedStep, Level)
    concepts/registry.ts          # list of all concepts; the library, routing and search read from it
    concepts/glyphs.ts            # slug → card glyph (a concept without one gets the lens glyph)
    concepts/theories.ts          # slug → theory (server only)
    palette.ts                    # semantic colors shared by visuals AND formulas
  components/
    ConceptShell.tsx              # concept page layout: header, "On this page", question, story/Explore, Theory, links
    ConceptPlayground.tsx         # owns the story state and the Explore state
    story/                        # Story (sticky stage + beats), Explore (lazy), Predict
    theory/                       # TheorySection and GoingDeeper (server), their shared pieces (kit), ShowInExplore and WhenSeen (client islands)
    HelixScene.tsx                # the helix with its three shadows, shared by the landing page and Euler's formula
    surface/                      # Surface3D: any surface z = f(x, y) as level layers (3D block or contour map, lib/surface.ts), plus arrows, texts and the turn area
    field/                        # Vector fields: the map in its frame, arrows whose length counts, routes with direction marks, a paddle wheel, dots to drag (math in lib/field.ts)
    PlaneLabels.tsx               # labels on a plane that keep off each other, the axis numbers and the picture
    Formula.tsx                   # KaTeX wrapper (display/inline, colored symbols)
    controls/                     # Slider, Toggle, Select, etc.
    landing/                      # HelixHero (the e^{it} helix, drawn with lib/project3d.ts) + helix.ts math, HowItWorks
    library/                      # ConceptCard (title morphs into the page <h1>), ShelfRow, Library (search + shelves)
    glyph/                        # drawing kit for concept glyphs + the lens fallback
```

Principles:
- **One state object per concept** drives the Visual. Story beats set or animate that state, and Explore lets the user change a second copy of it freely. The same Visual is used in both.
- **Adding a concept = adding a folder + one registry entry.** No changes to shared components should be needed for a normal concept.
- Keep shared components generic. Concept-specific logic stays in the concept folder.

---

## Teaching and design principles

- **Intuition first:** every concept opens with one plain-English sentence before any formula.
- **Color-linking:** the same color means the same thing in the picture and in the formula (e.g. the slope is the same pink in the tangent line and in `f'(x)`). Colors come from `palette.ts` only, never hard-coded per component.
- **Story:** 5 to 9 short beats. Each beat has one idea, one instruction ("Drag the point toward…"), and a **"What to notice"** line. Beats can lock or unlock controls.
- **Explore:** every control unlocked, with live numeric readouts and a Reset button.
- **Prerequisites and next concepts** are linked at the bottom of each concept page.
- Clean, calm, readable UI. Light and dark mode. Works on a phone (iPhone, ~390px wide) as well as a laptop. Visuals resize to fit their container.
- Accessible: keyboard-usable controls, labels on sliders, sufficient contrast, palette distinguishable for common color blindness. Never rely on color alone for meaning; pair it with a label.
- Smooth but not flashy. Animations serve understanding. Respect `prefers-reduced-motion`.

---

## Design ("color means math")

- **Chrome is ink on paper.** Page, cards, borders, buttons and focus rings use only the neutral tokens in `globals.css` (`bg`, `surface`, `fg`, `muted`, `border`). The UI accent *is* the ink (`--el-accent: var(--el-fg)`). Never use a concept palette color for chrome, so every color on screen means something mathematical.
- **Type roles:** Instrument Serif (`font-serif`) for page titles, section titles (Story, Explore, Theory), step titles, the hook question and the footer wordmark only; Geist for body text and controls; Geist Mono for small labels (`.el-label`) and numbers. Never set formulas or numeric readouts in the serif.
- **Patterns:** visuals sit on a "stage" (`.el-stage`: large radius + soft shadow, applied in `MafsFrame`); readouts are label/value rows with hairline dividers; buttons are pills, and a selected preset/toggle button uses `aria-pressed` (styled by the `aria-pressed:` variant), not a hand-written accent class; "What to notice" boxes use `.el-notice`.
- **Contrast:** formula colors must stay ≥ 4.5:1 on both `bg` and `surface` in light and dark; `grid` is for lines only (never text). Re-run the palette contrast check after any token change.
- **Motion:** animations explain math, never decorate it. Anything that moves on its own (scroll effects, auto-play) must stop or become instant under `prefers-reduced-motion`.
- **Touch:** interactive targets are at least 36 px tall, 44 px on touch screens (`pointer-coarse:min-h-11`).

## Teaching format (one scroll page per concept)

Full spec: `teaching-format-spec.md` (project files). Guiding principle: visitors leave with a deep, intuitive understanding that lasts, and the page is genuinely interesting to use.

- **Page order:** header (level, title, intuition, "On this page") → **the question** (`meta.hook`) → **Story** → **Explore** → **Theory** (`theory.tsx`) → **Going deeper** (optional, closed) → prerequisites / next. No tabs.
- **Hook:** plain text, 1–2 short sentences ending in "?". Concrete (a number to find, a yes/no to settle), never "What is X?". The story answers it, and Theory opens with "Back to the question" giving the exact answer. Keep formulas out of it (it is set in the serif).
- **Story:** the steps are beats beside a sticky stage. A beat activates when it crosses the activation line (50% of the screen on desktop, 70% on phones) and runs `goTo(i)`; scroll never scrubs. The step bar, ← → and Tab/click into a beat do the same. Every beat shows its own controls (inactive ones faded and inert) and its "What to notice" with its end state. No readouts table in the story; it lives in Explore. Phones (< 1024 px) pin the stage at ~40% of the screen; a concept whose visual can't fit sets `meta.phoneStory: "stepper"`.
- **Beat style:** one idea per beat, 40–90 words; concrete before abstract; often open with a small question; at least one **predict-then-see** beat (`<Predict>`); formulas only after the picture has shown the idea; the last beat leads into the answer. Use "you", short sentences, define each term on first use, no filler or hype.
- **Explore:** mounts lazily near the viewport. 1–3 `challenges` with exact `check(state)` (compare on the control grid); a ✓ appears the moment the state meets the goal. Nothing saved, no points or badges.
- **Theory:** answer, definition (color-linked KaTeX), why (proof or derivation; `collapsed` when longer than ~120 words), 2–3 worked examples (optional `sandbox` state → "Show in Explore"), 2–4 pitfalls (5 when a page truly needs it), 2–3 check-yourself questions in `<details>`. About 300 to 900 words. Server-rendered only, through `src/lib/concepts/theories.ts`. Every statement says its scope; static numbers use "=" only when exact.
- **Going deeper** (`deeper` in `theory.tsx`, optional): one closed `<details>` below Theory for readers who want to use the idea themselves. 1–2 short methods, 4–6 practice questions with hidden full answers, and an optional aside (one surprising idea, with a small picture only where it helps). Nothing in the story, Explore or Theory may depend on it, and it never repeats Theory. Server-rendered; the code of an interactive aside loads through `WhenSeen` only once it is open and near the screen.
- **Originality:** all writing is original. Books and courses (including 3Blue1Brown) are references for accuracy and scope only: no copied or closely paraphrased text, examples or sequences, and no imitation of their visual style. Books never go into the repo. No invented facts, names or dates.

## Definition of done (for any phase)

1. `npm run lint` passes with 0 errors.
2. `npm run build` passes.
3. You ran `npm run dev` and checked the new pages work (if you can't use a browser, say so; the user will check).
4. No console errors from our code.
5. Math checked: formulas and numeric readouts verified at a few hand-computed values.
6. For every concept written or retrofitted in the teaching format: hook, story and theory written and math-checked (every number in the hook answer, beats, worked examples, check-yourself answers and challenges).

## Final report format (end of every phase)

```
## Phase N report
### What was built
### Files created / changed
### How I verified it (exact commands + results; what I could NOT verify)
### Math checks performed
### Deviations from the spec (and why)
### Open questions / suggestions for later phases
### Suggested commit message
```

---

## Phase status
- [x] Phase 0: project setup (Next.js + libraries)
- [x] Phase 1: framework + Derivative + Matrix-as-transformation (`docs/phases/phase-1.md`)
- [x] Phase 2: rest of calculus + linear algebra
- [x] Phase 3: foundations, algebra, trig
- [x] Phase 4: probability and statistics
- [x] Phase 5: advanced (sine waves, complex numbers, Euler's formula, Fourier, slope fields, the gradient, gradient descent)
- [x] Phase F: numbers, equations and growth (`docs/phases/phase-f.md`): negative numbers, fractions, solving equations, exponential growth, logarithms
- [x] Phase 6: multivariable calculus (`docs/phases/phase-6.md`): tangent planes, the chain rule, summits, valleys and passes, Lagrange multipliers, double integrals, vector fields, divergence and curl, Green's theorem
- [x] Phase R, stage 2: deeper calculus (`docs/phases/phase-r-calculus.md`), four PRs: C1 ("Going deeper", limits, continuity, the derivative), C2 (derivative rules, slopes of eˣ, ln x and sin x), C3 (highest and lowest points, the mean value theorem), C4 (the integral pages, substitution and by parts, endless regions)
- [ ] Phase R, stage 2: deeper foundations, algebra and trigonometry (`docs/phases/phase-r-foundations.md`), four PRs: A1 (foundations, ratios and percentages, page orders for all three levels), A2 (solving equations, slope, parabolas, moving and stretching graphs, inequalities), A3 (exponential growth, logarithms, polynomials, sequences and sums), A4
