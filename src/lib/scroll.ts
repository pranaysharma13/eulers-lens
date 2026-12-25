import type Lenis from "lenis";

/**
 * Page scrolling shared by every component that moves the page itself (story Back/Next, "Explore",
 * "Show in Explore", the hero's view buttons). When smooth scrolling (Lenis) runs, jumps go through it,
 * so a native smooth scroll and Lenis never pull the page in two directions. When it doesn't (phones,
 * tablets, reduced motion, before it loads), they use the browser's own scrolling, exactly as before.
 */

let smooth: Lenis | null = null;

/** SmoothScroll registers its Lenis instance here while it runs, and null when it stops. */
export function setSmoothScroller(instance: Lenis | null) {
  smooth = instance;
}

export function getSmoothScroller(): Lenis | null {
  return smooth;
}

/** A jump's length in seconds, plus a short final touch if the layout moved during it. Story jumps must
 *  finish inside its nav lock (1.5 s). */
const JUMP_S = 0.9;
const CORRECT_S = 0.25;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Scroll the page to a y offset (px from the top), to the y a function returns, or to an element's top.
 * An element target honours its scroll-margin-top and the page's scroll-padding-top, like
 * `scrollIntoView({ block: "start" })`. With smooth scrolling the target is measured again when the glide
 * ends (a function is called again, an element re-measured), and a short glide fixes any difference: the
 * glide's target is fixed when it starts, while the browser's own smooth scroll follows layout changes.
 * `instant` jumps with no animation (reduced motion).
 */
export function scrollPageTo(target: number | Element | (() => number), { instant = false }: { instant?: boolean } = {}) {
  const resolve = (): number | Element => (typeof target === "function" ? target() : target);
  const lenis = smooth;
  if (lenis) {
    // Start from where the page really is. A browser scroll in the same frame (a click that first scrolls
    // its button into view, a key, a same-page link) reaches Lenis only with the next scroll event, and
    // never while a glide runs, so this also stops a glide that is still under way.
    lenis.reset();
    lenis.scrollTo(resolve(), {
      duration: JUMP_S,
      easing: easeInOutCubic,
      immediate: instant,
      // Lenis skips this when the page is already there, and never calls it if the visitor scrolled
      // during the glide (their scroll wins).
      onComplete: () => {
        if (smooth === lenis) lenis.scrollTo(resolve(), { duration: CORRECT_S, easing: easeInOutCubic, immediate: instant });
      },
    });
    return;
  }
  const t = resolve();
  const behavior: ScrollBehavior = instant ? "auto" : "smooth";
  if (typeof t === "number") window.scrollTo({ top: Math.max(0, t), behavior });
  else t.scrollIntoView({ block: "start", behavior });
}
