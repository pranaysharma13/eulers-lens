// Theory for the chain rule page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 6a math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { ChainState } from "./math";

const MAP = { hill: "oval", yaw: 0, pitch: 90, step: false } as const;

export const theory: ConceptTheory<ChainState> = {
  answer: (
    <p>
      No. On the oval hill 12 − x² − 2y², a circle of radius 2 has height <strong>8 − 4 sin² t</strong>. It goes from 8 m in the east and west down to 4 m in the north and south, twice per lap. At 2 squares per minute, counterclockwise, you climb fastest in the northwest and the southeast: 4 m per minute.
    </p>
  ),

  definition: (
    <>
      <p>
        A path is a pair of functions (x(t), y(t)). Its <em>velocity</em> is the arrow (x′(t), y′(t)). Suppose both functions have a derivative at time t, and f is differentiable at the point where you are then. The <em>chain rule</em> says how fast f changes along the path:
      </p>
      <Formula display tex={(c) => `\\begin{aligned} \\frac{d}{dt}\\,${c("output", "f(x(t), y(t))")} &= \\frac{\\partial f}{\\partial x}\\,x'(t) + \\frac{\\partial f}{\\partial y}\\,y'(t)\\\\ &= ${c("vector", "\\nabla f")}\\cdot ${c("input", "(x'(t), y'(t))")} \\end{aligned}`} />
      <p>
        If you walk straight in a direction u of length 1, at one square per unit of time, the velocity is u. The rate is then the slope in that direction, the <em>directional derivative</em>:
      </p>
      <Formula display tex={(c) => `${c("vector", "\\nabla f")}\\cdot ${c("input", "u")}`} />
    </>
  ),

  why: {
    title: "Why the rule holds, and what follows for the gradient",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>The rule.</strong> In a short time s you move by a step (Δx, Δy) of length d. Differentiable means that the tangent plane is off by an error E that is small even next to d:
        </p>
        <Formula display tex={`\\Delta f = \\frac{\\partial f}{\\partial x}\\,\\Delta x + \\frac{\\partial f}{\\partial y}\\,\\Delta y + E,\\quad \\frac{E}{d} \\to 0`} />
        <p>
          Divide by s and let s go to 0. Then Δx/s goes to x′(t) and Δy/s goes to y′(t). The last part is E/s = (E/d) · (d/s). The first factor goes to 0, and d/s stays bounded, because its size goes to your speed. So E/s goes to 0. (If d = 0 for some s, there is no error at all.)
        </p>
        <p>
          <strong>The gradient page&rsquo;s three facts</strong> now hold wherever f is differentiable. The slope in a direction u is ∇f · u, by the rule for a straight path. That dot product is |∇f| cos θ, so it is largest when u points along the gradient, and then it is |∇f|.
        </p>
        <p>
          <strong>The right angle.</strong> Walk along a contour line. Then f doesn&rsquo;t change, so ∇f · velocity = 0. This needs a contour line that you can walk as a smooth path without stopping. Near a point where the gradient is continuous and not 0, there always is one. That is the implicit function theorem, which we use here without proof.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "The walk, at one moment",
      problem: <p>You walk the circle (2 cos t, 2 sin t) on the oval hill. How fast do you climb in the northwest?</p>,
      solution: (
        <p>
          You are at (−√2, √2). The gradient (−2x, −4y) is (2√2, −4√2), and the velocity (−2 sin t, 2 cos t) is (−√2, −√2). The dot product is −4 + 8 = 4 m per minute. Directly: the derivative of 8 − 4 sin² t is −4 sin 2t, and at t = 3π/4 that is 4 as well.
        </p>
      ),
      sandbox: { ...MAP, path: "circle", r: 2, way: 1, speed: 2, turn: 135, graph: true, arrows: true },
    },
    {
      title: "A cyclist on sloping land",
      problem: <p>You ride 12 km/h to the east and 9 km/h to the north at the same time. The land rises 5 m per kilometer to the east and falls 4 m per kilometer to the north. How fast do you gain height?</p>,
      solution: (
        <p>
          5 · 12 − 4 · 9 = 60 − 36 = 24 m per hour. Your speed is √(144 + 81) = 15 km/h, so that is 24/15 = 1.6 m per kilometer of road.
        </p>
      ),
    },
    {
      title: "The slope of a contour line",
      problem: <p>On the map of the oval hill, which way does the contour line through (2, 1) run?</p>,
      solution: (
        <p>
          Along it, the height doesn&rsquo;t change: −4 dx − 4 dy = 0. So dy/dx = −1. The line runs exactly from northwest to southeast there, at a right angle to the gradient (−4, −4).
        </p>
      ),
      sandbox: { ...MAP, path: "line", dir: 135, along: 0, speed: 2, graph: true, arrows: true },
    },
  ],

  pitfalls: [
    {
      mistake: <>Multiplying the length of the gradient by your speed, whichever way you walk.</>,
      fix: <>That is the rate only if you walk along the gradient. In the northwest the gradient has length 2√10 ≈ 6.325 and your speed is 2, but you climb 4 m per minute, not ≈ 12.65.</>,
    },
    {
      mistake: <>Mixing up meters per minute and meters per square.</>,
      fix: <>The slope of the ground is per square. The chain rule multiplies it by how many squares you walk per minute. Walk twice as fast and the rate doubles, but the slope stays.</>,
    },
    {
      mistake: <>Using the rule where the function isn&rsquo;t differentiable.</>,
      fix: <>For √|xy| both partial derivatives at the origin are 0, so the rule would give 0 on every path. But along (t, t) the height is |t|, which has a sharp corner at t = 0 and no derivative there.</>,
    },
  ],

  check: [
    {
      question: <>A garden is 10 m by 5 m. It gets 0.2 m longer and 0.3 m wider per day. How fast does its area grow at that moment?</>,
      answer: <>5 · 0.2 + 10 · 0.3 = 4 m² per day. These are the two strips of the tangent plane page, now per day.</>,
    },
    {
      question: <>Let f(x, y) = x²y and walk along (t², t³). How fast does f change at t = 1?</>,
      answer: <>At (1, 1) the gradient (2xy, x²) is (2, 1), and the velocity (2t, 3t²) is (2, 3). The rate is 4 + 3 = 7. Directly: f = t⁴ · t³ = t⁷, with derivative 7 at t = 1.</>,
    },
    {
      question: <>On the circle around the oval hill, where is your rate 0, although the gradient isn&rsquo;t?</>,
      answer: <>In the east, north, west and south. There you walk at a right angle to the gradient, and you are at a highest or a lowest point of your lap.</>,
    },
  ],
};
