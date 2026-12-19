import Link from "next/link";
import type { ReactNode } from "react";
import { LEVELS, type ConceptMeta } from "@/lib/concepts/types";
import { resolveLinks, type ResolvedLink } from "@/lib/concepts/registry";

function LinkList({ title, links }: { title: string; links: ResolvedLink[] }) {
  if (links.length === 0) return null;
  return (
    <div>
      <h2 className="el-label">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.slug}>
            {l.available ? (
              <Link
                href={`/concepts/${l.slug}`}
                className="group inline-flex min-h-11 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-2 text-sm transition-colors hover:border-fg"
              >
                {l.title}
                <span aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-fg">
                  →
                </span>
              </Link>
            ) : (
              <span className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-dashed border-border px-4 py-2 text-sm text-muted">
                {l.title}
                <span className="rounded-full border border-border px-2 py-0.5 text-xs">coming soon</span>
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
      <header className="flex flex-col gap-3 pt-2">
        <p className="el-label">[ {level?.name} ]</p>
        <h1 className="font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl">{meta.title}</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-muted">{meta.intuition}</p>
      </header>
      {children}
      <footer className="grid gap-6 border-t border-border pt-6 sm:grid-cols-2">
        <LinkList title="Prerequisites" links={resolveLinks(meta.prerequisites)} />
        <LinkList title="Next" links={resolveLinks(meta.next)} />
      </footer>
    </article>
  );
}
