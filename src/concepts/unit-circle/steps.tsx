import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { UNROLL, identityText, pointText, quadrant, radText, trig, type UCControl, type UCState } from "./math";

type Step = GuidedStep<UCState, UCControl, keyof UCState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<UCState>): UCState => ({
  deg: 0,
  sweep: false,
  traced: 0,
  snap15: false,
  showTriangle: true,
  showTan: false,
  showWave: false,
  showRadian: false,
  showMirror: false,
  units: "deg",
  ...over,
});

const now = (s: UCState) => `Right now θ = ${trig(s.deg).deg}° and the point is ${pointText(trig(s.deg))}.`;

export const steps: readonly Step[] = [
  {
    id: "walk",
    title: "Your position is (cos θ, sin θ)",
    body: (
      <>
        <p>
          Picture a circle of radius 1 around the origin. Start at (1, 0), due east, and walk counterclockwise. The angle you
          have turned through, measured from the positive x-axis, is θ. Wherever you stop, your x coordinate is called the{" "}
          <em>cosine</em> of θ and your y coordinate its <em>sine</em>. That is the whole definition.
        </p>
        <Formula display tex={(c) => `P = (${c("input", "\\cos\\theta")},\\ ${c("output", "\\sin\\theta")})`} />
      </>
    ),
    instruction: "Drag the point around the circle.",
    notice: (s) => (
      <span data-testid="notice-live">
        cos θ is how far right (blue), sin θ how far up (orange). At 40° the point is ≈ (0.766, 0.6428). {now(s)}
      </span>
    ),
    enter: [{ to: base({}) }, { to: { deg: 40 }, durationMs: 1200 }],
    controls: ["drag"],
  },
  {
    id: "radians",
    title: "Measuring angles by distance walked",
    body: (
      <p>
        On a circle of radius 1, an angle can also be measured by how far you walk along the circle. That distance is the
        angle in <em>radians</em>. The dashed arc is exactly 1 radian: as long as the radius, about 57.30°. A full lap is
        the circumference, 2π, so half a lap, 180°, is π radians.
      </p>
    ),
    instruction: "Watch θ reach 57°, then 180°. Then move the slider.",
    notice: (s) => {
      const r = radText(s.deg);
      return (
        <span data-testid="notice-live">
          57° ≈ 0.9948 rad, just short of the 1-radian mark; 1 rad ≈ 57.30°. 180° = π ≈ 3.142 rad. Right now θ = {trig(s.deg).deg}° = {r.full} rad.
        </span>
      );
    },
    enter: [{ to: base({ showRadian: true }) }, { to: { deg: 57 }, durationMs: 1300, holdMs: 900 }, { to: { deg: 180 }, durationMs: 1500 }],
    controls: ["theta"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          30° is a third of the way from 0° to 90°, where the point is at height 1. So at 30°, how high is the point? In
          other words, what is sin 30°?
        </p>
        <Predict options={["About a third", "Exactly one half", "About 0.7"]} testId="predict-sin30" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. At 0° the height is 0, and at 90° it is 1.</span>,
    enter: [{ to: base({}) }],
    controls: [],
  },
  {
    id: "thirty",
    title: "30°: exactly one half",
    body: (
      <p>
        sin 30° is exactly 1/2, not a third. Here is why. Mirror the point to −30°. The origin and the two points form a
        triangle with two sides of length 1 and a 60° angle between them, so its other two angles are equal and add up to
        120°: every angle is 60° and it is equilateral. The dashed side is therefore 1, and the x-axis cuts it in half, so the point is at height 1/2.
        Then the Pythagorean theorem gives cos 30° = √(1 − 1/4) = √3/2.
      </p>
    ),
    instruction: "Look at the triangle formed by the origin and the two points.",
    notice: (
      <span data-testid="notice-live">
        At 30° the point is (√3/2, 1/2) ≈ (0.866, 0.5). The height does not grow in step with the angle.
      </span>
    ),
    enter: [{ to: base({}) }, { to: { deg: 30 }, durationMs: 1000 }, { to: { showMirror: true }, durationMs: 0 }],
    controls: [],
  },
  {
    id: "45-60",
    title: "45° and 60°",
    body: (
      <p>
        At 45° the point is on the line y = x, so its two coordinates are equal: x² + x² = 1 gives x = √2/2. The point at
        60° is the 30° point reflected in the line y = x, so its coordinates swap: (1/2, √3/2). These three angles give
        exact values you can rebuild any time.
      </p>
    ),
    instruction: "Watch, then drag the point to other angles.",
    notice: (s) => (
      <span data-testid="notice-live">
        45°: (√2/2, √2/2) ≈ (0.7071, 0.7071). 60°: (1/2, √3/2). {now(s)}
      </span>
    ),
    enter: [{ to: base({ deg: 30 }) }, { to: { deg: 45 }, durationMs: 700, holdMs: 900 }, { to: { deg: 60 }, durationMs: 700 }],
    controls: ["drag"],
  },
  {
    id: "quadrants",
    title: "Past 90°",
    body: (
      <p>
        Nothing in the definition stops at 90°. Keep walking to 150°. Now you are left of the origin, so the x coordinate,
        cos 150°, is negative. 150° is the 30° point mirrored across the y-axis, so it is (−√3/2, 1/2). The signs of cos and
        sin always follow the quadrant you are in.
      </p>
    ),
    instruction: "Watch, then drag the point into every quadrant.",
    notice: (s) => (
      <span data-testid="notice-live">
        Quadrant I (+, +), II (−, +), III (−, −), IV (+, −). Right now θ = {trig(s.deg).deg}°, {quadrant(s.deg)}: {pointText(trig(s.deg))}.
      </span>
    ),
    enter: [{ to: base({ deg: 60 }) }, { to: { deg: 150 }, durationMs: 1300 }],
    controls: ["drag"],
  },
  {
    id: "always-one",
    title: "cos² + sin² = 1, always",
    body: (
      <>
        <p>
          The blue leg, the orange leg and the radius form a right triangle with hypotenuse 1, in every quadrant. The
          Pythagorean theorem then says the squares of the legs add up to 1², for every angle:
        </p>
        <Formula display tex={(c) => `${c("input", "\\cos^2\\theta")} + ${c("output", "\\sin^2\\theta")} = 1`} />
      </>
    ),
    instruction: "Drag the point anywhere and check the sum.",
    notice: (s) => <span data-testid="notice-live">At 150°: 3/4 + 1/4 = 1. Right now θ = {trig(s.deg).deg}°: {identityText(trig(s.deg))}.</span>,
    enter: [{ to: base({ deg: 150 }) }, { to: { deg: 230 }, durationMs: 1200 }],
    controls: ["drag"],
  },
  {
    id: "unroll",
    title: "Unroll the walk: the sine wave",
    body: (
      <p>
        Plot your height, sin θ, against the angle θ in radians as you walk one full lap. The heights trace a wave that
        rises to 1, falls to −1 and returns to 0 at 2π, then repeats lap after lap. Back to the track: one twelfth of a lap
        is 30°, so you are exactly sin 30° = 1/2 km north of the center, after walking π/6 ≈ 0.5236 km.
      </p>
    ),
    instruction: "Watch the walk unroll, then drag the point and follow it on the wave.",
    notice: (
      <span data-testid="notice-live">
        One lap of the circle is one wave, 2π long. The angle ends back at 0°, the same point as 360°.
      </span>
    ),
    // sweep is set in the first keyframe, so the target 360° is not wrapped to 0° before it is reached.
    enter: [{ to: base({ showWave: true, sweep: true }) }, UNROLL[1], UNROLL[2]],
    controls: ["drag"],
  },
];
