import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { titleTransitionName } from "@/components/library/ConceptCard";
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

/**
 * Concept page layout, one scroll: header, "On this page", the question (meta.hook), the story and
 * Explore (children, client), Theory and Going deeper (server-rendered, optional), then prerequisite and
 * next links.
 */
export function ConceptShell({ meta, theory, deeper, children }: { meta: ConceptMeta; theory?: ReactNode; deeper?: ReactNode; children: ReactNode }) {
  const level = LEVELS.find((l) => l.id === meta.level);
  const sections = [
    { id: "question", label: "Question" },
    { id: "story", label: "Story" },
    { id: "explore", label: "Explore" },
    theory ? { id: "theory", label: "Theory" } : null,
    deeper ? { id: "deeper", label: "Going deeper" } : null,
  ].filter((s) => s !== null);
  return (
    <article className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-6">
      <header className="flex flex-col gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link
            href={`/learn#level-${meta.level}`}
            className="el-label inline-flex min-h-9 items-center rounded-full border border-border px-3 transition-colors hover:border-fg hover:text-fg pointer-coarse:min-h-11"
            data-testid="back-to-library"
          >
            <span aria-hidden="true">←&nbsp;</span>Library
          </Link>
          <p className="el-label">[ {level?.name} ]</p>
        </div>
        {/* Same name as the library card's title, so the title glides from the card into place. */}
        <ViewTransition name={titleTransitionName(meta.slug)} share="el-morph" default="none">
          <h1 className="font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl">{meta.title}</h1>
        </ViewTransition>
        <p className="max-w-3xl text-lg leading-relaxed text-muted">{meta.intuition}</p>
        <nav aria-label="On this page" className="mt-1" data-testid="on-this-page">
          <ul className="flex flex-wrap items-center gap-1.5">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex min-h-9 items-center rounded-full border border-border px-3.5 text-sm text-muted transition-colors hover:border-fg hover:text-fg pointer-coarse:min-h-11"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <section id="question" aria-labelledby="question-heading" data-testid="question" className="scroll-mt-(--el-header-h) border-y border-border py-8">
        <h2 id="question-heading" className="el-label">
          The question
        </h2>
        <p className="mt-3 max-w-3xl font-serif text-3xl leading-tight sm:text-4xl" data-testid="hook">
          {meta.hook}
        </p>
        <p className="mt-4 text-sm text-muted">The story below answers it. Theory gives the exact answer and why.</p>
      </section>
      {children}
      {theory}
      {deeper}
      <footer className="grid gap-6 border-t border-border pt-6 sm:grid-cols-2">
        <LinkList title="Prerequisites" links={resolveLinks(meta.prerequisites)} />
        <LinkList title="Next" links={resolveLinks(meta.next)} />
      </footer>
    </article>
  );
}
