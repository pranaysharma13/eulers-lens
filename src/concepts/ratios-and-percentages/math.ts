// Pure math for ratios and percentages. No React, so Node can check it.
//
// The map has the scale 1 : 50,000, so 1 cm stands for 500 m, or half a kilometer. A percent p is the factor 1 + p/100 when it is a
// change. All the sliders sit on grids where the products are plain decimals.

import { num, tidy } from "@/lib/math/terms";

export type View = "scale" | "percent";
/** What the picture shows. Scale: ruler, shapes, guess, copies, answer. Percent: sheet, updown, before, points. */
export type Look = "ruler" | "shapes" | "guess" | "copies" | "answer" | "sheet" | "updown" | "before" | "points" | "free";
export type ShapeName = "rectangle" | "triangle" | "boot";

export interface RatioState {
  look: Look;
  view: View;
  /** Length of the ruler on the map, in cm. */
  cm: number;
  /** The factor for every length. */
  k: number;
  shape: ShapeName;
  /** Colored squares: of the sheet of 100, or of the 12 on the map. Shown in whole squares. */
  n: number;
  /** The copier's setting, in percent. */
  copy: number;
  price: number;
  /** Two changes in a row, in percent. */
  p1: number;
  p2: number;
  /** The new rate that is compared with 4%. */
  rate: number;
}
export type RatioControl = "view" | "shape" | "cm" | "k" | "n" | "count" | "copy" | "price" | "p1" | "p2" | "rate";

export const SCALE = 50000;
export const CM_MAX = 5;
export const CM_STEP = 0.5;
export const K_MIN = 0.5;
export const K_MAX = 4;
export const K_STEP = 0.25;
/** The step about equal ratios draws rectangles up to 8 by 6. */
export const SHAPES_MIN = 0.25;
export const SHAPES_MAX = 2;
export const COPY_MAX = 150;
export const P_MIN = -50;
export const P_MAX = 100;
export const P_STEP = 5;
export const PRICE_MIN = 10;
export const PRICE_MAX = 200;
export const OLD_RATE = 4;
export const RATE_MAX = 12;
export const PARK = [4, 3] as const;
export const PARK_SQUARES = PARK[0] * PARK[1];
/** The sale in the step "What was it before?". */
export const SALE = 60;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;
export const snapTo = (v: number, step: number, lo: number, hi: number) => tidy(clamp(Math.round(v / step) * step, lo, hi));

/** 1 cm on the map is half a kilometer. */
export const km = (cm: number) => (cm * SCALE) / 100000;
/** A map square of 1 cm by 1 cm is 1/4 km². */
export const km2 = (cm2: number) => cm2 * km(1) ** 2;

/** Shapes that all fit into 4 by 3, with a corner at (0, 0) and the bottom side from 0 to 4. */
export interface Shape {
  label: string;
  corners: readonly (readonly [number, number])[];
  area: number;
  /** How far the shape reaches to the right at a height, and up at a place. For the grid lines inside. */
  reach: (y: number) => number;
  rise: (x: number) => number;
}
export const SHAPES: Record<ShapeName, Shape> = {
  rectangle: { label: "Rectangle", corners: [[0, 0], [4, 0], [4, 3], [0, 3]], area: 12, reach: () => 4, rise: () => 3 },
  triangle: { label: "Triangle", corners: [[0, 0], [4, 0], [0, 3]], area: 6, reach: (y) => 4 * (1 - y / 3), rise: (x) => 3 * (1 - x / 4) },
  boot: { label: "Boot", corners: [[0, 0], [4, 0], [4, 1], [2, 1], [2, 3], [0, 3]], area: 8, reach: (y) => (y > 1 ? 2 : 4), rise: (x) => (x < 2 ? 3 : 1) },
};
export const SHAPE_NAMES = Object.keys(SHAPES) as ShapeName[];

/** The factor of a change of p percent. */
export const factorOf = (p: number) => tidy(1 + p / 100);
export const afterFirst = (s: Pick<RatioState, "price" | "p1">) => tidy(s.price * factorOf(s.p1));
export const afterBoth = (s: Pick<RatioState, "price" | "p1" | "p2">) => tidy(s.price * factorOf(s.p1) * factorOf(s.p2));
export const bothFactors = (s: Pick<RatioState, "p1" | "p2">) => tidy(factorOf(s.p1) * factorOf(s.p2));
/** Whole squares only, so the picture and the text always agree while it moves. */
export const whole = (n: number) => Math.floor(n + 1e-9);
/** By how many percent the new rate differs from the old one. */
export const rateChange = (rate: number) => ((whole(rate) - OLD_RATE) / OLD_RATE) * 100;
/** Width of the copied sheet, in old squares. Its area in old squares is the square of this. */
export const copyWide = (copy: number) => tidy(copy / 10);

// ---------- texts ----------

/** "$60", "$93.75", "≈ $74.81" */
export function money(v: number): string {
  const cents = tidy(Math.abs(v) * 100);
  const exact = Math.abs(cents - Math.round(cents)) < 1e-7;
  const r = Math.round(cents);
  const t = (r / 100).toFixed(r % 100 === 0 ? 0 : 2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${exact ? "" : "≈ "}${v < 0 ? "−" : ""}$${t}`;
}
/** "= $60", "≈ $74.81" */
export const moneyEq = (v: number): string => (money(v).startsWith("≈") ? money(v) : `= ${money(v)}`);
/** "25% up", "20% off", "no change" */
export const changeText = (p: number): string => (tidy(p) === 0 ? "no change" : p > 0 ? `${num(p)}% up` : `${num(-p)}% off`);
/** "4 : 3", "≈ 3.998 : 2.998": one sign in front speaks for both numbers. */
export const pairText = (a: number, b: number): string => {
  const t = `${num(a)} : ${num(b)}`;
  return t.includes("≈") ? `≈ ${t.replace(/≈ /g, "")}` : t;
};
/** Only this cut undoes the rise of 25%. At the start of the step nothing has happened yet, so it isn't "back" there. */
export const backAgain = (s: Pick<RatioState, "p1" | "p2">): boolean => s.p1 === 25 && s.p2 === -20;
/** "+25%", "−6.25%", "0%": what two changes do together. */
export const signed = (p: number): string => (tidy(p) === 0 ? "0%" : `${num(Math.abs(p)).startsWith("≈") ? "≈ " : ""}${p < 0 ? "−" : "+"}${num(Math.abs(p)).replace("≈ ", "")}%`);
/** "200,000" */
export const commas = (v: number): string => num(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** "= 200,000", "≈ 123,457" */
export const commasEq = (v: number): string => (commas(v).startsWith("≈") ? commas(v) : `= ${commas(v)}`);

// ---------- state ----------

/** Solves none of the challenges. */
export const initialState: RatioState = { look: "free", view: "scale", cm: 4, k: 2, shape: "rectangle", n: 35, copy: 100, price: 100, p1: 25, p2: -25, rate: 5 };

export function normalize(s: RatioState): RatioState {
  return {
    ...s,
    cm: clamp(s.cm, 0, CM_MAX),
    k: clamp(s.k, SHAPES_MIN, K_MAX),
    n: clamp(s.n, 0, 100),
    copy: clamp(s.copy, 100, COPY_MAX),
    price: clamp(s.price, PRICE_MIN, PRICE_MAX),
    p1: clamp(s.p1, P_MIN, P_MAX),
    p2: clamp(s.p2, P_MIN, P_MAX),
    rate: clamp(s.rate, 0, RATE_MAX),
  };
}
export function interpolate(from: RatioState, to: RatioState, t: number): RatioState {
  const lerp = (p: number, q: number) => (t === 1 ? q : p + (q - p) * t);
  return normalize({
    ...to,
    cm: lerp(from.cm, to.cm),
    k: lerp(from.k, to.k),
    n: lerp(from.n, to.n),
    copy: lerp(from.copy, to.copy),
    price: lerp(from.price, to.price),
    p1: lerp(from.p1, to.p1),
    p2: lerp(from.p2, to.p2),
    rate: lerp(from.rate, to.rate),
  });
}
