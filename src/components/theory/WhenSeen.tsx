"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Mounts its content the first time it comes near the viewport. Inside a closed <details> nothing has a
 * box, so nothing mounts before the reader opens it. Give it a next/dynamic component, and the code is
 * loaded at that moment too. `className` reserves the room, so opening doesn't shift the text below.
 */
export function WhenSeen({ children, className, testId }: { children: () => ReactNode; className: string; testId?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return (
    <div ref={ref} className={seen ? undefined : className} data-testid={testId} data-mounted={seen}>
      {seen && children()}
    </div>
  );
}
