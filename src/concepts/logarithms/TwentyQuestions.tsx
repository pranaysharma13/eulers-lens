"use client";

import { useState } from "react";
import { Button } from "@/components/controls/Button";
import { cssVar } from "@/lib/palette";
import { QUESTIONS, START, answer, enough, left, middle } from "./twenty";

const text = (v: number) => String(v).replace(/\B(?=(\d{3})+$)/g, ",");

/** The reader thinks of a number from 1 to 1,000,000, and halving finds it. */
export default function TwentyQuestions() {
  const [game, setGame] = useState(START);
  const n = left(game);
  const found = n === 1;
  const need = enough(n);
  return (
    <div className="el-stage flex min-h-[17rem] max-w-md flex-col gap-4 border border-border bg-surface p-5" data-testid="twenty-questions" data-game={JSON.stringify(game)}>
      <div aria-live="polite" className="flex flex-col gap-1">
        <p className="el-label">{found ? `Found after ${game.asked} questions` : `Question ${game.asked + 1}`}</p>
        <p className="text-lg font-medium" data-testid="twenty-question">
          {found ? `Your number is ${text(game.lo)}.` : `Is your number above ${text(middle(game))}?`}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {found ? (
          <Button onClick={() => setGame(START)} data-testid="twenty-again">
            Play again
          </Button>
        ) : (
          <>
            <Button onClick={() => setGame((g) => answer(g, true))} data-testid="twenty-yes">
              Yes, above
            </Button>
            <Button onClick={() => setGame((g) => answer(g, false))} data-testid="twenty-no">
              No
            </Button>
            {game.asked > 0 && (
              <Button onClick={() => setGame(START)} data-testid="twenty-again">
                Start over
              </Button>
            )}
          </>
        )}
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${QUESTIONS}, minmax(0, 1fr))` }} aria-hidden="true">
          {Array.from({ length: QUESTIONS }, (_, i) => (
            <span key={i} className="h-3 rounded-sm" style={{ background: i < need ? cssVar("area") : "var(--el-border)" }} />
          ))}
        </div>
        <p className="text-sm text-muted" data-testid="twenty-left">
          {found ? "1 number is left." : `${text(n)} numbers are left. At most ${need} more ${need === 1 ? "question" : "questions"}.`}
        </p>
      </div>
    </div>
  );
}
