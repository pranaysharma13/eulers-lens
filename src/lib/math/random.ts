// Seeded randomness for simulations. Pure, no imports, so Node can run it directly.
//
// Every simulated result is a function of (seed, n) only, so Back and Next, a reload, the server and the
// browser all give the same run. Never call Math.random() or Date.now() for something a page draws.

/** Returns numbers in [0, 1), always the same sequence for the same seed. */
export type Rng = () => number;

/** The mulberry32 generator (32-bit state). Good enough to draw simulations; not for cryptography. */
export function mulberry32(seed: number): Rng {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fair die: 1 to 6. */
export const rollDie = (rng: Rng): number => 1 + Math.floor(rng() * 6);

/** True with probability p. */
export const flip = (rng: Rng, p: number): boolean => rng() < p;

/** The first n results of an experiment. A longer run with the same seed starts with the same results. */
export function sample<T>(seed: number, n: number, trial: (rng: Rng) => T): T[] {
  const rng = mulberry32(seed);
  return Array.from({ length: n }, () => trial(rng));
}
