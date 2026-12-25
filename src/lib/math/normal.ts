// The normal distribution. Pure, no imports, so Node can run it directly.
// Every value from here is a rounded decimal: show it with "≈".

const SQRT_2PI = Math.sqrt(2 * Math.PI);

/** The height of the normal curve with mean mu and standard deviation sigma at x. */
export function normalPdf(x: number, mu = 0, sigma = 1): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * SQRT_2PI);
}

/**
 * Φ(z), the area under the standard normal curve to the left of z, by Marsaglia's series
 * Φ(z) = 1/2 + φ(z)·(z + z³/3 + z⁵/(3·5) + z⁷/(3·5·7) + …). All terms have the same sign, so nothing
 * cancels, and the absolute error stays near 1e-15. Past |z| = 9 the tail is below 1e-18.
 * (That is absolute accuracy: a far tail area such as 1 − Φ(8) has few correct digits.)
 */
export function normalCdf(z: number): number {
  if (Number.isNaN(z)) return NaN;
  if (z <= -9) return 0;
  if (z >= 9) return 1;
  let term = z;
  let sum = z;
  let last = NaN;
  for (let k = 3; sum !== last; k += 2) {
    last = sum;
    term *= (z * z) / k;
    sum += term;
  }
  return 0.5 + sum * normalPdf(z);
}

/** The area under the normal curve between a and b (a ≤ b): the chance of a value in that range. */
export function normalBetween(a: number, b: number, mu = 0, sigma = 1): number {
  return normalCdf((b - mu) / sigma) - normalCdf((a - mu) / sigma);
}
