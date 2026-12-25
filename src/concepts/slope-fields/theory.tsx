// Theory for the slope fields page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 5b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { SlopeState } from "./math";

const TEA = { field: "tea", starts: [[0, 90]], zoom: 0, probe: null } as const;

export const theory: ConceptTheory<SlopeState> = {
  answer: (
    <p>
      Exactly <strong>20 + 70/e ≈ 45.75 °C</strong>. The temperature after t minutes is <Formula tex="20 + 70\,e^{-t/10}" />, and at t = 10 the exponent is −1.
    </p>
  ),

  definition: (
    <>
      <p>
        A <em>first-order differential equation</em> gives the slope of an unknown function y(t) at every point:
      </p>
      <Formula display tex={(c) => `${c("slope", "y'(t)")} = f\\bigl(${c("input", "t")}, ${c("output", "y(t)")}\\bigr)`} />
      <ul className="list-disc space-y-1 pl-5">
        <li>A <em>solution</em> is a function that satisfies this at every t. Its graph follows the slope field.</li>
        <li>An <em>initial value</em> y(t₀) = y₀ picks one curve: the one that passes through (t₀, y₀).</li>
        <li>An <em>equilibrium</em> is a constant solution. It sits at a height where the slope is 0 at all times.</li>
      </ul>
      <p>
        <em>Euler&rsquo;s method</em> with step h replaces the curve by straight pieces:
      </p>
      <Formula display tex={(c) => `${c("secant", "y_{n+1}")} = ${c("secant", "y_n")} + h\\,f(${c("input", "t_n")}, ${c("secant", "y_n")})`} />
      <p>
        For smooth rules like the ones here, the error at a fixed end time is roughly proportional to h once h is small. The cooling rule itself is <em>Newton&rsquo;s law of cooling</em>, a model that works well when the gap to the room isn&rsquo;t too large.
      </p>
    </>
  ),

  why: {
    title: "Why the cooling curve is an exponential",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>Where the formula comes from.</strong> Split t minutes into n steps of t/n. In each step, Euler&rsquo;s method takes away the fraction t/(10n) of the gap. After n steps, the gap of 70 has become
        </p>
        <Formula display tex="70\left(1 - \frac{t}{10n}\right)^{n}." />
        <p>
          On the page about Euler&rsquo;s formula, (1 + z/n)ⁿ closes in on e to the z. With z = −t/10, the gap closes in on <Formula tex="70\,e^{-t/10}" />.
        </p>
        <p>
          <strong>Why it solves the rule.</strong> Write <Formula tex="G(t) = 70\,e^{-t/10}" /> for the gap. A little later, at t + h, it is G(t) times <Formula tex="e^{-h/10}" />. So the average rate of change over that time is
        </p>
        <Formula display tex="\begin{aligned}\frac{G(t+h) - G(t)}{h} &= G(t)\,\frac{e^{-h/10} - 1}{h}\\ &= -\frac{1}{10}\,G(t)\,\frac{e^{u} - 1}{u}\end{aligned}" />
        <p>
          with u = −h/10. As h goes to 0, so does u, and (eᵘ − 1)/u goes to 1, because that is the derivative of e to the x at x = 0. What remains is −G(t)/10. The temperature is 20 + G(t), so its
          slope is −0.1(T − 20), exactly what the rule asks for, and it starts at 20 + 70 = 90.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Twenty minutes",
      problem: <p>How warm is the tea after 20 minutes?</p>,
      solution: (
        <p>
          The gap is 70 times e to the −2, so the tea is at 20 + 70/e² ≈ 29.47 °C. In each stretch of 10 minutes the gap shrinks by the same factor, e.
        </p>
      ),
      sandbox: { ...TEA, clock: 20 },
    },
    {
      title: "Two steps by hand",
      problem: <p>Use Euler&rsquo;s method with two steps of 5 minutes for the tea.</p>,
      solution: (
        <p>
          The first slope is −7, so after 5 minutes you are at 90 − 35 = 55. There the slope is −3.5, so you end at 55 − 17.5 = 37.5 °C. That is ≈ 8.252 °C too cold: big steps keep an old slope for too long.
        </p>
      ),
      sandbox: { ...TEA, euler: true, n: 2, walked: 1, zoom: 1 },
    },
    {
      title: "Through a given point",
      problem: <p>Find the solution of y′ = t that passes through (2, 3).</p>,
      solution: (
        <p>
          The antiderivatives of t are t²/2 + C. At t = 2 this is 2 + C, and it should be 3, so C = 1: y = t²/2 + 1. It starts at (0, 1).
        </p>
      ),
      sandbox: { field: "t", starts: [[2, 3]], clock: 0 },
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading an arrow as a speed along the curve.</>,
      fix: <>An arrow shows only a slope: how much y changes per unit of t. All arrows are drawn equally long, and time always moves to the right at the same pace.</>,
    },
    {
      mistake: <>Trusting Euler&rsquo;s method with a big step.</>,
      fix: <>Each step keeps the slope from its start, so on a bend the walk drifts to the outside. One single step of 10 minutes would put the tea at 20 °C.</>,
    },
    {
      mistake: <>Assuming that solutions never cross, whatever the rule.</>,
      fix: <>It holds when f changes smoothly with y, as in all four rules here. For a rule like y′ = 3y^(2/3), two solutions leave the same point (0, 0): y = 0 and y = t³.</>,
    },
  ],

  check: [
    {
      question: <>Iced tea at 5 °C is put in the same room. How fast does it warm up at first?</>,
      answer: <>The slope is −0.1(5 − 20) = 1.5, so by 1.5 °C per minute.</>,
    },
    {
      question: <>For y′ = t − y, what is the slope at the points (1, 1), (2, 2) and (3, 3)?</>,
      answer: <>0 every time. All along the line y = t, the arrows are flat.</>,
    },
    {
      question: <>Is y = t − 1 a solution of y′ = t − y?</>,
      answer: <>Yes. Its slope is 1, and t − (t − 1) is 1 too.</>,
    },
  ],
};
