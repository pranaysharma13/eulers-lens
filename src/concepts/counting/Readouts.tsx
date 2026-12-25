import { Formula } from "@/components/Formula";
import { TRIOS, entry, namesOf, offOf, ordersOf, shownOn, type CountState } from "./math";

/** "8 · 7 · 6": the first k factors of n!. */
const falling = (n: number, k: number) => Array.from({ length: k }, (_, i) => n - i);

export function Readouts({ state }: { state: CountState }) {
  const { view, n, k } = state;
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      {view === "outfits" && (
        <Formula tex={(c) => `${state.shirts} \\cdot ${state.trousers} = ${c("area", String(state.shirts * state.trousers))}`} />
      )}
      {view === "books" && (
        <Formula
          tex={(c) =>
            state.books === 1 ? `1! = ${c("area", "1")}` : `${state.books}! = ${falling(state.books, state.books).join(" \\cdot ")} = ${c("area", String([1, 1, 2, 6, 24][state.books]))}`
          }
        />
      )}
      {view === "picks" && (
        <>
          <Formula tex={(c) => `\\frac{8 \\cdot 7 \\cdot 6}{3 \\cdot 2 \\cdot 1} = \\frac{336}{6} = ${c("area", "56")}`} />
          <p data-testid="ro-orders">
            The six orders of {namesOf(TRIOS[state.block])}: {ordersOf(state.block).join(", ")}.
          </p>
        </>
      )}
      {view === "pizzas" && (
        <>
          <p data-testid="ro-on">On: {namesOf(shownOn(state))}.</p>
          <p data-testid="ro-off">Left off: {namesOf(offOf(shownOn(state)))}.</p>
          <Formula tex={(c) => `C(8, ${shownOn(state).length}) = ${c("area", String(entry(8, shownOn(state).length)))} = C(8, ${8 - shownOn(state).length})`} />
        </>
      )}
      {view === "triangle" && (
        <>
          <div className="overflow-x-auto" data-testid="ro-choose">
            <Formula
              tex={(c) => {
                const j = Math.min(k, n - k);
                const work = j < 2 ? "" : ` = \\frac{${falling(n, j).join(" \\cdot ")}}{${falling(j, j).join(" \\cdot ")}}`;
                return `C(${n}, ${k})${work} = ${c("area", String(entry(n, k)))}`;
              }}
            />
          </div>
          <p>
            Ways to choose {k} of {n} {n === 1 ? "thing" : "things"}.
          </p>
          {k > 0 && k < n && (
            <p data-testid="ro-parents">
              The two numbers above it: <Formula tex={(c) => `${c("input", String(entry(n - 1, k - 1)))} + ${c("input", String(entry(n - 1, k)))} = ${c("area", String(entry(n, k)))}`} />
            </p>
          )}
          <p data-testid="ro-twin">
            Its mirror image: <Formula tex={(c) => `C(${n}, ${n - k}) = ${c("area", String(entry(n, n - k)))}`} />
          </p>
        </>
      )}
    </section>
  );
}
