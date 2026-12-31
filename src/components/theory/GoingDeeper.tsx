import type { TheoryDeeper } from "@/lib/concepts/types";
import { Block, QuestionList } from "./kit";

/** "1 method, 6 practice questions and an aside" */
function contents({ methods, practice, aside }: TheoryDeeper): string {
  const list = `${methods.length} ${methods.length === 1 ? "method" : "methods"}`;
  const questions = `${practice.length} practice questions`;
  return aside ? `${list}, ${questions} and an aside` : `${list} and ${questions}`;
}

/**
 * "Going deeper", below Theory: methods a course would expect, harder practice and at most one aside.
 * Closed until the reader opens it, so a first read stays as long as it was. A Server Component like the
 * Theory section: an aside with something to move brings its own small client component (see WhenSeen).
 */
export function GoingDeeper({ deeper }: { deeper: TheoryDeeper }) {
  const { methods, practice, aside } = deeper;
  return (
    <section id="deeper" aria-labelledby="deeper-heading" data-testid="deeper" className="scroll-mt-(--el-header-h) border-t border-border pt-8">
      <h2 id="deeper-heading" className="font-serif text-3xl leading-tight sm:text-4xl">
        Going deeper
      </h2>
      <p className="mt-2 max-w-3xl text-muted">Optional. The question is already answered; this is for when you want to use the idea yourself.</p>
      <details className="group/deeper mt-4 max-w-3xl" data-testid="deeper-details">
        <summary className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border bg-surface px-4 text-sm font-medium transition-colors hover:border-fg">
          <span aria-hidden="true" className="text-muted transition-transform group-open/deeper:rotate-90 motion-reduce:transition-none">
            ›
          </span>
          {contents(deeper)}
        </summary>
        <div className="mt-8 flex flex-col gap-10 leading-relaxed">
          <Block title={methods.length === 1 ? "Method" : "Methods"} testId="deeper-methods">
            <div className="flex flex-col gap-4">
              {methods.map((m) => (
                <div key={m.title} className="rounded-lg border border-border bg-surface p-4">
                  <h4 className="font-medium">{m.title}</h4>
                  <div className="mt-2 space-y-3">{m.body}</div>
                </div>
              ))}
            </div>
          </Block>

          <Block title="Practice" testId="deeper-practice">
            <QuestionList items={practice} testId="practice" />
          </Block>

          {aside && (
            <Block title="Aside" testId="deeper-aside">
              <h4 className="font-serif text-2xl leading-tight">{aside.title}</h4>
              <div className="space-y-3">{aside.body}</div>
            </Block>
          )}
        </div>
      </details>
    </section>
  );
}
