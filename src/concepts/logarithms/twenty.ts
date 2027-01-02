// The game in the aside about twenty questions. No React, so Node can check it.

export const MOST = 1_000_000;
export const QUESTIONS = 20;

export interface Game {
  /** The number is from lo to hi. */
  lo: number;
  hi: number;
  asked: number;
}
export const START: Game = { lo: 1, hi: MOST, asked: 0 };
export const left = (g: Game) => g.hi - g.lo + 1;
/** The question is always "is it above this number?". It splits what is left into two halves, as evenly as possible. */
export const middle = (g: Game) => Math.floor((g.lo + g.hi) / 2);
export const answer = (g: Game, above: boolean): Game => (left(g) === 1 ? g : above ? { ...g, lo: middle(g) + 1, asked: g.asked + 1 } : { ...g, hi: middle(g), asked: g.asked + 1 });
/** The smallest k with 2ᵏ ≥ n: that many questions are always enough for n numbers. */
export function enough(n: number): number {
  let k = 0;
  while (2 ** k < n) k++;
  return k;
}
