/**
 * Concept metas only: server-safe, no components. The home page, search, links and
 * metadata read this. The slug → component map lives in components.ts (client side,
 * one lazily loaded chunk per concept), and the
 * compiler checks that the two lists match.
 */
import { meta as binomial } from "@/concepts/binomial/meta";
import { meta as chainRule } from "@/concepts/chain-rule/meta";
import { meta as complexNumbers } from "@/concepts/complex-numbers/meta";
import { meta as conditionalProbability } from "@/concepts/conditional-probability/meta";
import { meta as continuity } from "@/concepts/continuity/meta";
import { meta as coordinatePlane } from "@/concepts/coordinate-plane/meta";
import { meta as counting } from "@/concepts/counting/meta";
import { meta as criticalPoints } from "@/concepts/critical-points/meta";
import { meta as derivative } from "@/concepts/derivative/meta";
import { meta as derivativeRules } from "@/concepts/derivative-rules/meta";
import { meta as derivativesExpLogSin } from "@/concepts/derivatives-exp-log-sin/meta";
import { meta as determinant } from "@/concepts/determinant/meta";
import { meta as divergenceCurl } from "@/concepts/divergence-curl/meta";
import { meta as dotProduct } from "@/concepts/dot-product/meta";
import { meta as doubleIntegrals } from "@/concepts/double-integrals/meta";
import { meta as eigenvectors } from "@/concepts/eigenvectors/meta";
import { meta as eulersFormula } from "@/concepts/eulers-formula/meta";
import { meta as expectedValue } from "@/concepts/expected-value/meta";
import { meta as exponentialGrowth } from "@/concepts/exponential-growth/meta";
import { meta as fourierSeries } from "@/concepts/fourier-series/meta";
import { meta as fractions } from "@/concepts/fractions/meta";
import { meta as inequalities } from "@/concepts/inequalities/meta";
import { meta as polynomials } from "@/concepts/polynomials/meta";
import { meta as sequencesAndSums } from "@/concepts/sequences-and-sums/meta";
import { meta as graphTransformations } from "@/concepts/graph-transformations/meta";
import { meta as ratiosAndPercentages } from "@/concepts/ratios-and-percentages/meta";
import { meta as functions } from "@/concepts/functions/meta";
import { meta as fundamentalTheorem } from "@/concepts/fundamental-theorem/meta";
import { meta as gradient } from "@/concepts/gradient/meta";
import { meta as gradientDescent } from "@/concepts/gradient-descent/meta";
import { meta as greensTheorem } from "@/concepts/greens-theorem/meta";
import { meta as improperIntegrals } from "@/concepts/improper-integrals/meta";
import { meta as integralAsArea } from "@/concepts/integral-as-area/meta";
import { meta as lagrangeMultipliers } from "@/concepts/lagrange-multipliers/meta";
import { meta as limits } from "@/concepts/limits/meta";
import { meta as logarithms } from "@/concepts/logarithms/meta";
import { meta as matrixMultiplication } from "@/concepts/matrix-multiplication/meta";
import { meta as matrixTransformation } from "@/concepts/matrix-transformation/meta";
import { meta as maximaMinima } from "@/concepts/maxima-minima/meta";
import { meta as meanMedian } from "@/concepts/mean-median/meta";
import { meta as meanValueTheorem } from "@/concepts/mean-value-theorem/meta";
import { meta as negativeNumbers } from "@/concepts/negative-numbers/meta";
import { meta as normalDistribution } from "@/concepts/normal-distribution/meta";
import { meta as probability } from "@/concepts/probability/meta";
import { meta as pythagoreanTheorem } from "@/concepts/pythagorean-theorem/meta";
import { meta as quadratics } from "@/concepts/quadratics/meta";
import { meta as sineWaves } from "@/concepts/sine-waves/meta";
import { meta as slope } from "@/concepts/slope/meta";
import { meta as slopeFields } from "@/concepts/slope-fields/meta";
import { meta as solvingEquations } from "@/concepts/solving-equations/meta";
import { meta as spread } from "@/concepts/spread/meta";
import { meta as substitutionAndParts } from "@/concepts/substitution-and-parts/meta";
import { meta as tangentPlane } from "@/concepts/tangent-plane/meta";
import { meta as unitCircle } from "@/concepts/unit-circle/meta";
import { meta as vectorFields } from "@/concepts/vector-fields/meta";
import { meta as vectors } from "@/concepts/vectors/meta";
import { PLANNED_TITLES, humanizeSlug } from "./planned";
import { searchConcepts as searchIn } from "./search";
import { LEVELS, type ConceptMeta, type Level } from "./types";

export const CONCEPT_METAS = [
  negativeNumbers,
  fractions,
  ratiosAndPercentages,
  coordinatePlane,
  functions,
  solvingEquations,
  slope,
  graphTransformations,
  quadratics,
  inequalities,
  polynomials,
  exponentialGrowth,
  logarithms,
  sequencesAndSums,
  pythagoreanTheorem,
  unitCircle,
  sineWaves,

  limits,
  continuity,
  derivative,
  derivativeRules,
  derivativesExpLogSin,
  maximaMinima,
  meanValueTheorem,
  integralAsArea,
  fundamentalTheorem,
  substitutionAndParts,
  improperIntegrals,
  vectors,
  dotProduct,
  matrixTransformation,
  determinant,
  matrixMultiplication,
  eigenvectors,

  meanMedian,
  spread,
  probability,
  counting,
  conditionalProbability,
  expectedValue,
  binomial,
  normalDistribution,
  complexNumbers,
  eulersFormula,
  fourierSeries,
  slopeFields,
  gradientDescent,

  gradient,
  tangentPlane,
  chainRule,
  criticalPoints,
  lagrangeMultipliers,
  doubleIntegrals,
  vectorFields,
  divergenceCurl,
  greensTheorem,
] as const;

export type RegisteredSlug = (typeof CONCEPT_METAS)[number]["slug"];

const BY_SLUG = new Map<string, ConceptMeta>(CONCEPT_METAS.map((m) => [m.slug, m]));

export function isRegisteredSlug(slug: string): slug is RegisteredSlug {
  return BY_SLUG.has(slug);
}

export function getConceptMeta(slug: string): ConceptMeta | undefined {
  return BY_SLUG.get(slug);
}

/** Every level in display order, each with its concepts sorted by `order`. */
export function getConceptsByLevel(): { id: Level; name: string; concepts: ConceptMeta[] }[] {
  return LEVELS.map((l) => ({
    id: l.id,
    name: l.name,
    concepts: CONCEPT_METAS.filter((m) => m.level === l.id).sort((a, b) => a.order - b.order),
  }));
}

export function searchConcepts(query: string): ConceptMeta[] {
  return searchIn(CONCEPT_METAS, query);
}

export interface ResolvedLink {
  slug: string;
  title: string;
  available: boolean;
}

export function resolveLinks(slugs: readonly string[]): ResolvedLink[] {
  return slugs.map((slug) => {
    const m = BY_SLUG.get(slug);
    return m
      ? { slug, title: m.title, available: true }
      : { slug, title: PLANNED_TITLES[slug] ?? humanizeSlug(slug), available: false };
  });
}
