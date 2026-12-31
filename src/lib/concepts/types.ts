import type { ComponentType, ReactNode } from "react";

/** Levels in display order (array order = display order). */
export const LEVELS = [
  { id: "foundations", name: "Foundations" },
  { id: "algebra", name: "Algebra" },
  { id: "geometry-trig", name: "Geometry & Trigonometry" },
  { id: "calculus", name: "Calculus" },
  { id: "linear-algebra", name: "Linear Algebra" },
  { id: "probability-stats", name: "Probability & Statistics" },
  { id: "multivariable", name: "Multivariable Calculus" },
  { id: "advanced", name: "Advanced" },
] as const;

export type Level = (typeof LEVELS)[number]["id"];

export interface ConceptMeta {
  slug: string;
  title: string;
  level: Level;
  /** Position within its level. */
  order: number;
  /** One plain-English sentence, shown before any formula. */
  intuition: string;
  /** One or two sentences for cards and search. */
  summary: string;
  prerequisites: readonly string[];
  next: readonly string[];
  tags: readonly string[];
  /**
   * The opening question (plain text, 1–2 short sentences, ending in "?"). Concrete and
   * answered by the end of the story.
   */
  hook: string;
  /**
   * Story layout on phones (below 1024 px). "sticky" (default): the visual stays pinned
   * while the beats scroll. "stepper": one beat at a time with Back/Next, for visuals too
   * tall to fit about half a phone screen.
   */
  phoneStory?: "sticky" | "stepper";
}

export type StateUpdate<S> = Partial<S> | ((prev: S) => S);

/** Step text can be static or computed from the live state (e.g. "2a = 3"). */
export type StepContent<S> = ReactNode | ((state: S) => ReactNode);

export interface StepKeyframe<S> {
  /** Merged into the current state, then normalize()d. */
  to: Partial<S>;
  /** Default 600 ms; 0 = instant. Reduced motion makes every keyframe instant. */
  durationMs?: number;
  /** Pause after this keyframe before the next one starts. */
  holdMs?: number;
}

/** The first keyframe of a step must set every key field explicitly. */
export interface FirstKeyframe<S, K extends keyof S> extends StepKeyframe<S> {
  to: Pick<S, K> & Partial<S>;
}

export interface GuidedStep<S, C extends string, K extends keyof S> {
  id: string;
  title: string;
  body: StepContent<S>;
  /** One instruction, e.g. "Drag P toward…". */
  instruction: string;
  /** The "What to notice" line. */
  notice: StepContent<S>;
  /** Required; the first keyframe is complete, so no step relies on the previous one. */
  enter: readonly [FirstKeyframe<S, K>, ...StepKeyframe<S>[]];
  /** Controls enabled in this step. */
  controls: readonly C[];
}

export interface ConceptViewProps<S, C extends string> {
  state: S;
  /** Cancels any running animation (user input wins), then normalizes. */
  update: (u: StateUpdate<S>) => void;
  isEnabled: (control: C) => boolean;
  /** Runs keyframes on this state with the shared tween engine (e.g. a "Play" button). */
  play: (keyframes: readonly StepKeyframe<S>[]) => void;
}

export interface SandboxProps<S, C extends string, K extends keyof S = keyof S>
  extends ConceptViewProps<S, C> {
  reset: () => void;
  /** Gives the Sandbox access to Visual / Controls / Readouts. */
  definition: ConceptDefinition<S, C, K>;
}

/** A small Explore goal. Shows ✓ the moment check(state) holds. Nothing is saved or scored. */
export interface Challenge<S> {
  id: string;
  prompt: string;
  /** Must be exact under the number rules: compare on the control grid, never with loose tolerances. */
  check: (state: S) => boolean;
}

/**
 * The optional "Going deeper" section below Theory, closed until the reader opens it. For methods and
 * practice a course would expect, so the Theory itself can stay short.
 */
export interface TheoryDeeper {
  /** 1–2 worked techniques. */
  methods: readonly { title: string; body: ReactNode }[];
  /** 4–6 questions, harder than check-yourself, with hidden answers. */
  practice: readonly { question: ReactNode; answer: ReactNode }[];
  /** At most one surprising result or real use. */
  aside?: { title: string; body: ReactNode };
}

/**
 * A concept's Theory section (theory.tsx). Server-rendered only: import it from
 * src/lib/concepts/theories.ts, never from client code.
 */
export interface ConceptTheory<S> {
  /** Answers meta.hook in 1–2 sentences, with the exact value where there is one. */
  answer: ReactNode;
  /** Formal definition or statement, with color-linked KaTeX. */
  definition: ReactNode;
  /** A short proof or derivation. collapsed: shown in <details> (use when longer than ~120 words). */
  why: { title: string; body: ReactNode; collapsed?: boolean };
  /** 2–3 worked examples, easy to harder. sandbox: a "Show in Explore" state. */
  examples: readonly { title: string; problem: ReactNode; solution: ReactNode; sandbox?: Partial<S> }[];
  /** 2–4 common mistakes, each with the correction (5 where a course page needs it). */
  pitfalls: readonly { mistake: ReactNode; fix: ReactNode }[];
  /** 2–3 quick questions with answers hidden in <details>. No scoring, nothing saved. */
  check?: readonly { question: ReactNode; answer: ReactNode }[];
  /** Methods, practice and an aside, in a section of their own below Theory. */
  deeper?: TheoryDeeper;
}

/** K = the concept's "key fields": every field of S except ones normalize() derives. */
export interface ConceptDefinition<S, C extends string, K extends keyof S = keyof S> {
  meta: ConceptMeta;
  initialState: S;
  /** Invariants (clamps, h ≠ 0, derived fields). */
  normalize?: (next: S, prev: S) => S;
  /** t ∈ [0, 1]; the concept decides how each field blends. */
  interpolate: (from: S, to: S, t: number) => S;
  Visual: ComponentType<ConceptViewProps<S, C>>;
  Controls: ComponentType<ConceptViewProps<S, C> & { mode: "guided" | "sandbox" }>;
  Readouts: ComponentType<{ state: S }>;
  steps: readonly GuidedStep<S, C, K>[];
  Sandbox: ComponentType<SandboxProps<S, C, K>>;
  /** 1–3 Explore challenges (optional). */
  challenges?: readonly Challenge<S>[];
}
