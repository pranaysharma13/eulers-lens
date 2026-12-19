"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { searchConcepts } from "@/lib/concepts/search";
import type { ConceptMeta } from "@/lib/concepts/types";

interface LevelGroup {
  id: string;
  name: string;
  concepts: ConceptMeta[];
}

function Card({ m }: { m: ConceptMeta }) {
  return (
    <Link
      href={`/concepts/${m.slug}`}
      className="block h-full rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent"
    >
      <h3 className="font-semibold">{m.title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted">{m.summary}</p>
    </Link>
  );
}

export function ConceptSearch({ levels }: { levels: LevelGroup[] }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const all = levels.flatMap((l) => l.concepts);
  const searching = query.trim() !== "";
  const results = searching ? searchConcepts(all, query) : [];

  return (
    <div className="flex flex-col gap-8">
      <div id="search" className="flex flex-col gap-1">
        <label htmlFor={id} className="text-sm font-medium">
          Search concepts
        </label>
        <input
          id={id}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. derivative, matrix, slope"
          className="w-full max-w-md rounded-md border border-border bg-surface px-3 py-2 text-sm"
          data-testid="search"
        />
      </div>

      {searching ? (
        <section aria-label="Search results">
          {results.length === 0 ? (
            <p className="text-muted" data-testid="no-matches">
              No concepts match &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((m) => (
                <li key={m.slug}>
                  <Card m={m} />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        levels.map((l) => (
          <section key={l.id} aria-labelledby={`level-${l.id}`}>
            <h2 id={`level-${l.id}`} className="text-lg font-semibold">
              {l.name}
            </h2>
            {l.concepts.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Coming soon</p>
            ) : (
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {l.concepts.map((m) => (
                  <li key={m.slug}>
                    <Card m={m} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))
      )}
    </div>
  );
}
