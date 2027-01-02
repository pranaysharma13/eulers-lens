"use client";

/**
 * slug → client component, one lazily loaded chunk per concept, so a concept page
 * downloads only its own concept's code. Only ConceptLoader imports this.
 *
 * next/dynamic must be called in a Client Component for the split to happen (a Server
 * Component's dynamic import is not code-split). ssr stays on (the default), so each
 * concept is still prerendered into the static HTML.
 */
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { RegisteredSlug } from "./registry";

// Typed by RegisteredSlug: a missing or extra entry fails the TypeScript build.
export const CONCEPT_COMPONENTS: Record<RegisteredSlug, ComponentType> = {
  "negative-numbers": dynamic(() => import("@/concepts/negative-numbers")),
  fractions: dynamic(() => import("@/concepts/fractions")),
  inequalities: dynamic(() => import("@/concepts/inequalities")),
  polynomials: dynamic(() => import("@/concepts/polynomials")),
  "sequences-and-sums": dynamic(() => import("@/concepts/sequences-and-sums")),
  "graph-transformations": dynamic(() => import("@/concepts/graph-transformations")),
  "ratios-and-percentages": dynamic(() => import("@/concepts/ratios-and-percentages")),
  "coordinate-plane": dynamic(() => import("@/concepts/coordinate-plane")),
  functions: dynamic(() => import("@/concepts/functions")),
  "solving-equations": dynamic(() => import("@/concepts/solving-equations")),
  slope: dynamic(() => import("@/concepts/slope")),
  quadratics: dynamic(() => import("@/concepts/quadratics")),
  "exponential-growth": dynamic(() => import("@/concepts/exponential-growth")),
  logarithms: dynamic(() => import("@/concepts/logarithms")),
  "pythagorean-theorem": dynamic(() => import("@/concepts/pythagorean-theorem")),
  "unit-circle": dynamic(() => import("@/concepts/unit-circle")),
  "sine-waves": dynamic(() => import("@/concepts/sine-waves")),

  limits: dynamic(() => import("@/concepts/limits")),
  continuity: dynamic(() => import("@/concepts/continuity")),
  derivative: dynamic(() => import("@/concepts/derivative")),
  "derivative-rules": dynamic(() => import("@/concepts/derivative-rules")),
  "derivatives-exp-log-sin": dynamic(() => import("@/concepts/derivatives-exp-log-sin")),
  "maxima-minima": dynamic(() => import("@/concepts/maxima-minima")),
  "mean-value-theorem": dynamic(() => import("@/concepts/mean-value-theorem")),
  "integral-as-area": dynamic(() => import("@/concepts/integral-as-area")),
  "fundamental-theorem": dynamic(() => import("@/concepts/fundamental-theorem")),
  "substitution-and-parts": dynamic(() => import("@/concepts/substitution-and-parts")),
  "improper-integrals": dynamic(() => import("@/concepts/improper-integrals")),
  vectors: dynamic(() => import("@/concepts/vectors")),
  "dot-product": dynamic(() => import("@/concepts/dot-product")),
  "matrix-transformation": dynamic(() => import("@/concepts/matrix-transformation")),
  determinant: dynamic(() => import("@/concepts/determinant")),
  "matrix-multiplication": dynamic(() => import("@/concepts/matrix-multiplication")),
  eigenvectors: dynamic(() => import("@/concepts/eigenvectors")),
  "mean-median": dynamic(() => import("@/concepts/mean-median")),
  spread: dynamic(() => import("@/concepts/spread")),
  probability: dynamic(() => import("@/concepts/probability")),
  counting: dynamic(() => import("@/concepts/counting")),
  "conditional-probability": dynamic(() => import("@/concepts/conditional-probability")),
  "expected-value": dynamic(() => import("@/concepts/expected-value")),
  binomial: dynamic(() => import("@/concepts/binomial")),
  "normal-distribution": dynamic(() => import("@/concepts/normal-distribution")),
  "complex-numbers": dynamic(() => import("@/concepts/complex-numbers")),
  "eulers-formula": dynamic(() => import("@/concepts/eulers-formula")),
  "fourier-series": dynamic(() => import("@/concepts/fourier-series")),
  "slope-fields": dynamic(() => import("@/concepts/slope-fields")),
  gradient: dynamic(() => import("@/concepts/gradient")),
  "gradient-descent": dynamic(() => import("@/concepts/gradient-descent")),
  "tangent-plane": dynamic(() => import("@/concepts/tangent-plane")),
  "chain-rule": dynamic(() => import("@/concepts/chain-rule")),
  "critical-points": dynamic(() => import("@/concepts/critical-points")),
  "lagrange-multipliers": dynamic(() => import("@/concepts/lagrange-multipliers")),
  "double-integrals": dynamic(() => import("@/concepts/double-integrals")),
  "vector-fields": dynamic(() => import("@/concepts/vector-fields")),
  "divergence-curl": dynamic(() => import("@/concepts/divergence-curl")),
  "greens-theorem": dynamic(() => import("@/concepts/greens-theorem")),
};
