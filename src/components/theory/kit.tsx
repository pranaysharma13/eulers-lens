import type { ReactNode } from "react";

/** A labelled part of the Theory or Going deeper section. */
export function Block({ title, children, testId }: { title: string; children: ReactNode; testId?: string }) {
  return (
    <div className="flex flex-col gap-3" data-testid={testId}>
      <h3 className="el-label">{title}</h3>
      {children}
    </div>
  );
}

/** Look of a boxed <details>: a hidden answer or a collapsed proof. */
export const DETAILS =
  "group rounded-lg border border-border bg-surface open:pb-4 [&>summary]:flex [&>summary]:min-h-11 [&>summary]:cursor-pointer [&>summary]:items-center [&>summary]:gap-2 [&>summary]:px-4 [&>summary]:text-sm [&>summary]:font-medium";

/** Numbered questions with their answers hidden in <details>. No scoring, nothing saved. */
export function QuestionList({ items, testId }: { items: readonly { question: ReactNode; answer: ReactNode }[]; testId: string }) {
  return (
    <ol className="flex flex-col gap-3">
      {items.map((q, i) => (
        <li key={i} className="flex flex-col gap-2">
          <div>
            <span className="font-medium">{i + 1}. </span>
            {q.question}
          </div>
          <details className={DETAILS} data-testid={`${testId}-${i}`}>
            <summary>Show the answer</summary>
            <div className="space-y-2 px-4">{q.answer}</div>
          </details>
        </li>
      ))}
    </ol>
  );
}
