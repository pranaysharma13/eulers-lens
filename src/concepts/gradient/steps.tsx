import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { START, atSummit, dirText, gradientOf, height, initialState, lengthOf, num, pathAt, plainText, pointText, slopeValue, summitDir, type GradientControl, type GradientState } from "./math";

type Step = GuidedStep<GradientState, GradientControl, keyof GradientState>;

/** The oval hill with you at (2, 1), as a map. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<GradientState>): GradientState => ({ ...initialState, p: START, gradient: false, ...over });

const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "map",
    title: "A hill and its map",
    body: (
      <>
        <p>
          The lines on the hill join places of equal height, one line for every 2 meters. Look straight down, and these <em>contour lines</em> become a map. Say where you are with two numbers, x to the east and y to the north, in squares of 10
          meters. The hill has a formula for its height in meters:
        </p>
        <Formula display tex="h(x, y) = 12 - x^2 - 2y^2" />
        <p>You stand at (2, 1). That is 12 − 4 − 2 = 6 meters up, exactly halfway.</p>
      </>
    ),
    instruction: "Drag the hill sideways to turn it. Then press Map and watch it tilt.",
    notice: () => live("Where the lines are close together, the hill is steep. They are closest to the north and south, because the hill is narrower that way."),
    // The page opens with this step's end state and no animation, so the tilt is the reader's own to start.
    enter: [{ to: base({ yaw: -40, pitch: 34 }), durationMs: 0 }],
    controls: ["view", "spin"],
  },
  {
    id: "east",
    title: "Walk east: only x changes",
    body: (
      <>
        <p>
          On a hillside, &ldquo;the slope&rdquo; depends on which way you walk. Start with one way: due east. Cut the hill open along your east&ndash;west line. On that line y stays 1, so the cut edge is the curve 10 − x². It is an ordinary parabola, and
          its slope at x = 2 is an ordinary derivative, −2x = −4.
        </p>
        <Formula display tex={(c) => `${c("basisI", "\\frac{\\partial h}{\\partial x}")} = ${c("basisI", "-2x")}`} />
        <p>
          This is a <em>partial derivative</em>: let x change and hold y still.
        </p>
      </>
    ),
    instruction: "Watch the cut, then walk along the edge with the slider.",
    notice: (s) => live(`At x = ${num(s.p[0])} the edge has slope ${num(gradientOf(s.hill, s.p)[0])}: ${gradientOf(s.hill, s.p)[0] < 0 ? "going east takes you down" : gradientOf(s.hill, s.p)[0] > 0 ? "going east takes you up" : "for a moment, going east is level"}.`),
    enter: [
      { to: base({ yaw: 20, pitch: 34, cut: "x", sliced: 0 }), durationMs: 0, holdMs: 500 },
      { to: { sliced: 1 }, durationMs: 2000, holdMs: 700 },
      { to: { yaw: 0, pitch: 0 }, durationMs: 1800 },
    ],
    controls: ["x"],
  },
  {
    id: "north",
    title: "Walk north: only y changes",
    body: (
      <>
        <p>
          Now cut the other way, along your north&ndash;south line, and look at the edge from the east. Here x stays 2, and the height along the edge is 8 − 2y². Its slope at y = 1 is −4y = −4, so going north also takes you down 4 meters per square.
        </p>
        <Formula display tex={(c) => `${c("basisJ", "\\frac{\\partial h}{\\partial y}")} = ${c("basisJ", "-4y")}`} />
        <p>Two cuts, two slopes. At your place they happen to be equal.</p>
      </>
    ),
    instruction: "Watch the cut, then walk along the edge with the slider.",
    notice: (s) => live(`At y = ${num(s.p[1])} the edge has slope ${num(gradientOf(s.hill, s.p)[1])}: ${gradientOf(s.hill, s.p)[1] < 0 ? "going north takes you down" : gradientOf(s.hill, s.p)[1] > 0 ? "going north takes you up" : "for a moment, going north is level"}.`),
    enter: [
      { to: base({ yaw: -50, pitch: 34, cut: "y", sliced: 0 }), durationMs: 0, holdMs: 500 },
      { to: { sliced: 1 }, durationMs: 2000, holdMs: 700 },
      { to: { yaw: -90, pitch: 0 }, durationMs: 1800 },
    ],
    controls: ["y"],
  },
  {
    id: "predict",
    title: "Guess first: which way is steepest?",
    body: (
      <>
        <p>
          East and north both lead down, 4 meters per square. So west and south both lead up, just as steeply. The summit lies between them, but more to the west than to the south. Which direction is the steepest of all?
        </p>
        <Predict options={["Straight toward the summit", "A little more to the south", "A little more to the west"]} testId="predict-steepest" />
      </>
    ),
    instruction: "Pick an answer, then go on and turn on the spot.",
    notice: "The dashed line leads straight to the summit. Look at how it crosses the contour lines.",
    enter: [{ to: base({ straight: true }) }],
    controls: [],
  },
  {
    id: "turn",
    title: "Turn on the spot",
    body: (
      <>
        <p>
          Stay at (2, 1) and turn once around. A small step in the direction (a, b) goes a to the east and b to the north, and each part adds its share of the climb. If (a, b) has length 1, the slope that way is
        </p>
        <Formula display tex={(c) => `${c("basisI", "-4")}\\,a\\;${c("basisJ", "-\\;4")}\\,b`} />
        <p>
          Over a full turn, the slope draws a single wave. Straight toward the summit it is ≈ 5.367. The top of the wave is a bit higher, ≈ 5.657, and it is at southwest, more to the south.
        </p>
      </>
    ),
    instruction: "Drag the arrow around, or use the slider. Compare the two buttons.",
    notice: (s) => live(`Toward ${/[a-z]/.test(dirText(s.dir)) ? "the " : ""}${dirText(s.dir)} the slope is ${plainText(slopeValue(s.hill, s.p, s.dir))}. A quarter turn away from the steepest way it is 0, and half a turn away you go down just as steeply.`),
    enter: [
      { to: base({ turn: true, zoom: 1, dir: 0 }), durationMs: 0, holdMs: 700 },
      { to: { dir: 360 }, durationMs: 6000, holdMs: 500 },
      { to: { dir: 225 }, durationMs: 1200 },
    ],
    controls: ["turn"],
  },
  {
    id: "gradient",
    title: "Two slopes in one arrow",
    body: (
      <>
        <p>
          Put the two partial derivatives into one arrow. It is called the <em>gradient</em>, written ∇h. At (2, 1) it is (−4, −4). The slope in a direction u of length 1 is the dot product of the two arrows:
        </p>
        <Formula display tex={(c) => `\\text{slope toward } ${c("input", "u")} = ${c("vector", "\\nabla h")}\\cdot ${c("input", "u")}`} />
        <p>
          A dot product is largest when both arrows point the same way. So the gradient points in the steepest direction, and its length, 4√2, is the slope there.
        </p>
      </>
    ),
    instruction: "Drag the point. Where does the arrow get longer, and where does it vanish?",
    notice: (s) =>
      live(
        atSummit(s.p)
          ? "At the summit both slopes are 0. The gradient has no length and no direction."
          : `At ${pointText(s.p)} the gradient is ${pointText(gradientOf(s.hill, s.p))}, and the steepest slope is its length, ${lengthOf(s.hill, s.p).long}.`,
      ),
    enter: [{ to: base({ gradient: true, parts: true }) }],
    controls: ["p"],
  },
  {
    id: "square",
    title: "Square to the lines",
    body: (
      <p>
        Along a contour line your height doesn&rsquo;t change, so the slope that way is 0. Then the dot product with the gradient is 0, and that means a right angle. So you can read the gradient off a map: it crosses the contour lines at right angles, toward higher
        ground, and it is long where the lines are close together. The straight line to the summit crosses them at a slant, so it isn&rsquo;t the steepest way.
      </p>
    ),
    instruction: "Drag the point all over the hill. Can you break the right angle?",
    notice: (s) =>
      live(atSummit(s.p) ? "Only the summit has no right angle: the gradient is 0 there, and the contour line is a single point." : `At ${pointText(s.p)}, on the ${num(height(s.hill, s.p))} m line, the gradient and the level direction meet at a right angle.`),
    enter: [{ to: base({ gradient: true, square: true }) }],
    controls: ["p"],
  },
  {
    id: "path",
    title: "Always the steepest way up",
    body: (
      <>
        <p>
          Set off along the gradient, look again, turn a little, and go on. If you follow the gradient at every moment, you do reach the summit, but along a curve. From (2, 1) it is exactly the parabola
        </p>
        <Formula display tex={(c) => `${c("vector", "y = \\tfrac{1}{4}x^2")}`} />
        <p>
          You first head for the long ridge in the middle and then walk along it. It is a slope field: the gradient (−2x, −4y) has slope 2y/x on the map, and this curve follows it.
        </p>
      </>
    ),
    instruction: "Watch the walk. Then look at it in 3D.",
    notice: (s) => live(s.walked < 1 ? `Now at ${pointText(pathAt(s.hill, s.p, s.walked))}, ${num(height(s.hill, pathAt(s.hill, s.p, s.walked)))} m up. The path meets every contour line at a right angle.` : "The path has reached the summit. On the way it met every contour line at a right angle."),
    enter: [
      { to: base({ path: true, walked: 0, straight: true, zoom: 1 }), durationMs: 0, holdMs: 600 },
      { to: { walked: 1 }, durationMs: 5000 },
    ],
    controls: ["view", "path"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        No, straight toward the summit is not the steepest way up. From (2, 1) that way climbs 12/√5 ≈ 5.367 meters per square. The gradient (−4, −4) points exactly southwest, ≈ 18.43° further to the south, and that way climbs 4√2 ≈ 5.657. The gradient knows only the ground
        around your feet. It shows the steepest way up from here, not the way to the top.
      </p>
    ),
    instruction: "Drag the point and compare the arrow with the dashed line. Then go to Explore.",
    notice: (s) => {
      if (atSummit(s.p)) return live("You are at the summit. There is no way up from here.");
      const [a, b] = [slopeValue(s.hill, s.p, summitDir(s.p)!), lengthOf(s.hill, s.p)];
      return live(`From ${pointText(s.p)}: straight to the summit ${plainText(a)}, along the gradient ${plainText(b)} meters per square.${Math.abs(a.value - b.value) < 1e-9 ? " Here the two ways are the same." : ""}`);
    },
    enter: [{ to: base({ gradient: true, straight: true }) }],
    controls: ["p"],
  },
];
