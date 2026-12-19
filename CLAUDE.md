@AGENTS.md

# Euler's Lens

An interactive web app that makes math concepts easy to understand by letting you *see* and *play with* them, from fractions to Fourier series. Each concept has a **Guided** walkthrough and a free-play **Sandbox**.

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
- **three**, **@react-three/fiber**, **@react-three/drei**: 3D visuals (not needed until later phases)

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
    page.tsx                      # Home: concepts grouped by level, plus search
    concepts/[slug]/page.tsx      # One page per concept, statically generated from the registry
  concepts/
    <slug>/                       # One folder per concept
      meta.ts                     # title, level, prerequisites, intuition, etc.
      Visual.tsx                  # the interactive picture (driven by a state object)
      steps.ts(x)                 # guided walkthrough steps
      Sandbox.tsx                 # free-play controls around the same Visual
      index.ts                    # exports the ConceptDefinition
  lib/
    concepts/types.ts             # shared types (ConceptMeta, ConceptDefinition, GuidedStep, Level)
    concepts/registry.ts          # list of all concepts; home page, routing and search read from it
    palette.ts                    # semantic colors shared by visuals AND formulas
  components/
    ConceptShell.tsx              # concept page layout + Guided/Sandbox tabs
    GuidedPlayer.tsx              # step-by-step player (Back/Next, step text, drives Visual state)
    Formula.tsx                   # KaTeX wrapper (display/inline, colored symbols)
    controls/                     # Slider, Toggle, Select, etc.
```

Principles:
- **One state object per concept** drives the Visual. Guided steps set or animate that state, and the Sandbox lets the user change it freely. The same Visual is used in both modes.
- **Adding a concept = adding a folder + one registry entry.** No changes to shared components should be needed for a normal concept.
- Keep shared components generic. Concept-specific logic stays in the concept folder.

---

## Teaching and design principles

- **Intuition first:** every concept opens with one plain-English sentence before any formula.
- **Color-linking:** the same color means the same thing in the picture and in the formula (e.g. the slope is the same pink in the tangent line and in `f'(x)`). Colors come from `palette.ts` only, never hard-coded per component.
- **Guided mode:** 5 to 9 short steps. Each step has one idea, one instruction ("Drag the point toward…"), and a **"What to notice"** line. Steps can lock or unlock controls.
- **Sandbox mode:** every control unlocked, with live numeric readouts and a Reset button.
- **Prerequisites and next concepts** are linked at the bottom of each concept page.
- Clean, calm, readable UI. Light and dark mode. Works on a phone (iPhone, ~390px wide) as well as a laptop. Visuals resize to fit their container.
- Accessible: keyboard-usable controls, labels on sliders, sufficient contrast, palette distinguishable for common color blindness. Never rely on color alone for meaning; pair it with a label.
- Smooth but not flashy. Animations serve understanding. Respect `prefers-reduced-motion`.

---

## Design ("color means math")

- **Chrome is ink on paper.** Page, cards, borders, buttons and focus rings use only the neutral tokens in `globals.css` (`bg`, `surface`, `fg`, `muted`, `border`). The UI accent *is* the ink (`--el-accent: var(--el-fg)`). Never use a concept palette color for chrome, so every color on screen means something mathematical.
- **Type roles:** Instrument Serif (`font-serif`) for page titles, step titles and the footer wordmark only; Geist for body text and controls; Geist Mono for small labels (`.el-label`) and numbers. Never set formulas or numeric readouts in the serif.
- **Patterns:** visuals sit on a "stage" (`.el-stage`: large radius + soft shadow, applied in `MafsFrame`); readouts are label/value rows with hairline dividers; buttons are pills, and a selected preset/toggle button uses `aria-pressed` (styled by the `aria-pressed:` variant), not a hand-written accent class; "What to notice" boxes use `.el-notice`.
- **Contrast:** formula colors must stay ≥ 4.5:1 on both `bg` and `surface` in light and dark; `grid` is for lines only (never text). Re-run the palette contrast check after any token change.
- **Motion:** animations explain math, never decorate it. Anything that moves on its own (scroll effects, auto-play) must stop or become instant under `prefers-reduced-motion`.
- **Touch:** interactive targets are at least 36 px tall, 44 px on touch screens (`pointer-coarse:min-h-11`).

## Definition of done (for any phase)

1. `npm run lint` passes with 0 errors.
2. `npm run build` passes.
3. You ran `npm run dev` and checked the new pages work (if you can't use a browser, say so; the user will check).
4. No console errors from our code.
5. Math checked: formulas and numeric readouts verified at a few hand-computed values.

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
- [ ] Phase 3: foundations, algebra, trig
- [ ] Phase 4: probability and statistics
- [ ] Phase 5: advanced (complex numbers, Euler's formula, Fourier, gradient descent, slope fields)