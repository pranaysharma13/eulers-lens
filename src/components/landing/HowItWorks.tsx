import type { ReactNode } from "react";
import { cssVar } from "@/lib/palette";

/** Small drawn illustrations of the four parts of a concept page. Decorative. */
function Pic({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 300 120" aria-hidden="true" focusable="false" className="mb-4 block h-28 w-full rounded-xl bg-bg">
      {children}
    </svg>
  );
}

const bar = "var(--el-border)";

const STEPS: { label: string; title: string; text: string; pic: ReactNode }[] = [
  {
    label: "01 · The question",
    title: "Something to find out",
    text: "Each page opens with a concrete question: a number to find or a yes-or-no to settle. Everything after it works toward the answer.",
    pic: (
      <Pic>
        <text x="28" y="84" fontFamily="var(--font-instrument-serif), serif" fontSize="72" fill="var(--el-fg)">
          ?
        </text>
        <rect x="88" y="44" width="180" height="7" rx="3.5" fill={bar} />
        <rect x="88" y="60" width="140" height="7" rx="3.5" fill={bar} />
        <rect x="88" y="76" width="90" height="7" rx="3.5" fill={bar} />
      </Pic>
    ),
  },
  {
    label: "02 · Story",
    title: "Scroll, and the picture moves",
    text: "Short beats beside a picture that stays in view. Each beat has one idea, one thing to try and one thing to notice.",
    pic: (
      <Pic>
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x="20"
            y={18 + i * 30}
            width="110"
            height="24"
            rx="6"
            fill={i === 1 ? "var(--el-surface)" : "none"}
            stroke={i === 1 ? "var(--el-fg)" : bar}
            strokeWidth={i === 1 ? 1.5 : 1}
          />
        ))}
        <rect x="150" y="14" width="130" height="92" rx="10" fill="var(--el-surface)" stroke={bar} />
        <path d="M162 92 C 190 90, 210 70, 225 50 S 255 26, 270 24" fill="none" stroke={cssVar("curve")} strokeWidth="2.5" />
        <line x1="185" y1="96" x2="268" y2="28" stroke={cssVar("slope")} strokeWidth="2" />
        <circle cx="225" cy="61" r="4" fill={cssVar("point")} />
      </Pic>
    ),
  },
  {
    label: "03 · Explore",
    title: "Everything unlocked",
    text: "Every control free, live numbers and a Reset button. A few small challenges tick the moment you reach them.",
    pic: (
      <Pic>
        {[
          [36, 160, "input"],
          [66, 96, "slope"],
          [96, 214, "area"],
        ].map(([y, x, col]) => (
          <g key={String(col)}>
            <line x1="24" y1={y as number} x2="240" y2={y as number} stroke={bar} strokeWidth="5" strokeLinecap="round" />
            <line x1="24" y1={y as number} x2={x as number} y2={y as number} stroke={cssVar(col as "input")} strokeWidth="5" strokeLinecap="round" />
            <circle cx={x as number} cy={y as number} r="8" fill="var(--el-surface)" stroke="var(--el-fg)" strokeWidth="1.5" />
          </g>
        ))}
        <circle cx="270" cy="66" r="13" fill="none" stroke="var(--el-fg)" strokeWidth="1.5" />
        <path d="M263 66 L268 71 L277 60" fill="none" stroke="var(--el-fg)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </Pic>
    ),
  },
  {
    label: "04 · Theory",
    title: "The exact answer, and why",
    text: "The answer to the question, the definition, a short proof, worked examples and the mistakes people usually make.",
    pic: (
      <Pic>
        <rect x="24" y="20" width="120" height="9" rx="4.5" fill="var(--el-fg)" opacity="0.8" />
        <rect x="24" y="40" width="250" height="6" rx="3" fill={bar} />
        <rect x="24" y="54" width="220" height="6" rx="3" fill={bar} />
        <rect x="24" y="72" width="252" height="32" rx="8" fill="none" stroke={bar} />
        <text x="40" y="94" fontFamily="var(--font-geist-mono), monospace" fontSize="11" letterSpacing="1" fill="var(--el-muted)">
          EXAMPLE
        </text>
        <rect x="248" y="80" width="14" height="14" fill="var(--el-fg)" opacity="0.8" />
      </Pic>
    ),
  },
];

export function HowItWorks() {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((s) => (
        <li key={s.label} className="el-reveal rounded-2xl border border-border bg-surface p-5">
          {s.pic}
          <p className="el-label">{s.label}</p>
          <h3 className="mt-2 font-serif text-[1.75rem] leading-[1.05] tracking-tight">{s.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
