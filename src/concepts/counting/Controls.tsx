"use client";

import { Button } from "@/components/controls/Button";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { MAX_BOOKS, MAX_SHIRTS, MAX_TROUSERS, TOPPINGS, TRIOS, namesOf, shownOn, toggleTopping, type CountControl, type CountState, type CountView } from "./math";

const VIEWS: readonly { value: CountView; label: string }[] = [
  { value: "triangle", label: "Pascal’s triangle" },
  { value: "pizzas", label: "Build a pizza" },
  { value: "picks", label: "Three toppings in order" },
  { value: "books", label: "Books on a shelf" },
  { value: "outfits", label: "Shirts and trousers" },
];

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<CountState, CountControl> & { mode: "guided" | "sandbox" }) {
  const { view } = state;
  const show = {
    view: isEnabled("view"),
    clothes: view === "outfits" && isEnabled("clothes"),
    books: view === "books" && isEnabled("books"),
    block: view === "picks" && isEnabled("block"),
    group: view === "picks" && isEnabled("group"),
    toppings: view === "pizzas" && isEnabled("toppings"),
    flip: view === "pizzas" && isEnabled("flip"),
    cell: view === "triangle" && isEnabled("cell"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  const on = shownOn(state);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.view && <Select<CountView> label="Picture" value={view} options={VIEWS} onChange={(v) => update({ view: v })} testId="view-select" />}
      {show.clothes && (
        <>
          <Slider label="Shirts" value={state.shirts} min={1} max={MAX_SHIRTS} step={1} onChange={(shirts) => update({ shirts })} testId="shirts-slider" />
          <Slider label="Trousers" value={state.trousers} min={1} max={MAX_TROUSERS} step={1} onChange={(trousers) => update({ trousers })} testId="trousers-slider" />
        </>
      )}
      {show.books && <Slider label="Books" value={state.books} min={1} max={MAX_BOOKS} step={1} onChange={(books) => update({ books })} testId="books-slider" />}
      {(show.group || show.block) && (
        <div className="flex flex-wrap gap-2">
          {show.group && (
            <>
              <Button disabled={state.group === 1} onClick={() => play([{ to: { group: 1 }, durationMs: 2000 }])} data-testid="gather">
                Gather by pizza
              </Button>
              <Button disabled={state.group === 0} onClick={() => play([{ to: { group: 0 }, durationMs: 1600 }])} data-testid="ungather">
                Back to rows
              </Button>
            </>
          )}
          {show.block && (
            // 11 and 56 share no factor, so this visits every pizza.
            <Button onClick={() => update((s) => ({ ...s, block: (s.block + 11) % TRIOS.length }))} data-testid="next-pizza">
              Another pizza
            </Button>
          )}
        </div>
      )}
      {show.block && (
        <p className="text-sm text-muted" data-testid="block-name">
          Outlined: {namesOf(TRIOS[state.block])}
        </p>
      )}
      {show.toppings && (
        <div role="group" aria-label="Toppings on the outlined pizza">
          <p className="text-sm font-medium">Toppings on the outlined pizza</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {TOPPINGS.map((name, i) => (
              <Button key={name} aria-pressed={on.includes(i)} onClick={() => update((s) => toggleTopping(s, i))} data-testid={`topping-${i}`}>
                {name}
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.flip && (
        <div>
          <Button variant="primary" onClick={() => play([{ to: { flip: state.flip === 1 ? 0 : 1 }, durationMs: 1600 }])} data-testid="flip">
            Swap on and off everywhere
          </Button>
        </div>
      )}
      {show.cell && (
        <>
          <Slider label="Row: things to choose from (n)" value={state.n} min={0} max={state.rows} step={1} onChange={(n) => update({ n })} testId="n-slider" />
          <Slider label="Place: how many you choose (k)" value={state.k} min={0} max={Math.max(1, state.n)} step={1} onChange={(k) => update({ k })} disabled={state.n === 0} testId="k-slider" />
        </>
      )}
    </section>
  );
}
