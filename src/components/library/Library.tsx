"use client";

import { useEffect, useId, useRef, useState } from "react";
import { searchConcepts } from "@/lib/concepts/search";
import type { ConceptMeta } from "@/lib/concepts/types";
import { ComingSoonCard, ConceptCard } from "./ConceptCard";
import { ShelfRow } from "./ShelfRow";

interface LevelGroup {
  id: string;
  name: string;
  concepts: ConceptMeta[];
}

/** The library: search, then one shelf row per level (or a grid of results while searching). */
export function Library({ levels }: { levels: LevelGroup[] }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const all = levels.flatMap((l) => l.concepts);
  const searching = query.trim() !== "";
  const results = searching ? searchConcepts(all, query) : [];

  // The header's Search button links to /learn#search: put the cursor in the box.
  useEffect(() => {
    const focusIfAsked = () => {
      if (window.location.hash === "#search") input.current?.focus({ preventScroll: true });
    };
    focusIfAsked();
    // After a client-side navigation the URL's hash can be set a moment after this effect runs.
    const raf = requestAnimationFrame(focusIfAsked);
    window.addEventListener("hashchange", focusIfAsked);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", focusIfAsked);
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div id="search" className="flex w-full max-w-md scroll-mt-28 flex-col gap-1.5">
        <label htmlFor={id} className="el-label">
          Search concepts
        </label>
        <input
          ref={input}
          id={id}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. derivative, matrix, slope"
          autoComplete="off"
          className="min-h-11 w-full rounded-full border border-border bg-surface px-4 text-base"
          data-testid="search"
        />
      </div>

      {searching ? (
        <section aria-label="Search results" className="pt-2">
          {results.length === 0 ? (
            <p className="text-muted" data-testid="no-matches">
              No concepts match &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="results">
              {results.map((m) => (
                <li key={m.slug}>
                  <ConceptCard c={m} variant="grid" />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        levels.map((l) => (
          <section key={l.id} aria-labelledby={`level-${l.id}`} className="el-reveal scroll-mt-24" data-testid={`level-${l.id}`}>
            {/* On phones the shelf's two arrow buttons sit at the right of this line, so a long name puts the count on a line of its own. */}
            <div className="flex min-h-12 items-center gap-3 border-b border-border pb-3 pointer-coarse:min-h-14 flex-wrap max-sm:pr-26">
              <h2 id={`level-${l.id}`} className="font-serif text-3xl leading-none tracking-tight">
                {l.name}
              </h2>
              <span className="el-label">
                {l.concepts.length === 0 ? "coming soon" : `${l.concepts.length} ${l.concepts.length === 1 ? "concept" : "concepts"}`}
              </span>
            </div>
            {l.concepts.length === 0 ? (
              <ul className="-mx-4 flex px-4 pt-6 pb-8">
                <li>
                  <ComingSoonCard level={l.name} />
                </li>
              </ul>
            ) : (
              <ShelfRow label={l.name}>
                {l.concepts.map((m) => (
                  <li key={m.slug} className="flex-none snap-start">
                    <ConceptCard c={m} />
                  </li>
                ))}
              </ShelfRow>
            )}
          </section>
        ))
      )}
    </div>
  );
}
