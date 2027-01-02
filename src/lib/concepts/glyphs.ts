/**
 * slug → the concept's glyph (its folder's glyph.tsx), the small decorative picture on library cards.
 * Optional per concept: a concept without an entry gets the lens glyph. Server-safe (plain SVG, no hooks).
 */
import { createElement, type ReactElement } from "react";
import { LensGlyph } from "@/components/glyph/LensGlyph";
import type { GlyphComponent } from "@/components/glyph/kit";
import { Glyph as binomial } from "@/concepts/binomial/glyph";
import { Glyph as chainRule } from "@/concepts/chain-rule/glyph";
import { Glyph as complexNumbers } from "@/concepts/complex-numbers/glyph";
import { Glyph as conditionalProbability } from "@/concepts/conditional-probability/glyph";
import { Glyph as continuity } from "@/concepts/continuity/glyph";
import { Glyph as coordinatePlane } from "@/concepts/coordinate-plane/glyph";
import { Glyph as counting } from "@/concepts/counting/glyph";
import { Glyph as criticalPoints } from "@/concepts/critical-points/glyph";
import { Glyph as derivative } from "@/concepts/derivative/glyph";
import { Glyph as derivativeRules } from "@/concepts/derivative-rules/glyph";
import { Glyph as derivativesExpLogSin } from "@/concepts/derivatives-exp-log-sin/glyph";
import { Glyph as determinant } from "@/concepts/determinant/glyph";
import { Glyph as divergenceCurl } from "@/concepts/divergence-curl/glyph";
import { Glyph as dotProduct } from "@/concepts/dot-product/glyph";
import { Glyph as doubleIntegrals } from "@/concepts/double-integrals/glyph";
import { Glyph as eigenvectors } from "@/concepts/eigenvectors/glyph";
import { Glyph as eulersFormula } from "@/concepts/eulers-formula/glyph";
import { Glyph as expectedValue } from "@/concepts/expected-value/glyph";
import { Glyph as exponentialGrowth } from "@/concepts/exponential-growth/glyph";
import { Glyph as fourierSeries } from "@/concepts/fourier-series/glyph";
import { Glyph as fractions } from "@/concepts/fractions/glyph";
import { Glyph as inequalities } from "@/concepts/inequalities/glyph";
import { Glyph as polynomials } from "@/concepts/polynomials/glyph";
import { Glyph as sequencesAndSums } from "@/concepts/sequences-and-sums/glyph";
import { Glyph as graphTransformations } from "@/concepts/graph-transformations/glyph";
import { Glyph as ratiosAndPercentages } from "@/concepts/ratios-and-percentages/glyph";
import { Glyph as functions } from "@/concepts/functions/glyph";
import { Glyph as fundamentalTheorem } from "@/concepts/fundamental-theorem/glyph";
import { Glyph as gradient } from "@/concepts/gradient/glyph";
import { Glyph as gradientDescent } from "@/concepts/gradient-descent/glyph";
import { Glyph as greensTheorem } from "@/concepts/greens-theorem/glyph";
import { Glyph as improperIntegrals } from "@/concepts/improper-integrals/glyph";
import { Glyph as integralAsArea } from "@/concepts/integral-as-area/glyph";
import { Glyph as lagrangeMultipliers } from "@/concepts/lagrange-multipliers/glyph";
import { Glyph as limits } from "@/concepts/limits/glyph";
import { Glyph as logarithms } from "@/concepts/logarithms/glyph";
import { Glyph as matrixMultiplication } from "@/concepts/matrix-multiplication/glyph";
import { Glyph as matrixTransformation } from "@/concepts/matrix-transformation/glyph";
import { Glyph as maximaMinima } from "@/concepts/maxima-minima/glyph";
import { Glyph as meanMedian } from "@/concepts/mean-median/glyph";
import { Glyph as meanValueTheorem } from "@/concepts/mean-value-theorem/glyph";
import { Glyph as negativeNumbers } from "@/concepts/negative-numbers/glyph";
import { Glyph as normalDistribution } from "@/concepts/normal-distribution/glyph";
import { Glyph as probability } from "@/concepts/probability/glyph";
import { Glyph as pythagoreanTheorem } from "@/concepts/pythagorean-theorem/glyph";
import { Glyph as quadratics } from "@/concepts/quadratics/glyph";
import { Glyph as sineWaves } from "@/concepts/sine-waves/glyph";
import { Glyph as slope } from "@/concepts/slope/glyph";
import { Glyph as slopeFields } from "@/concepts/slope-fields/glyph";
import { Glyph as solvingEquations } from "@/concepts/solving-equations/glyph";
import { Glyph as spread } from "@/concepts/spread/glyph";
import { Glyph as substitutionAndParts } from "@/concepts/substitution-and-parts/glyph";
import { Glyph as tangentPlane } from "@/concepts/tangent-plane/glyph";
import { Glyph as unitCircle } from "@/concepts/unit-circle/glyph";
import { Glyph as vectorFields } from "@/concepts/vector-fields/glyph";
import { Glyph as vectors } from "@/concepts/vectors/glyph";

const GLYPHS: Readonly<Record<string, GlyphComponent>> = {
  "negative-numbers": negativeNumbers,
  fractions,
  "ratios-and-percentages": ratiosAndPercentages,
  "graph-transformations": graphTransformations,
  inequalities,
  polynomials,
  "sequences-and-sums": sequencesAndSums,
  "coordinate-plane": coordinatePlane,
  functions,
  "solving-equations": solvingEquations,
  slope,
  quadratics,
  "exponential-growth": exponentialGrowth,
  logarithms,
  "pythagorean-theorem": pythagoreanTheorem,
  "unit-circle": unitCircle,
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
  vectors,
  "dot-product": dotProduct,
  "matrix-transformation": matrixTransformation,
  determinant,
  "matrix-multiplication": matrixMultiplication,
  eigenvectors,
  "mean-median": meanMedian,
  spread,
  probability,
  counting,
  "conditional-probability": conditionalProbability,
  "expected-value": expectedValue,
  binomial,
  "normal-distribution": normalDistribution,
  "sine-waves": sineWaves,
  "complex-numbers": complexNumbers,
  "eulers-formula": eulersFormula,
  "fourier-series": fourierSeries,
  "slope-fields": slopeFields,
  gradient,
  "gradient-descent": gradientDescent,
  "tangent-plane": tangentPlane,
  "chain-rule": chainRule,
  "critical-points": criticalPoints,
  "lagrange-multipliers": lagrangeMultipliers,
  "double-integrals": doubleIntegrals,
  "vector-fields": vectorFields,
  "divergence-curl": divergenceCurl,
  "greens-theorem": greensTheorem,
};

/** The concept's glyph as an element (the lens glyph when it has none). */
export function conceptGlyph(slug: string, className?: string): ReactElement {
  return createElement(GLYPHS[slug] ?? LensGlyph, { className });
}
