"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";

/**
 * One shelf: a row of cards (children are <li>s) that scrolls sideways with snap points when it doesn't
 * fit. ← → move focus between cards; Previous/Next buttons appear only while the row overflows.
 */
export function ShelfRow({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const reduced = usePrefersReducedMotion();
  const [edges, setEdges] = useState({ overflow: false, atStart: true, atEnd: true });

  useEffect(() => {
    const ul = ref.current;
    if (!ul) return;
    const measure = () => {
      const max = ul.scrollWidth - ul.clientWidth;
      setEdges({ overflow: max > 1, atStart: ul.scrollLeft <= 1, atEnd: ul.scrollLeft >= max - 1 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ul);
    ul.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      ul.removeEventListener("scroll", measure);
    };
  }, []);

  const behavior: ScrollBehavior = reduced ? "auto" : "smooth";

  function page(dir: -1 | 1) {
    const ul = ref.current;
    if (!ul) return;
    const first = ul.querySelector("li");
    const step = first ? first.getBoundingClientRect().width + 16 : ul.clientWidth * 0.8;
    ul.scrollBy({ left: dir * step, behavior });
  }

  function onKeyDown(e: KeyboardEvent<HTMLUListElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const li = (e.target as HTMLElement).closest("li");
    if (!li || li.parentElement !== ref.current) return;
    const next = (e.key === "ArrowRight" ? li.nextElementSibling : li.previousElementSibling) as HTMLElement | null;
    const target = next?.querySelector<HTMLElement>("a, [tabindex]");
    if (!target) return;
    e.preventDefault();
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "nearest", inline: "nearest", behavior });
  }

  const btn =
    "inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface text-sm transition-colors hover:border-fg disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:size-11";

  return (
    <div className="relative">
      {edges.overflow && (
        <div className="absolute -top-12 right-0 flex gap-1.5 pointer-coarse:-top-14">
          <button type="button" className={btn} aria-label={`Previous in ${label}`} disabled={edges.atStart} onClick={() => page(-1)} data-testid="shelf-prev">
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" className={btn} aria-label={`Next in ${label}`} disabled={edges.atEnd} onClick={() => page(1)} data-testid="shelf-next">
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
      <ul ref={ref} onKeyDown={onKeyDown} className="el-shelf -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pt-6 pb-8" data-testid="shelf">
        {children}
      </ul>
    </div>
  );
}
