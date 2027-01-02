/**
 * slug → Theory (server only). The concept page imports this; client code never does, so theory text
 * is prerendered into the HTML and never shipped in a client chunk. A concept without an entry shows
 * no Theory section.
 */
import "server-only";
import { theory as binomial } from "@/concepts/binomial/theory";
import { theory as chainRule } from "@/concepts/chain-rule/theory";
import { theory as complexNumbers } from "@/concepts/complex-numbers/theory";
import { theory as conditionalProbability } from "@/concepts/conditional-probability/theory";
import { theory as continuity } from "@/concepts/continuity/theory";
import { theory as coordinatePlane } from "@/concepts/coordinate-plane/theory";
import { theory as counting } from "@/concepts/counting/theory";
import { theory as criticalPoints } from "@/concepts/critical-points/theory";
import { theory as derivative } from "@/concepts/derivative/theory";
import { theory as derivativeRules } from "@/concepts/derivative-rules/theory";
import { theory as derivativesExpLogSin } from "@/concepts/derivatives-exp-log-sin/theory";
import { theory as determinant } from "@/concepts/determinant/theory";
import { theory as divergenceCurl } from "@/concepts/divergence-curl/theory";
import { theory as dotProduct } from "@/concepts/dot-product/theory";
import { theory as doubleIntegrals } from "@/concepts/double-integrals/theory";
import { theory as eigenvectors } from "@/concepts/eigenvectors/theory";
import { theory as eulersFormula } from "@/concepts/eulers-formula/theory";
import { theory as expectedValue } from "@/concepts/expected-value/theory";
import { theory as exponentialGrowth } from "@/concepts/exponential-growth/theory";
import { theory as fourierSeries } from "@/concepts/fourier-series/theory";
import { theory as fractions } from "@/concepts/fractions/theory";
import { theory as inequalities } from "@/concepts/inequalities/theory";
import { theory as polynomials } from "@/concepts/polynomials/theory";
import { theory as sequencesAndSums } from "@/concepts/sequences-and-sums/theory";
import { theory as graphTransformations } from "@/concepts/graph-transformations/theory";
import { theory as ratiosAndPercentages } from "@/concepts/ratios-and-percentages/theory";
import { theory as functions } from "@/concepts/functions/theory";
import { theory as fundamentalTheorem } from "@/concepts/fundamental-theorem/theory";
import { theory as gradient } from "@/concepts/gradient/theory";
import { theory as gradientDescent } from "@/concepts/gradient-descent/theory";
import { theory as greensTheorem } from "@/concepts/greens-theorem/theory";
import { theory as improperIntegrals } from "@/concepts/improper-integrals/theory";
import { theory as integralAsArea } from "@/concepts/integral-as-area/theory";
import { theory as lagrangeMultipliers } from "@/concepts/lagrange-multipliers/theory";
import { theory as limits } from "@/concepts/limits/theory";
import { theory as logarithms } from "@/concepts/logarithms/theory";
import { theory as matrixMultiplication } from "@/concepts/matrix-multiplication/theory";
import { theory as matrixTransformation } from "@/concepts/matrix-transformation/theory";
import { theory as maximaMinima } from "@/concepts/maxima-minima/theory";
import { theory as meanMedian } from "@/concepts/mean-median/theory";
import { theory as meanValueTheorem } from "@/concepts/mean-value-theorem/theory";
import { theory as negativeNumbers } from "@/concepts/negative-numbers/theory";
import { theory as normalDistribution } from "@/concepts/normal-distribution/theory";
import { theory as probability } from "@/concepts/probability/theory";
import { theory as pythagoreanTheorem } from "@/concepts/pythagorean-theorem/theory";
import { theory as quadratics } from "@/concepts/quadratics/theory";
import { theory as sineWaves } from "@/concepts/sine-waves/theory";
import { theory as slope } from "@/concepts/slope/theory";
import { theory as slopeFields } from "@/concepts/slope-fields/theory";
import { theory as solvingEquations } from "@/concepts/solving-equations/theory";
import { theory as spread } from "@/concepts/spread/theory";
import { theory as substitutionAndParts } from "@/concepts/substitution-and-parts/theory";
import { theory as tangentPlane } from "@/concepts/tangent-plane/theory";
import { theory as unitCircle } from "@/concepts/unit-circle/theory";
import { theory as vectorFields } from "@/concepts/vector-fields/theory";
import { theory as vectors } from "@/concepts/vectors/theory";
import type { RegisteredSlug } from "./registry";
import type { ConceptTheory } from "./types";

export const THEORIES: Partial<Record<RegisteredSlug, ConceptTheory<unknown>>> = {
  limits,
  continuity,
  derivative,
  "derivative-rules": derivativeRules,
  "derivatives-exp-log-sin": derivativesExpLogSin,
  "maxima-minima": maximaMinima,
  "mean-value-theorem": meanValueTheorem,
  "integral-as-area": integralAsArea,
  "fundamental-theorem": fundamentalTheorem,
  "substitution-and-parts": substitutionAndParts,
  "improper-integrals": improperIntegrals,

  // Phase 3b
  quadratics,
  "pythagorean-theorem": pythagoreanTheorem,
  "unit-circle": unitCircle,

  // Phase 3c
  "dot-product": dotProduct,
  "matrix-multiplication": matrixMultiplication,

  // T3a
  "coordinate-plane": coordinatePlane,
  functions,
  slope,

  // T3b
  vectors,
  "matrix-transformation": matrixTransformation,
  determinant,
  eigenvectors,

  // Phase 4a
  "mean-median": meanMedian,
  spread,
  probability,

  // Phase 4b
  counting,
  "conditional-probability": conditionalProbability,
  "expected-value": expectedValue,

  // Phase 4c
  binomial,
  "normal-distribution": normalDistribution,

  // Phase 5a
  "sine-waves": sineWaves,
  "complex-numbers": complexNumbers,
  "eulers-formula": eulersFormula,
  "fourier-series": fourierSeries,
  "slope-fields": slopeFields,
  gradient,
  "gradient-descent": gradientDescent,

  // Phase Fa
  "negative-numbers": negativeNumbers,
  fractions,
  "solving-equations": solvingEquations,

  // Phase Fb
  "exponential-growth": exponentialGrowth,
  logarithms,
  "tangent-plane": tangentPlane,
  "chain-rule": chainRule,
  "critical-points": criticalPoints,
  "lagrange-multipliers": lagrangeMultipliers,
  "double-integrals": doubleIntegrals,
  "vector-fields": vectorFields,
  "divergence-curl": divergenceCurl,
  "greens-theorem": greensTheorem,

  // Phase R, foundations
  "ratios-and-percentages": ratiosAndPercentages,
  "graph-transformations": graphTransformations,
  inequalities,
  polynomials,
  "sequences-and-sums": sequencesAndSums,
};
