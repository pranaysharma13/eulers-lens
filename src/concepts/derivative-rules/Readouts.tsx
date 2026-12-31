import { ValueRow } from "@/components/ValueRow";
import { change, eq, num } from "@/lib/math/terms";
import { CUPS, FNS, INNER, OUTER, PRICE, cafe, cafeNow, chain, days, dollars, moneyChange, product, productNow, productText, upOrDown, type RulesState } from "./math";

export function Readouts({ state }: { state: RulesState }) {
  const box = "flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm";
  if (state.view === "functions") {
    const [f, g] = [FNS[state.f], FNS[state.g]];
    const now = productNow(state);
    const p = product(state);
    return (
      <section aria-label="Readouts" className={box} data-testid="readouts">
        <dl>
          <ValueRow label="Slope of f" color="input" testId="ro-df">
            f′ = {f.dlabel}
            {f.dlabel === num(f.df(state.x)) ? "" : ` ${eq(f.df(state.x))}`}
          </ValueRow>
          <ValueRow label="Slope of g" color="output" testId="ro-dg">
            g′ = {g.dlabel}
            {g.dlabel === num(g.df(state.x)) ? "" : ` ${eq(g.df(state.x))}`}
          </ValueRow>
          <ValueRow label="f′ · g" color="input" testId="ro-first">
            {num(now.first)}
          </ValueRow>
          <ValueRow label="f · g′" color="output" testId="ro-second">
            {num(now.second)}
          </ValueRow>
          <ValueRow label="Slope of f · g" color="slope" testId="ro-now">
            {num(now.total)}
          </ValueRow>
          <ValueRow label="Average over the step" testId="ro-average">
            {num(p.total / state.dx)}
          </ValueRow>
        </dl>
        <p className="text-muted">The smaller the step dx, the less the corner matters, and the closer the average gets to the slope.</p>
      </section>
    );
  }
  if (state.view === "chain") {
    const c = chain(state);
    return (
      <section aria-label="Readouts" className={box} data-testid="readouts">
        <dl>
          <ValueRow label={`Slope of u = ${INNER[state.inner].label}`} color="input" testId="ro-inner">
            {num(c.inner)}
          </ValueRow>
          <ValueRow label={`Slope of ${OUTER[state.outer].label} at that u`} color="output" testId="ro-outer">
            {num(c.outer)}
          </ValueRow>
          <ValueRow label="Combined rate" color="slope" testId="ro-now">
            {productText(c.outer, c.inner)}
          </ValueRow>
          <ValueRow label="Average over the step" testId="ro-average">
            {num(c.dy / c.dx)}
          </ValueRow>
        </dl>
        <p className="text-muted">The arrows show the real changes over the step dx. The slopes are the rates right now, at the dots.</p>
      </section>
    );
  }
  const p = cafe(state);
  const now = cafeNow(state);
  return (
    <section aria-label="Readouts" className={box} data-testid="readouts">
      <dl>
        <ValueRow label="Price then" color="input" testId="ro-price">
          {dollars(PRICE + p.da)}
        </ValueRow>
        <ValueRow label="Cups then" color="output" testId="ro-cups">
          {num(CUPS + p.db)}
        </ValueRow>
        <ValueRow label="Takings then" testId="ro-takings">
          {dollars(PRICE * CUPS + p.total)}
        </ValueRow>
        <ValueRow label="Average change per day" testId="ro-average">
          {moneyChange(now.total - state.rise * state.lost * state.h)}
        </ValueRow>
        <ValueRow label="Slope right now, per day" color="slope" testId="ro-now">
          {moneyChange(now.total)}
        </ValueRow>
      </dl>
      <p data-testid="ro-says">
        Right now the price strip adds {dollars(now.first)} a day and the cups strip {change(now.second) === "0" ? "takes nothing" : `takes ${dollars(now.second)}`}. Takings are going {upOrDown(now.total)}. You are looking {days(state.h)} ahead.
      </p>
    </section>
  );
}
