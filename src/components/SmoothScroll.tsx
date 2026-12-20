"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { getSmoothScroller, setSmoothScroller } from "@/lib/scroll";

/** A mouse or trackpad is the main pointer. Phones and tablets (touch) keep the browser's own scrolling. */
export const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

/** Keys the browser scrolls the page with. */
const SCROLL_KEYS = new Set(["PageDown", "PageUp", "Home", "End", " ", "ArrowDown", "ArrowUp"]);

/**
 * Smooth mouse-wheel and trackpad scrolling (Lenis), on laptops and desktops only, and never under
 * reduced motion. Lenis is loaded only once both checks pass, so phones download nothing extra. It moves
 * the real window scroll, so sticky elements, IntersectionObservers and scroll listeners work unchanged.
 * Touch and keyboard scrolling stay native (Lenis's syncTouch and smoothKeyboard are off by default).
 * Renders nothing.
 */
export function SmoothScroll() {
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const reduced = usePrefersReducedMotion();
  const on = finePointer && !reduced;

  useEffect(() => {
    if (!on) return;
    let cancelled = false;
    let instance: import("lenis").default | null = null;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      instance = new Lenis({
        autoRaf: true,
        // Same-page links ("On this page") keep the browser's own jump: Lenis 1.3.32's `anchors` lets the
        // browser jump first and then glides from the old position, which flashes the target for a frame.
        anchors: false,
        // Clicking a link to another page stops any glide still under way.
        stopInertiaOnNavigate: true,
        // A mostly-sideways swipe (shelves, wide formulas, readout rows) is left to the browser;
        // otherwise Lenis would turn a diagonal swipe over a shelf into page scroll.
        virtualScroll: ({ deltaX, deltaY }) => Math.abs(deltaX) <= Math.abs(deltaY),
      });
      setSmoothScroller(instance);
    });

    // The browser's own jumps must not be pulled back by a glide that is still running: a same-page link
    // ("On this page"), a scroll key, or a press on the page's scrollbar stops the glide first. (A general
    // "foreign scroll event" check would also catch the browser's scroll anchoring, which nudges the page
    // when a beat's content changes, and cut every glide short.)
    const stopGlide = () => {
      if (instance?.isScrolling === "smooth") instance.reset();
    };
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!(a instanceof HTMLAnchorElement)) return;
      const url = new URL(a.href);
      if (url.hash && url.origin === location.origin && url.pathname === location.pathname) stopGlide();
    };
    const onKey = (e: KeyboardEvent) => {
      if (SCROLL_KEYS.has(e.key)) stopGlide();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.target === document.documentElement && e.clientX >= document.documentElement.clientWidth) stopGlide();
    };
    window.addEventListener("click", onClick, { capture: true });
    window.addEventListener("keydown", onKey, { capture: true });
    window.addEventListener("pointerdown", onPointerDown, { capture: true });
    return () => {
      cancelled = true;
      window.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("keydown", onKey, { capture: true });
      window.removeEventListener("pointerdown", onPointerDown, { capture: true });
      setSmoothScroller(null);
      instance?.destroy();
    };
  }, [on]);

  // A new page (including back/forward) starts from where the router put it, never mid-glide.
  const pathname = usePathname();
  useEffect(() => {
    getSmoothScroller()?.reset();
  }, [pathname]);

  return null;
}
