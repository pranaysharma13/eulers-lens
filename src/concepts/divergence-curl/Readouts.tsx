import { Formula } from "@/components/Formula";
import { ValueRow as Row } from "@/components/ValueRow";
import { num, pair } from "@/lib/math/terms";
import { turnText } from "./Visual";
import { curlAt, divOf, dyeArea, matrixOf, rateAt, spinWord, timeOf, turnedBy, wheelAt, type CurlState } from "./math";

/** "2x − y", "0" */
function entry(p: number, q: number): string {
  const term = (v: number, l: string) => (Math.abs(v) === 1 ? l : `${Math.abs(v)}${l}`);
  if (p === 0) return q === 0 ? "0" : `${q < 0 ? "-" : ""}${term(q, "y")}`;
  return `${p < 0 ? "-" : ""}${term(p, "x")}${q === 0 ? "" : `${q < 0 ? " - " : " + "}${term(q, "y")}`}`;
}
export function texOf(s: CurlState): string {
  const m = matrixOf(s);
  if (m) return `(${entry(m[0], m[1])},\\; ${entry(m[2], m[3])})`;
  return s.flow === "stream" ? "(1 - y^2,\\; 0)" : "\\dfrac{(-y,\\; x)}{x^2 + y^2}";
}

export function Readouts({ state: s }: { state: CurlState }) {
  const rate = rateAt(s, s.at);
  const [x, y] = wheelAt(s);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="time" testId="ro-time">
          {num(timeOf(s))} s
        </Row>
        <Row label="divergence" color="area" testId="ro-div">
          {num(divOf(s))}
        </Row>
        <Row label={s.flow === "stream" ? "curl where the wheel is, 2y" : "curl"} color="output" testId="ro-curl">
          {num(curlAt(s, s.at))}
          {s.flow === "tub" ? ", except at the drain" : ""}
        </Row>
        {s.wheel && (
          <>
            <Row label="wheel starts at" testId="ro-start">
              {pair(...s.at)}
            </Row>
            <Row label="wheel is now at" testId="ro-now">
              {pair(x, y)}
            </Row>
            <Row label="wheel turns" color="output" testId="ro-rate">
              {rate === 0 ? "not at all" : `${num(Math.abs(rate))} rad/s, ${spinWord(rate)}`}
            </Row>
            <Row label="turned so far" color="output" testId="ro-turned">
              {turnText(turnedBy(s))}
            </Row>
          </>
        )}
        {s.dye && (
          <Row label="area of the dye" color="area" testId="ro-dye">
            {num(dyeArea(s))} m²
          </Row>
        )}
      </dl>
      <div className="overflow-x-auto">
        <Formula tex={(c) => `${c("vector", "F")}(x, y) = ${c("vector", texOf(s))}`} />
      </div>
    </section>
  );
}
