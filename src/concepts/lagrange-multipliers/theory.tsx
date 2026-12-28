// Theory for the Lagrange multipliers page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 6b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { LagrangeState } from "./math";

const MAP = { hill: "oval", trail: "line", yaw: 0, pitch: 90, follow: false, tell: true, line: "under", arrows: true, spots: false, ghost: false, closest: true, graph: true } as const;

export const theory: ConceptTheory<LagrangeState> = {
  answer: (
    <p>
      No. On the oval hill 12 − x² − 2y², the trail x + y = 3 comes closest to the summit at (1.5, 1.5), <strong>5.25 m</strong> up. Its highest point is (2, 1), at <strong>6 m</strong>. There the trail touches the 6 m contour line, and the gradient (−4, −4) is at a right angle to the trail.
    </p>
  ),

  definition: (
    <>
      <p>
        We look for the highest or lowest value of f(x, y) under a <em>constraint</em> g(x, y) = c. Here f is the height, and the constraint is the trail. Suppose f and g have continuous partial derivatives. If a point is highest or lowest on the trail close by, and <Formula tex={(c) => c("input", "\\nabla g")} /> isn&rsquo;t 0 there, then
      </p>
      <Formula display tex={(c) => `${c("vector", "\\nabla f")} = \\lambda\\,${c("input", "\\nabla g")},\\quad g(x, y) = c`} />
      <p>
        for some number λ, the <em>Lagrange multiplier</em>. These are three equations for x, y and λ, and their solutions are only candidates. If the trail is bounded and includes its ends, a highest and a lowest point exist. Compare the candidates, the ends, and any points where ∇g = 0.
      </p>
    </>
  ),

  why: {
    title: "Why the arrows line up, and why λ is a rate",
    collapsed: true,
    body: (
      <>
        <p>
          Walk along the trail through its highest point, without stopping. Where ∇g ≠ 0 there is always a smooth path like that (the implicit function theorem, used here without proof). Let v be your velocity at the top. Your height has a maximum there, so its rate is 0. By the chain rule, ∇f · v = 0.
        </p>
        <p>
          All along the trail, g stays at c. So ∇g · v = 0 as well. Both gradients are at a right angle to v, and in the plane that leaves only one line for them. Since ∇g isn&rsquo;t 0, ∇f is a multiple of it.
        </p>
        <p>
          <strong>λ is a rate.</strong> Let M(c) be the best value on the trail g = c, reached at the point p(c), and suppose p(c) changes smoothly with c. By the chain rule, M′(c) = ∇f · p′(c) = λ ∇g · p′(c). But g(p(c)) = c, so ∇g · p′(c) = 1. What remains is M′(c) = λ.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "The closest point, by the same method",
      problem: <p>Which point of x + y = 3 is closest to the summit at (0, 0) on the map?</p>,
      solution: (
        <p>
          Make x² + y², the squared distance, as small as possible. The equations 2x = λ and 2y = λ give x = y, so the point is (1.5, 1.5). There the trail touches a circle around the summit, instead of an oval.
        </p>
      ),
    },
    {
      title: "Another trail, and a prediction",
      problem: <p>Find the highest point of the trail x + 2y = 3 on the oval hill. How high is the top of x + 2y = 3.1?</p>,
      solution: (
        <p>
          −2x = λ and −4y = 2λ give x = y, so the top is (1, 1), at 9 m, with λ = −2. For 3.1, λ predicts 9 − 2 · 0.1 = 8.8 m. The exact top is 12 − 3.1²/3 ≈ 8.797 m.
        </p>
      ),
      sandbox: { ...MAP, a: 1, b: 2, c: 3, t: 0.2 },
    },
    {
      title: "How a current splits",
      problem: <p>A current of 10 A splits into x through a resistor of 2 Ω and y through one of 3 Ω, side by side. Which split makes the least heat, 2x² + 3y² watts?</p>,
      solution: (
        <p>
          4x = λ and 6y = λ with x + y = 10 give x = 6 A, y = 4 A and λ = 24. The heat is 72 + 48 = 120 W. The current really splits like this: both resistors get the same voltage, 12 V.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Taking every candidate for a highest point.</>,
      fix: <>The round trail of the story has four candidates, at 11 m, 3 m and twice 2 m. Compare their heights.</>,
    },
    {
      mistake: <>Writing the constraint so that ∇g = 0.</>,
      fix: <>(x + y − 3)² = 0 is the same trail, but there its gradient is 0. So ∇h = λ∇g fails at (2, 1), although that is still the top.</>,
    },
    {
      mistake: <>Reading λ as a fact about the place alone.</>,
      fix: <>It also depends on how you write the constraint. For 2x + 2y = 6, the same trail, λ is −2 instead of −4.</>,
    },
  ],

  check: [
    {
      question: <>The trail is x = 2. Where is its highest point on the oval hill, and what is λ?</>,
      answer: <>∇g = (1, 0), so −4y = 0 and −2x = λ. The top is (2, 0), at 8 m, with λ = −4. It is also the closest point.</>,
    },
    {
      question: <>You stand at (1, 2) on the trail x + y = 3. Which way along the trail is up?</>,
      answer: <>∇h = (−2, −8). Toward the southeast, (1, −1), the rate is −2 + 8 = 6. That is positive, so southeast is up.</>,
    },
    {
      question: <>In the current example, about how much more heat does 10.1 A make than 10 A?</>,
      answer: <>24 · 0.1 = 2.4 W more. Exactly, it is 2.412 W.</>,
    },
  ],
};
