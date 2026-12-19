import Link from "next/link";
import { Formula } from "@/components/Formula";
import { HelixHero } from "@/components/landing/HelixHero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ConceptCard } from "@/components/library/ConceptCard";
import { ShelfRow } from "@/components/library/ShelfRow";
import { LensMark } from "@/components/SiteHeader";
import { CONCEPT_METAS, getConceptMeta } from "@/lib/concepts/registry";
import type { ConceptMeta } from "@/lib/concepts/types";

/** The "start here" row: one concept from each built level, easiest first. Missing slugs are skipped. */
const START_HERE = ["coordinate-plane", "slope", "derivative", "matrix-transformation"];

export default function Home() {
  const start = START_HERE.map(getConceptMeta).filter((m) => m !== undefined);
  const metas: readonly ConceptMeta[] = CONCEPT_METAS;
  const inFormat = metas.filter((m) => m.hook);
  const pending = metas.length - inFormat.length;

  return (
    <div className="flex flex-col">
      <HelixHero formula={<Formula tex={(c) => `e^{it} = ${c("basisI", "\\cos t")} + i\\,${c("basisJ", "\\sin t")}`} />}>
        <h1 id="hero-title" className="font-serif text-[clamp(3rem,min(6.2vw,10svh),5.75rem)] leading-[0.98] tracking-tight">
          Look at an idea from every <em>angle</em>.
        </h1>
        <p className="max-w-[32em] text-lg leading-relaxed text-muted">
          Euler&rsquo;s Lens turns math into pictures you can drag, slide and turn. This helix is the path of <Formula tex="e^{it}" /> as t
          runs. Turn it, and one object becomes a circle, a sine wave and a cosine wave.
        </p>
      </HelixHero>

      <section aria-label="What this is" className="el-reveal mx-auto max-w-6xl px-4 py-24 text-center sm:py-32">
        <LensMark className="mx-auto mb-6 h-10 w-16" />
        <p className="mx-auto max-w-[20em] font-serif text-[clamp(1.875rem,3.6vw,2.875rem)] leading-[1.12]">
          Every concept starts with a question you can answer, then lets you <em>move the picture</em> until the formula makes sense.
        </p>
      </section>

      <section aria-labelledby="how-title" className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:py-20">
          <div className="flex flex-col gap-3">
            <p className="el-label">[ How each page works ]</p>
            <h2 id="how-title" className="el-reveal font-serif text-[clamp(2.25rem,4vw,3.375rem)] leading-[1.02] tracking-tight">
              One idea, four ways in.
            </h2>
          </div>
          <HowItWorks />
          {pending > 0 && inFormat.length > 0 && (
            <p className="text-sm text-muted" data-testid="format-status">
              Pages are moving to this format one by one. Already there:{" "}
              {inFormat.map((m, i) => (
                <span key={m.slug}>
                  {i > 0 ? ", " : ""}
                  <Link href={`/concepts/${m.slug}`} className="underline decoration-1 underline-offset-4 hover:decoration-2">
                    {m.title}
                  </Link>
                </span>
              ))}
              .
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="start-title" className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pt-16 pb-6 sm:pt-20">
          <p className="el-label">[ Start here ]</p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="start-title" className="font-serif text-[clamp(2.25rem,4vw,3.375rem)] leading-[1.02] tracking-tight">
              Pick one off the shelf.
            </h2>
            <Link
              href="/learn"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-on-accent hover:opacity-90"
              data-testid="browse-library"
            >
              Browse the library <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="mt-12">
            <ShelfRow label="Start here">
              {start.map((m) => (
                <li key={m.slug} className="flex-none snap-start">
                  <ConceptCard c={m} />
                </li>
              ))}
            </ShelfRow>
          </div>
        </div>
      </section>
    </div>
  );
}
