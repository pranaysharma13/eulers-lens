// Pure math for the counting page. No React, so Node can check it.
// Everything here is a whole number, so every "=" on the page is exact. Animations only move dots; no number changes.

import { choose } from "@/lib/math/exact";

/** Two small trees, the 336 ordered picks, every pizza with the same number of toppings, or Pascal's triangle. */
export type CountView = "outfits" | "books" | "picks" | "pizzas" | "triangle";

export interface CountState {
  view: CountView;
  shirts: number;
  trousers: number;
  books: number;
  /** The outlined pizza among the 56 with three toppings (picture "picks"). */
  block: number;
  /** 0 = the 336 picks in rows by first topping, 1 = gathered into 56 blocks of 6. */
  group: number;
  /** The outlined pizza's toppings (picture "pizzas"), in increasing order. */
  on: readonly number[];
  /** 0 = pizzas as they are, 1 = every topping swapped: on becomes off, off becomes on. */
  flip: number;
  /** The selected number in Pascal's triangle, and how many rows are drawn below row 0. */
  n: number;
  k: number;
  rows: number;
}

export type CountControl = "view" | "clothes" | "books" | "block" | "group" | "toppings" | "flip" | "cell";

export const TOPPINGS = ["mushroom", "olive", "pepper", "corn", "basil", "spinach", "tomato", "garlic"] as const;
export const LETTERS = TOPPINGS.map((t) => t[0].toUpperCase());
export const MAX_SHIRTS = 4;
export const MAX_TROUSERS = 6;
export const MAX_BOOKS = 4;
export const MAX_ROW = 10;

/** All ways to pick k of the 8 toppings, each in increasing order, listed like words in a dictionary. */
export function pizzasWith(k: number): number[][] {
  const out: number[][] = [];
  const go = (from: number, picked: number[]) => {
    if (picked.length === k) {
      out.push(picked);
      return;
    }
    for (let i = from; i < 8; i++) go(i + 1, [...picked, i]);
  };
  go(0, []);
  return out;
}

export const offOf = (on: readonly number[]) => TOPPINGS.map((_, i) => i).filter((i) => !on.includes(i));

export const TRIOS: readonly (readonly number[])[] = pizzasWith(3);

export interface Pick3 {
  toppings: readonly [number, number, number];
  /** The pizza it makes: an index into TRIOS. */
  pizza: number;
  /** Its place among the 6 orders of that pizza. */
  place: number;
}

/** The 8 · 7 · 6 = 336 ways to pick three different toppings one after another. The first 42 start with mushroom, and so on. */
export const PICKS: readonly Pick3[] = (() => {
  const seen = TRIOS.map(() => 0);
  const index = new Map(TRIOS.map((t, i) => [t.join(), i]));
  const out: Pick3[] = [];
  for (let a = 0; a < 8; a++)
    for (let b = 0; b < 8; b++)
      for (let c = 0; c < 8; c++) {
        if (a === b || a === c || b === c) continue;
        const pizza = index.get([a, b, c].sort((x, y) => x - y).join())!;
        out.push({ toppings: [a, b, c], pizza, place: seen[pizza]++ });
      }
  return out;
})();

/** "MOP, MPO, OMP, …": the six orders of one pizza. */
export const ordersOf = (pizza: number) => PICKS.filter((p) => p.pizza === pizza).map((p) => p.toppings.map((t) => LETTERS[t]).join(""));

export const listOf = (xs: readonly string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
export const namesOf = (on: readonly number[]) => (on.length === 0 ? "no toppings" : listOf(on.map((i) => TOPPINGS[i])));

/** The toppings on the outlined pizza as drawn: swapped once the flip is complete. */
export const shownOn = (s: CountState): readonly number[] => (s.flip === 1 ? offOf(s.on) : s.on);

export const entry = (n: number, k: number): number => Number(choose(n, k));

export function toggleTopping(s: CountState, i: number): CountState {
  const now = shownOn(s);
  const on = now.includes(i) ? now.filter((x) => x !== i) : [...now, i].sort((a, b) => a - b);
  return { ...s, on, flip: 0 };
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const whole = (x: number, lo: number, hi: number) => clamp(Math.round(x), lo, hi);

export function normalize(next: CountState): CountState {
  const rows = whole(next.rows, 0, MAX_ROW);
  const n = whole(next.n, 0, rows);
  return {
    ...next,
    shirts: whole(next.shirts, 1, MAX_SHIRTS),
    trousers: whole(next.trousers, 1, MAX_TROUSERS),
    books: whole(next.books, 1, MAX_BOOKS),
    block: whole(next.block, 0, TRIOS.length - 1),
    group: clamp(next.group, 0, 1),
    flip: clamp(next.flip, 0, 1),
    rows,
    n,
    k: whole(next.k, 0, n),
  };
}

export function interpolate(from: CountState, to: CountState, t: number): CountState {
  const lerp = (a: number, b: number) => Math.round((a + (b - a) * t) * 1000) / 1000;
  return { ...to, group: lerp(from.group, to.group), flip: lerp(from.flip, to.flip) };
}

export const initialState: CountState = {
  view: "triangle",
  shirts: 3,
  trousers: 4,
  books: 4,
  block: 0,
  group: 0,
  on: [0, 1, 2],
  flip: 0,
  n: 8,
  k: 3,
  rows: MAX_ROW,
};
