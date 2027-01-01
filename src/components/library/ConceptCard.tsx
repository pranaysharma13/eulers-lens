import Link from "next/link";
import { ViewTransition } from "react";
import { conceptGlyph } from "@/lib/concepts/glyphs";

export interface CardConcept {
  slug: string;
  title: string;
  summary: string;
}

/** The shared name that lets a card's title morph into the concept page's <h1> (see ConceptShell). */
export function titleTransitionName(slug: string) {
  return `concept-title-${slug}`;
}

/**
 * A concept on the shelf: its glyph, title and summary. "shelf" cards are tall and turn toward you on
 * hover/focus (motion.css); "grid" cards (search results) stay flat. A title of three lines leaves room for one line less
 * of the summary. Works on the server and in client components.
 */
export function ConceptCard({ c, variant = "shelf" }: { c: CardConcept; variant?: "shelf" | "grid" }) {
  return (
    <Link
      href={`/concepts/${c.slug}`}
      data-testid="concept-card"
      className={[
        "flex flex-col rounded-2xl border border-border bg-surface p-4 transition-[border-color] hover:border-fg",
        variant === "shelf" ? "el-card h-[21rem] w-60" : "h-full",
      ].join(" ")}
    >
      {conceptGlyph(c.slug, "block h-32 w-full flex-none rounded-lg bg-bg")}
      <ViewTransition name={titleTransitionName(c.slug)} share="el-morph" default="none">
        <h3 className="mt-3.5 font-serif text-2xl leading-[1.05] tracking-tight">{c.title}</h3>
      </ViewTransition>
      <p className={["mt-2 text-sm leading-relaxed text-muted", variant === "shelf" ? (c.title.length > 42 ? "line-clamp-3" : "line-clamp-4") : ""].join(" ")}>{c.summary}</p>
    </Link>
  );
}

/** A dashed placeholder for a level with nothing built yet. */
export function ComingSoonCard({ level }: { level: string }) {
  return (
    <div className="flex h-40 w-56 flex-col justify-end rounded-2xl border border-dashed border-border p-4 text-muted" data-testid="coming-soon">
      <p className="text-sm">{level}</p>
      <p className="mt-2 self-start rounded-full border border-border px-2.5 py-1 font-mono text-[0.6875rem] tracking-[0.08em] uppercase">Coming soon</p>
    </div>
  );
}
