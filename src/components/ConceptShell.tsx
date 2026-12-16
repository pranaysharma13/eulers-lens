import Link from "next/link";
import type { ReactNode } from "react";
import { LEVELS, type ConceptMeta } from "@/lib/concepts/types";
import { resolveLinks, type ResolvedLink } from "@/lib/concepts/registry";

function LinkList({ title, links }: { title: string; links: ResolvedLink[] }) {
  if (links.length === 0) return null;
  return (
    <div>
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">{title}</h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.slug}>
            {l.available ? (
              <Link href={`/concepts/${l.slug}`} className="inline-block rounded-md border border-border bg-surface px-3 py-1.5 text-sm hover:border-accent hover:text-accent">
                {l.title}
              </Link>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-md border border-dashed border-border px-3 py-1.5 text-sm text-muted">
                {l.title}
                <span className="rounded-full bg-bg px-2 py-0.5 text-xs">coming soon</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Concept page layout: title, level badge, intuition, playground, prerequisite and next links. */
export function ConceptShell({ meta, children }: { meta: ConceptMeta; children: ReactNode }) {
  const level = LEVELS.find((l) => l.id === meta.level);
  return (
    <article className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-2">
        <span className="self-start rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-muted">{level?.name}</span>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{meta.title}</h1>
        <p className="max-w-3xl text-base leading-relaxed text-muted">{meta.intuition}</p>
      </header>
      {children}
      <footer className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
        <LinkList title="Prerequisites" links={resolveLinks(meta.prerequisites)} />
        <LinkList title="Next" links={resolveLinks(meta.next)} />
      </footer>
    </article>
  );
}
