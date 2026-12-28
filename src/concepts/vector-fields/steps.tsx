import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { piFull, piText } from "@/lib/field";
import { change, num } from "@/lib/math/terms";
import { heightAt, hereOf, initialState, lengthText, pointText, totalWork, workSoFar, type FieldsControl, type FieldsState } from "./math";

type Step = GuidedStep<FieldsState, FieldsControl, keyof FieldsState>;

/** The whirlpool of the question. Every first keyframe sets every field. */
const base = (over: Partial<FieldsState>): FieldsState => ({ ...initialState, corner: [0, 1], push: false, graph: false, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "arrows",
    title: "An arrow at every point",
    body: (
      <>
        <p>
          A <em>vector field</em> puts an arrow at every point (x, y). In a slope field the arrows only showed a direction. Here their length counts too. This one is a whirlpool:
        </p>
        <Formula display tex={(c) => `${c("vector", "F")}(x, y) = ${c("vector", "(-y,\\, x)")}`} />
        <p>
          At (1, 0) the arrow is (0, 1): the water flows north at 1 m/s. At (2, 0) it flows twice as fast. One unit on the map is 1 m. Put leaves on the water, and they follow the arrows.
        </p>
      </>
    ),
    instruction: "Watch the leaves, or move them yourself with the slider.",
    notice: (s) => live(`${s.laps === 0 ? "The leaves start at different distances from the middle." : `Every leaf has done ${num(s.laps * 360)}° of its lap.`} Further out the water is faster, but the lap is longer too, so each one needs 2π ≈ 6.283 s.`),
    enter: [{ to: base({ leaves: true, laps: 0 }), durationMs: 0, holdMs: 700 }, { to: { laps: 1 }, durationMs: 6500 }],
    controls: ["leaves"],
  },
  {
    id: "along",
    title: "Only what goes your way counts",
    body: (
      <>
        <p>
          Moving water pushes a boat. We use a simple model: where the water flows at 1 m/s, it pushes our toy boat with a force of 1 newton (N) in the direction of the arrow. This boat travels due west, 1 m north of the middle.
        </p>
        <p>The push points partly along the route and partly sideways. Only the part along the route helps. You get it with the dot product of the push and your direction:</p>
        <Formula display tex={(c) => `${c("vector", "F")}\\cdot ${c("input", "u")} = ${c("vector", "(-1,\\, x)")}\\cdot${c("input", "(-1,\\, 0)")} = ${c("area", "1")}`} />
      </>
    ),
    instruction: "Move the boat along its route and watch both arrows.",
    notice: (s) => {
      const { p, push } = hereOf(s);
      return live(`At ${pointText(p)} the push is ${pointText(push)}. ${push[1] === 0 ? "All of it goes along the route" : `It pushes the boat ${push[1] > 0 ? "to the north" : "to the south"} too, but along the route it is 1 N`}, like everywhere on this route.`);
    },
    enter: [
      { to: base({ route: "straight", from: [2, 1], to: [-2, 1], s: 0.1, push: true }), durationMs: 0, holdMs: 800 },
      { to: { s: 0.8 }, durationMs: 3500 },
    ],
    controls: ["place"],
  },
  {
    id: "add",
    title: "Add it up",
    body: (
      <>
        <p>
          Force times distance is <em>work</em>, counted in joules: 1 N along 1 m is 1 J. If the push changes on the way, cut the route into tiny steps and add up. On a graph of the push along the route, the work is the area under the curve.
        </p>
        <p>
          On the north half of the whirlpool, the water flows exactly your way, with 1 N all the time. The route is π meters long, so the work is
        </p>
        <Formula display tex={(c) => `\\int_C ${c("vector", "F")}\\cdot d${c("input", "r")} = ${c("area", "\\pi")} \\approx 3.142`} />
        <p>
          This is a <em>line integral</em>: an integral along a route C.
        </p>
      </>
    ),
    instruction: "Take the boat around the north half.",
    notice: (s) => live(s.s >= 1 ? "The whole area is a rectangle, 1 N high and π m long: π ≈ 3.142 J." : `The boat has done ${num(s.s * 100)}% of the route, and the water has given it ${num(workSoFar(s))} J.`),
    enter: [
      { to: base({ route: "ccw", s: 0, push: true, graph: true }), durationMs: 0, holdMs: 800 },
      { to: { s: 0.6 }, durationMs: 2600, holdMs: 900 },
      { to: { s: 1 }, durationMs: 1800 },
    ],
    controls: ["place"],
  },
  {
    id: "three",
    title: "Same start, same goal",
    body: (
      <>
        <p>Now take the south half. The water is just as fast there, but it flows against you all the way. Every step counts negative, and the work is −π J. The motor has to make up for it.</p>
        <p>
          And straight through the middle? There the water pushes you only sideways. Nothing goes along the route, so the work is exactly 0.
        </p>
        <p>One start, one goal, three different totals. In a whirlpool, the route matters.</p>
      </>
    ),
    instruction: "Send the boat along each of the three routes.",
    notice: (s) => {
      const name = { ccw: "North half", straight: "Through the middle", cw: "South half", corner: "Bent route", lap: "One lap" }[s.route];
      return live(s.s < 1 ? `${name}: ${num(workSoFar(s))} J so far.` : `${name}: ${piFull(totalWork(s))} J.${s.route === "cw" ? " Going the other way along the north half would also give −π." : ""}`);
    },
    enter: [
      { to: base({ route: "ccw", s: 1, push: true, graph: true, others: "halves" }), durationMs: 0, holdMs: 1000 },
      { to: { route: "straight", s: 0 }, durationMs: 0, holdMs: 300 },
      { to: { s: 1 }, durationMs: 2200, holdMs: 900 },
      { to: { route: "cw", s: 0 }, durationMs: 0, holdMs: 300 },
      { to: { s: 1 }, durationMs: 2600 },
    ],
    controls: ["routes", "place"],
  },
  {
    id: "predict",
    title: "Guess first: is a detour worth it?",
    body: (
      <>
        <p>
          A new route: straight to a corner at (0, 1), then straight to the goal. It is ≈ 2.828 m long, and the water does 2 J of work. Now move the corner far out to the east, to (2.5, 1). The route becomes almost twice as long, and out there the water is much faster.
        </p>
        <Predict options={["The water gives more", "It gives less", "Exactly the same"]} testId="predict-detour" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "On the long route the boat first sails away from the goal, and then all the way back.",
    enter: [{ to: base({ others: "detour", tell: false }) }],
    controls: [],
  },
  {
    id: "corner",
    title: "Exactly the same",
    body: (
      <>
        <p>
          2 J again. On a straight leg, the push along the route never changes: it equals the distance between the leg&rsquo;s line and the middle, and it helps if you pass the middle counterclockwise. So the work on a leg is distance times length. That is twice the area of the triangle between the leg and the middle.
        </p>
        <p>
          Both triangles stand on a base of 1 m, from the middle to the start or to the goal. Only their height matters, and that is b, the height of the corner:
        </p>
        <Formula display tex={(c) => `${c("area", "\\text{work}")} = 2\\cdot\\tfrac{b}{2} + 2\\cdot\\tfrac{b}{2} = ${c("area", "2b")}`} />
      </>
    ),
    instruction: "Drag the corner, first sideways, then up and down.",
    notice: (s) => live(`Corner at ${pointText(s.corner)}: the route is ${lengthText(s)} m long, and the work is 2 · ${s.corner[1] < 0 ? `(${num(s.corner[1])})` : num(s.corner[1])} = ${piText(totalWork(s))} J.`),
    enter: [
      { to: base({ wedges: true }), durationMs: 0, holdMs: 900 },
      { to: { corner: [2.5, 1] }, durationMs: 2600, holdMs: 900 },
      { to: { corner: [-1.5, 1] }, durationMs: 3000 },
    ],
    controls: ["corner"],
  },
  {
    id: "hill",
    title: "The arrows of a hill",
    body: (
      <>
        <p>
          The gradient of the oval hill h = 12 − x² − 2y² is a vector field too. Its arrows point uphill, and their length is the slope. Along a step, the part of the arrow that goes your way tells you how much you climb. So the total along a route is the height you gain:
        </p>
        <Formula display tex={(c) => `\\int_C ${c("vector", "\\nabla h")}\\cdot d${c("input", "r")} = ${c("output", "h(\\text{goal})")} - ${c("output", "h(\\text{start})")}`} />
        <p>
          From 4 m to 10 m that is 6 m, on every route. Even straight over the 12 m summit: 8 m up, then 2 m down. One square of this map is 10 m wide.
        </p>
      </>
    ),
    instruction: "Drag the corner anywhere on the hill.",
    notice: (s) => live(s.s < 1 ? `Straight over the hill: ${num(workSoFar(s))} m gained so far, at a height of ${num(heightAt(hereOf(s).p))} m.` : `${s.route === "corner" ? `Through ${pointText(s.corner)}` : "Straight over the summit"}, the total is ${piText(totalWork(s))} m. Only start and goal count.`),
    enter: [
      { to: base({ field: "hill", route: "straight", from: [0, -2], to: [0, 1], corner: [0, -0.5], s: 0 }), durationMs: 0, holdMs: 700 },
      { to: { s: 1 }, durationMs: 3500, holdMs: 700 },
      { to: { route: "corner" }, durationMs: 0 },
      { to: { corner: [2.5, 0] }, durationMs: 1500, holdMs: 700 },
      { to: { corner: [-2.5, 0.5] }, durationMs: 2500 },
    ],
    controls: ["corner"],
  },
  {
    id: "lap",
    title: "A lap that doesn’t close",
    body: (
      <>
        <p>
          Could the whirlpool be the arrows of some hill, seen as a map? Then the work so far would be the height you have gained. So let&rsquo;s build that hill along one lap, counterclockwise at 1 m from the middle.
        </p>
        <p>
          You climb all the way around. After the lap you are back where you started, but 2π higher. No hill can do that: a place has only one height. So no height has these arrows. On a real hill, every closed walk gives 0.
        </p>
      </>
    ),
    instruction: "Compare the lap in the whirlpool with a lap on the oval hill.",
    notice: (s) => {
      const hill = s.field === "hill";
      if (s.s < 1) return live(hill ? `So far your height has changed by ${change(workSoFar(s))} m.` : `The curve has climbed to ${num(workSoFar(s))} so far.`);
      return live(hill ? "On the hill the curve goes down and up twice, and it closes: the total is 0." : "After one lap the curve ends 2π ≈ 6.283 above its start.");
    },
    enter: [
      { to: base({ route: "lap", stairs: true, s: 0 }), durationMs: 0, holdMs: 700 },
      { to: { s: 1 }, durationMs: 5000 },
    ],
    controls: ["stairs", "place"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          No, the water doesn&rsquo;t help them equally. The boat that goes counterclockwise with the whirlpool, around the north, gets π ≈ 3.142 J. The boat around the south loses the same amount. The speed of the water is equal on both routes, but its direction isn&rsquo;t.
        </p>
        <p>
          The two halves together make one lap, and that is where the difference comes from: π − (−π) = 2π. If every lap gave 0, as on a hill, all routes would give the same total.
        </p>
      </>
    ),
    instruction: "Go to Explore and try other fields and routes.",
    notice: "Two routes from the same start to the same goal always make a closed walk: out along one, back along the other.",
    enter: [{ to: base({ route: "ccw", s: 1, others: "halves" }) }],
    controls: ["routes"],
  },
];
