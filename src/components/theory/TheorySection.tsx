import type { ReactNode } from "react";
import type { ConceptTheory } from "@/lib/concepts/types";
import { ShowInExplore } from "./ShowInExplore";

function Block({ title, children, testId }: { title: string; children: ReactNode; testId?: string }) {
  return (
    <div className="flex flex-col gap-3" data-testid={testId}>
      <h3 className="el-label">{title}</h3>
      {children}
    </div>
  );
}

const DETAILS =
  "group rounded-lg border border-border bg-surface open:pb-4 [&>summary]:flex [&>summary]:min-h-11 [&>summary]:cursor-pointer [&>summary]:items-center [&>summary]:gap-2 [&>summary]:px-4 [&>summary]:text-sm [&>summary]:font-medium";

/**
 * The Theory section. A Server Component: its text is in the prerendered HTML and in no client chunk.
 * The only client code is the optional "Show in Explore" buttons; <details> needs no JavaScript.
 */
export function TheorySection({ slug, theory }: { slug: string; theory: ConceptTheory<unknown> }) {
  const { answer, definition, why, examples, pitfalls, check } = theory;
  return (
    <section id="theory" aria-labelledby="theory-heading" data-testid="theory" className="scroll-mt-(--el-header-h) border-t border-border pt-8">
      <h2 id="theory-heading" className="font-serif text-3xl leading-tight sm:text-4xl">
        Theory
      </h2>
      <div className="mt-6 flex max-w-3xl flex-col gap-10 leading-relaxed">
        <Block title="Back to the question" testId="theory-answer">
          <div className="space-y-3 text-lg">{answer}</div>
        </Block>

        <Block title="Definition" testId="theory-definition">
          <div className="space-y-3">{definition}</div>
        </Block>

        <Block title="Why it works" testId="theory-why">
          {why.collapsed ? (
            <details className={DETAILS}>
              <summary>{why.title}</summary>
              <div className="space-y-3 px-4">{why.body}</div>
            </details>
          ) : (
            <>
              <p className="font-medium">{why.title}</p>
              <div className="space-y-3">{why.body}</div>
            </>
          )}
        </Block>

        <Block title="Worked examples" testId="theory-examples">
          <ol className="flex flex-col gap-4">
            {examples.map((ex, i) => (
              <li key={ex.title} className="rounded-lg border border-border bg-surface p-4" data-testid={`theory-example-${i}`}>
                <p className="el-label">Example {i + 1}</p>
                <h4 className="mt-1 font-medium">{ex.title}</h4>
                <div className="mt-2 space-y-2">{ex.problem}</div>
                <div className="mt-3 space-y-2 border-t border-border pt-3">{ex.solution}</div>
                {ex.sandbox && (
                  <div className="mt-3">
                    <ShowInExplore slug={slug} state={ex.sandbox as Record<string, unknown>} testId={`show-in-explore-${i}`} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        </Block>

        <Block title="Common pitfalls" testId="theory-pitfalls">
          <ul className="flex flex-col gap-3">
            {pitfalls.map((p, i) => (
              <li key={i} className="rounded-lg border border-border bg-surface p-4">
                <p>
                  <span className="font-medium">Mistake: </span>
                  {p.mistake}
                </p>
                <p className="mt-2">
                  <span className="font-medium">Instead: </span>
                  {p.fix}
                </p>
              </li>
            ))}
          </ul>
        </Block>

        {check && check.length > 0 && (
          <Block title="Check yourself" testId="theory-check">
            <ol className="flex flex-col gap-3">
              {check.map((q, i) => (
                <li key={i} className="flex flex-col gap-2">
                  <div>
                    <span className="font-medium">{i + 1}. </span>
                    {q.question}
                  </div>
                  <details className={DETAILS} data-testid={`check-${i}`}>
                    <summary>Show the answer</summary>
                    <div className="space-y-2 px-4">{q.answer}</div>
                  </details>
                </li>
              ))}
            </ol>
          </Block>
        )}
      </div>
    </section>
  );
}
