"use client";

import { useSyncExternalStore } from "react";

/**
 * Live result of a CSS media query. On the server and during hydration it is `serverValue`,
 * so the first client render matches the prerendered HTML.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** The story's two-column layout starts at Tailwind's lg breakpoint. */
export const DESKTOP_QUERY = "(min-width: 1024px)";
