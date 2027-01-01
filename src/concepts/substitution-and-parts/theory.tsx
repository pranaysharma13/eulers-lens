// Theory for substitution and integration by parts. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the C4 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { UndoState } from "./math";
import { MirrorPicture } from "./MirrorPicture";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<UndoState> = {
  answer: (
    <p>
      Exactly <strong>8 liters</strong>. Where the film runs faster, more water comes out per minute, but for a shorter time. The two cancel in every moment, so the
      total stays the same.
    </p>
  ),

  definition: (
    <>
      <p>
        <strong>Substitution.</strong> Let g have a continuous slope g′ on [a, b], and let f be continuous on all the values that g takes there. With u = g(x):
      </p>
      <Formula display tex={(c) => `${c("output", "\\int_a^b f(g(x))\\,g'(x)\\,dx")} = ${c("area", "\\int_{g(a)}^{g(b)} f(u)\\,du")}`} />
      <p>
        In the film, g says which moment is on the screen, and g′ is the speed of the film. It may even stop or run backward for a while: then water flows back, and the
        rule still holds.
      </p>
      <p>
        <strong>Integration by parts.</strong> Let u and v have continuous slopes on [a, b]. Then
      </p>
      <Formula display tex={(c) => `${c("output", "\\int_a^b u\\,v'\\,dx")} = \\big[u\\,v\\big]_a^b - ${c("area", "\\int_a^b u'\\,v\\,dx")}`} />
      <p>
        Here [uv] means u(b)v(b) − u(a)v(a): a big box minus a small one. In the story the small one was 0. Use the rule when u′ is simpler than u, and v no harder than v′.
      </p>
    </>
  ),

  why: {
    title: "Why both rules are true",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>Substitution.</strong> Let F be an antiderivative of f. By the chain rule, the slope of F(g(x)) is f(g(x)) · g′(x). So F(g(x)) is an antiderivative of
          the left side, and{" "}
          <Link href="/concepts/fundamental-theorem" className={link}>
            the fundamental theorem
          </Link>{" "}
          gives F(g(b)) − F(g(a)). The right side is the same number: it is the area under f from g(a) to g(b).
        </p>
        <p>
          <strong>By parts.</strong> The{" "}
          <Link href="/concepts/derivative-rules" className={link}>
            product rule
          </Link>{" "}
          says that the slope of u · v is u′v + uv′. Add up both sides from a to b. On the left you get the total change of u · v:
        </p>
        <Formula display tex="\big[u\,v\big]_a^b = \int_a^b u'\,v\,dx + \int_a^b u\,v'\,dx" />
        <p>Move one of the two areas to the other side, and that is the rule.</p>
      </>
    ),
  },

  examples: [
    {
      title: "The top is the slope of the bottom",
      problem: (
        <p>
          Find <Formula tex="\int_0^{\ln 5} \frac{e^x}{e^x + 3}\,dx" />.
        </p>
      ),
      solution: (
        <p>
          Take u = eˣ + 3. Its slope is eˣ, which is there. The ends become e⁰ + 3 = 4 and 5 + 3 = 8. So the area is the one under 1/u from 4 to 8: ln 8 − ln 4 = ln 2 ≈
          0.6931.
        </p>
      ),
    },
    {
      title: "A missing factor",
      problem: (
        <p>
          Find <Formula tex="\int_0^1 x^2 (x^3 + 1)^4\,dx" />.
        </p>
      ),
      solution: (
        <p>
          Take u = x³ + 1. Its slope is 3x², but only x² is there. So write x² as ⅓ · 3x² and take the ⅓ out front. The ends are 1 and 2. That gives ⅓ · (2⁵ − 1⁵)/5 = 31/15 ≈
          2.067. Only a constant factor can be repaired like this.
        </p>
      ),
    },
    {
      title: "By parts",
      problem: (
        <p>
          Find <Formula tex="\int_0^1 x\,e^{2x}\,dx" />.
        </p>
      ),
      solution: (
        <>
          <p>
            Take u = x, because its slope is just 1, and v′ = e^(2x), so v = ½e^(2x). The box is ½e², and the other part is the area under ½e^(2x), which is (e² − 1)/4:
          </p>
          <Formula display tex="\tfrac12 e^2 - \tfrac14(e^2 - 1) = \tfrac14(e^2 + 1) \approx 2.097" />
        </>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Keeping the old ends.</>,
      fix: (
        <>
          In the sine hump x runs from 0 to ∛π, but u = x³ runs from 0 to π. Using ∛π as the end for u would give 1 − cos(∛π) ≈ 0.894 instead of 2. Change the ends together with the
          variable.
        </>
      ),
    },
    {
      mistake: <>Forgetting the film&rsquo;s speed.</>,
      fix: (
        <>
          The area for sin(x³) alone is not the area under sin u. Without the factor 3x² the strips change their width but not their height. Under sin(x³) from 0 to ∛π lies only ≈ 0.591, not 2.
        </>
      ),
    },
    {
      mistake: <>Choosing the two parts the wrong way around.</>,
      fix: (
        <>
          For x · cos x you could also start with u = cos x and v = x²/2. That is true, but it leaves you with x²/2 · sin x, which is harder. If it gets worse, swap the roles.
        </>
      ),
    },
    {
      mistake: <>Expecting that one of the two rules always works.</>,
      fix: (
        <>
          For e^(−x²) neither helps. It has an antiderivative, but none that can be written with the usual functions. That is why areas under{" "}
          <Link href="/concepts/normal-distribution" className={link}>
            the normal curve
          </Link>{" "}
          are calculated numerically.
        </>
      ),
    },
  ],

  check: [
    {
      question: <>A film runs 4 times as fast as reality, all the time. The real tap gives 3 liters per minute. What flow do you see on the screen?</>,
      answer: <>12 liters per minute, for a quarter of the time. The water is the same.</>,
    },
    {
      question: (
        <>
          Which u helps for <Formula tex="\int_0^2 2x\,\sqrt{x^2 + 1}\,dx" />, and what are the new ends?
        </>
      ),
      answer: <>u = x² + 1, because its slope 2x is there. The ends are 1 and 5, and the area is the one under √u between them.</>,
    },
    {
      question: <>In a box 10 wide and 6 tall, a curve rises from the lower left corner to the upper right one. Under it lies 25. How much lies left of it?</>,
      answer: <>60 − 25 = 35. That is integration by parts in one line.</>,
    },
  ],

  deeper: {
    methods: [
      {
        title: "How to choose u",
        body: (
          <>
            <p>
              <strong>Substitution.</strong> Look for an inner function: under a root, in an exponent, in a denominator, inside sin or ln. Then check whether its slope is there as a factor, up to
              a constant. If something with x is left over after you have replaced everything, either solve u = g(x) for x or try another u.
            </p>
            <p>
              <strong>By parts.</strong> Let u be the factor that gets simpler when you take its slope, and v′ the one that stays manageable. Powers like x or x² get simpler. So does ln x, whose slope is
              1/x. The functions eˣ, sin x and cos x don&rsquo;t get worse, so they are good for v′. If a power like x² is left with an x, use the rule again.
            </p>
          </>
        ),
      },
      {
        title: "When the same area comes back",
        body: (
          <>
            <p>
              Sometimes by parts leads back to where you started, and that is enough. Call A the area under sin² x from 0 to π. Take u = sin x and v′ = sin x, so v = −cos x. The box is 0 at both ends, because
              sin 0 = sin π = 0:
            </p>
            <Formula display tex="\begin{aligned} A &= \int_0^{\pi} \cos^2 x\,dx \\ &= \int_0^{\pi} (1 - \sin^2 x)\,dx = \pi - A \end{aligned}" />
            <p>
              So 2A = π, and A = π/2. The average of sin² over the arch is exactly 1/2. The{" "}
              <Link href="/concepts/fourier-series" className={link}>
                Fourier series
              </Link>{" "}
              page uses this average to find the amount of each wave.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>The area under f(3x) from 0 to 2 is a third of the area under f(u) from 0 to 6. Why?</>,
        answer: <>With u = 3x, the film always runs 3 times as fast. But f(3x) has no factor 3: the heights are missing the speed. So every strip is a third as wide and just as tall.</>,
      },
      {
        question: (
          <>
            Find <Formula tex="\int_0^{\pi} \cos x \cdot e^{\sin x}\,dx" />.
          </>
        ),
        answer: <>Take u = sin x. The ends are sin 0 = 0 and sin π = 0, so the area is 0. The film runs forward from 0 to 1 and then backward to 0, and all the water flows back.</>,
      },
      {
        question: <>Turn the picture for x · cos x on its side, so that the height becomes the new x-axis. Which area do you see?</>,
        answer: <>The curve is now arcsin, the angle that belongs to a sine. The rows left of the sine curve are the strips under it, from 0 to 1. So that area is also π/2 − 1.</>,
      },
      {
        question: <>In another crowd the number of people grows like tᵏ, with k &gt; 0. The doors open after T minutes. How long is the average wait?</>,
        answer: (
          <>
            All the waiting is the area under tᵏ, which is T^(k+1)/(k + 1). Divide by the Tᵏ people: T/(k + 1). For k = 2 that is the story&rsquo;s T/3. The later most people come, the shorter they wait.
          </>
        ),
      },
      {
        question: <>For 2 sin x cos x, one person takes u = sin x and gets sin² x. Another takes u = cos x and gets −cos² x. Who is right?</>,
        answer: <>Both. sin² x − (−cos² x) = sin² x + cos² x = 1, so the two antiderivatives differ by a constant. In F(b) − F(a) it cancels.</>,
      },
    ],
    aside: {
      title: "A film played backward",
      body: (
        <>
          <p>
            Mirror a curve between 0 and 6, and its area stays the same: f(6 − x) is the film of f, played backward. That sounds too simple to be useful. But look at this area:
          </p>
          <Formula display tex="\int_0^6 \frac{1}{1 + 2^{\,3-x}}\,dx" />
          <MirrorPicture />
          <p>
            The curve and its mirror image always add up to exactly 1. So the two areas together fill the box, 6 wide and 1 tall. They are equal, so each is exactly <strong>3</strong>. We never looked for an antiderivative.
          </p>
        </>
      ),
    },
  },
};
