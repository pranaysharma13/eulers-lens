// Theory for ratios and percentages. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked "about" or ≈, and each one is checked by the A1 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { RatioState } from "./math";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<RatioState> = {
  answer: (
    <p>
      The real park covers <strong>3 km²</strong>: it is 2 km long and 1.5 km wide. Its lengths are 50,000 times those on the map, so its area is 50,000² = 2,500,000,000 times the 12 cm² on the map.
    </p>
  ),

  definition: (
    <>
      <p>
        <strong>Ratio.</strong> The ratio a : b compares two numbers by dividing them, so b must not be 0. Two ratios are equal when the{" "}
        <Link href="/concepts/fractions" className={link}>
          fractions
        </Link>{" "}
        are equal, which you can check by multiplying across:
      </p>
      <Formula display tex="\frac{a}{b} = \frac{c}{d} \quad\text{exactly when}\quad ad = bc" />
      <p>
        <strong>Scaling.</strong> Multiply every length of a shape by k &gt; 0. Then
      </p>
      <Formula display tex={(c) => `\\begin{aligned} \\text{lengths}&: \\times\\, ${c("output", "k")} \\\\ \\text{areas}&: \\times\\, ${c("output", "k^2")} \\\\ \\text{volumes}&: \\times\\, ${c("output", "k^3")} \\end{aligned}`} />
      <p>Angles don&rsquo;t change, and neither do the ratios between the shape&rsquo;s own lengths.</p>
      <p>
        <strong>Percent.</strong> p% is the number p/100. A change of p% (negative for a cut) is one multiplication:
      </p>
      <Formula display tex={(c) => `${c("output", "\\text{new}")} = ${c("input", "\\text{old}")} \\cdot \\left(1 + \\frac{p}{100}\\right)`} />
      <p>To go back, divide by the same factor. This works for every p except −100: after 100% off there is nothing left to go back from.</p>
      <p>
        <strong>Percentage points</strong> are the plain difference between two percentages.
      </p>
    </>
  ),

  why: {
    title: "Why areas get the factor k²",
    collapsed: true,
    body: (
      <>
        <p>
          Take a square with the side 1. After scaling its side is k, so its area is k · k = k². This is the definition of a rectangle&rsquo;s area, and it also works when k is not a whole number. A
          square of any other size behaves the same way: s² becomes (ks)² = k²s².
        </p>
        <p>
          Now take any shape, even one with a curved edge. Put a fine grid on it. The squares that lie completely inside have a little less area than the shape, and the squares that touch it have a little
          more. Scaling multiplies both totals by k². So the new area lies between k² times the one and k² times the other. Make the grid finer and the two totals close in on each other. Only k² times the
          old area stays in between.
        </p>
        <p>With little cubes instead of squares you get k · k · k = k³ for volumes.</p>
      </>
    ),
  },

  examples: [
    {
      title: "Syrup and water",
      problem: <p>A drink is mixed from syrup and water in the ratio 1 : 6. How much syrup is in 1.4 liters of the drink?</p>,
      solution: (
        <p>
          One part syrup and six parts water make seven parts. Each part is 1.4 ÷ 7 = 0.2 liters. So there are 0.2 liters of syrup and 1.2 liters of water.
        </p>
      ),
    },
    {
      title: "A small statue",
      problem: <p>A solid bronze statue is 2 m tall and weighs 800 kg. How tall and how heavy is a solid bronze model at the scale 1 : 20?</p>,
      solution: (
        <>
          <p>Lengths are divided by 20, so the model is 10 cm tall. Its weight goes with the volume, which is divided by 20³ = 8,000:</p>
          <Formula display tex="\frac{800\text{ kg}}{8000} = 0.1\text{ kg} = 100\text{ g}" />
          <p>To paint the model you need 1/20² = 1/400 of the paint, if the coat is just as thick.</p>
        </>
      ),
    },
    {
      title: "Taking the tax back out",
      problem: <p>A restaurant bill is $54, with 8% tax already included. How much was it before tax?</p>,
      solution: (
        <p>
          The tax was 8% of the price without tax, so price × 1.08 = 54. Divide: 54 ÷ 1.08 = $50. Taking 8% off the $54 gives $49.68. That is too little, because 8% of 54 is more than 8% of 50.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: "“The scale is 1 : 50,000, so the real area is 50,000 times as large.”",
      fix: "That is the factor for lengths. Areas get it twice: once along, once across. Volumes get it three times.",
    },
    {
      mistake: "“25% up and then 25% off cancel out.”",
      fix: "The two percentages are taken from different amounts. The factors are 1.25 · 0.75 = 0.9375, so you end 6.25% below the start. To undo × 1.25, divide by 1.25.",
    },
    {
      mistake: "“From 4% to 5% is a rise of 1%.”",
      fix: "It is a rise of 1 percentage point. Compared with the old 4%, it is 25% more.",
    },
    {
      mistake: "“Mixed 1 : 6, so 1/6 of the drink is syrup.”",
      fix: "1 : 6 compares the syrup with the water. The whole drink has 7 parts, so 1/7 of it is syrup.",
    },
  ],

  check: [
    {
      question: "On a map at 1 : 25,000 a lake covers 8 cm². How many square kilometers is it?",
      answer: <p>1 cm stands for 25,000 cm = 250 m = 1/4 km. So 1 cm² stands for 1/16 km², and the lake is 8/16 = 0.5 km².</p>,
    },
    {
      question: "What is 4% of 75? Can you do it in your head?",
      answer: (
        <p>
          3. Both 4% of 75 and 75% of 4 are 4 · 75/100, so they are the same number. And three quarters of 4 is easy. The swap always works: a% of b = b% of a.
        </p>
      ),
    },
    {
      question: "The battery drops from 80% to 60%. How many percentage points is that, and how many percent of the charge that was there?",
      answer: <p>20 percentage points. Of the 80, 20 is a quarter, so 25% of the charge is gone.</p>,
    },
  ],

  deeper: {
    methods: [
      {
        title: "Compare with a unit rate",
        body: (
          <>
            <p>
              Which is the better buy: 750 g of coffee for $4.20, or 1.2 kg for $6.36? Amounts and prices both differ, so bring both offers to the same amount. The easiest one is 1. Divide the price by
              the amount:
            </p>
            <Formula display tex="\begin{aligned} 4.20 \div 0.75 &= 5.60 \\ 6.36 \div 1.2 &= 5.30 \end{aligned}" />
            <p>
              The large pack costs $5.30 per kilogram, the small one $5.60. This also answers other questions at once: at $5.30 per kilogram, 2 kg would be $10.60. On a graph of price against amount, the unit
              rate is the{" "}
              <Link href="/concepts/slope" className={link}>
                slope
              </Link>{" "}
              of the line through 0.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: "Three of the eight seats in a van are taken. What percentage is that?",
        answer: <p>3 ÷ 8 = 0.375, and that is 37.5 out of 100: 37.5%.</p>,
      },
      {
        question: "After a rise of 12% the rent is $1,008. What was it before?",
        answer: <p>Old rent × 1.12 = 1008, so the old rent was 1008 ÷ 1.12 = $900. Check: 12% of 900 is 108.</p>,
      },
      {
        question: "Which setting on a copier doubles the area of a picture?",
        answer: (
          <p>
            The factor k for the lengths must satisfy k² = 2, so k = √2 ≈ 1.414. That is about 141%. A setting of 200% would give four times the area. (Why √2 is not a fraction is on the page about{" "}
            <Link href="/concepts/fractions" className={link}>
              fractions
            </Link>
            .)
          </p>
        ),
      },
      {
        question: "In 1.4 liters of a drink there are 0.2 liters of syrup. You add another 0.2 liters of syrup. Does it now taste twice as strong?",
        answer: (
          <p>
            Not quite. Before, the share of syrup was 0.2/1.4 = 1/7. Now it is 0.4/1.6 = 1/4, because the whole drink has grown as well. Twice 1/7 would be 2/7 ≈ 0.286, and 1/4 is less than that.
          </p>
        ),
      },
      {
        question: "A trip takes 50 minutes at a steady 60 km/h. How long does it take at a steady 75 km/h?",
        answer: (
          <p>
            40 minutes. Careful: here the ratio of speed and time doesn&rsquo;t stay the same. Their product does, because it is the distance: 60 · 50/60 = 50 km. At 75 km/h that takes 50/75 = 2/3 of an
            hour. Speed × 5/4 means time ÷ 5/4.
          </p>
        ),
      },
    ],
    aside: {
      title: "Why there are no giant ants",
      body: (
        <>
          <p>
            Make an ant twice as large in every direction. Its weight goes with its volume, so it is 2³ = 8 times as heavy. But how much a leg can carry depends, roughly, on how thick it is when you cut
            across it. That is an area, and it is only 2² = 4 times as large. So every bit of leg has to carry twice as much as before.
          </p>
          <p>
            At 100 times the size the weight is a million times as much, and the legs are 10,000 times as strong. Now each bit of leg carries 100 times as much. Large animals can&rsquo;t just be enlarged
            small ones. They need thicker legs for their size, and that is why an elephant doesn&rsquo;t look like a big ant.
          </p>
        </>
      ),
    },
  },
};
