"use client";

import { useTransformContext, vec } from "mafs";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { Bars } from "@/components/Bars";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { cssVar } from "@/lib/palette";
import { ALL, TOTALS, chance, dice, tally, toggle, toggleTotal, totalOf, withTotal, type ProbControl, type ProbState } from "./math";

type Props = ConceptViewProps<ProbState, ProbControl>;

/** Where the dots of a die face go, in units of a quarter of its side. */
const PIPS: Record<number, readonly (readonly [number, number])[]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, 1], [-1, 1], [1, -1]],
  5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]],
  6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]],
};

/** The picture's corners in SVG pixels (the plane itself is just a frame here). */
function useFrame() {
  const { viewTransform } = useTransformContext();
  const [left, bottom] = vec.transform([0, 0], viewTransform);
  const [right, top] = vec.transform([1, 1], viewTransform);
  return { left, right, top, bottom, width: right - left, height: bottom - top };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface TileProps {
  x: number;
  y: number;
  size: number;
  on: boolean;
  children: ReactNode;
}

/** One outcome. Selected squares have a thick outline and bold text as well as the color. */
function Tile({ x, y, size, on, children }: TileProps) {
  const pad = size * 0.05;
  return (
    <>
      <rect
        x={x + pad}
        y={y + pad}
        width={size - 2 * pad}
        height={size - 2 * pad}
        rx={size * 0.12}
        style={{ fill: on ? cssVar("area") : "var(--el-surface)", fillOpacity: on ? 0.28 : 1, stroke: on ? cssVar("area") : "var(--el-border)", strokeWidth: on ? 2.5 : 1.25 }}
      />
      {children}
    </>
  );
}

/** Checkboxes drawn in SVG, with one tab stop: the arrow keys move between them, Space or Enter toggles. */
function useRoving(count: number) {
  const [current, setCurrent] = useState(0);
  const at = Math.min(current, count - 1);
  return (i: number, on: boolean, label: string, move: Partial<Record<string, number>>, act: () => void) => ({
    role: "checkbox",
    "aria-checked": on,
    "aria-label": label,
    tabIndex: i === at ? 0 : -1,
    "data-cell": i,
    className: "el-cell",
    onClick: () => {
      setCurrent(i);
      act();
    },
    onKeyDown: (e: KeyboardEvent<SVGGElement>) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        act();
        return;
      }
      const next = move[e.key];
      if (next === undefined) return;
      e.preventDefault();
      if (next < 0 || next >= count) return;
      setCurrent(next);
      e.currentTarget.parentElement?.querySelector<SVGGElement>(`[data-cell="${next}"]`)?.focus({ preventScroll: true });
    },
  });
}

const FOCUS = { cursor: "pointer" } as const;

function OneDie({ state, update, isEnabled }: Props) {
  const f = useFrame();
  const size = Math.min((f.width - 28) / 6, 96);
  const x0 = (f.left + f.right) / 2 - 3 * size;
  const y = (f.top + f.bottom) / 2 - size / 2;
  const live = isEnabled("pick");
  const props = useRoving(6);
  return (
    <g>
      {Array.from({ length: 6 }, (_, i) => {
        const on = state.event.includes(i);
        const [cx, cy] = [x0 + (i + 0.5) * size, y + size / 2];
        const act = () => update((s) => ({ ...s, event: toggle(s.event, i) }));
        return (
          <g key={i} data-outcome={i} data-on={on} style={live ? FOCUS : undefined} {...(live ? props(i, on, `Face ${i + 1}`, { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 5 }, act) : {})}>
            <Tile x={x0 + i * size} y={y} size={size} on={on}>
              {PIPS[i + 1].map(([px, py]) => (
                <circle key={`${px}${py}`} cx={cx + px * size * 0.22} cy={cy + py * size * 0.22} r={size * 0.075} style={{ fill: cssVar("point") }} />
              ))}
            </Tile>
            <text x={cx} y={y + size + 18} fontSize={15} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
              {i + 1}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function TwoDice({ state, update, isEnabled }: Props) {
  const f = useFrame();
  const { t, event } = state;
  const live = isEnabled("pick") && (t === 0 || t === 1);
  const byColumn = t === 1;

  // The grid: first die down the side, second die across the top.
  const gridSize = Math.min((f.width - 44) / 6, (f.height - 54) / 6);
  const gx = (f.left + f.right) / 2 - 3 * gridSize + 14;
  const gy = f.top + 44 + Math.max(0, (f.height - 54 - 6 * gridSize) / 2);
  // The columns: one per total, 2 to 12.
  const colSize = Math.min((f.width - 14) / 11, (f.height - 62) / 6);
  const cx0 = (f.left + f.right) / 2 - 5.5 * colSize;
  const base = f.bottom - 30;

  const place = (i: number) => {
    const [a, b] = dice(i);
    const total = a + b;
    const level = withTotal(total).indexOf(i);
    const size = lerp(gridSize, colSize, t);
    return { x: lerp(gx + (b - 1) * gridSize, cx0 + (total - 2) * colSize, t), y: lerp(gy + (a - 1) * gridSize, base - (level + 1) * colSize, t), size };
  };

  const cells = useRoving(36);
  const columns = useRoving(11);
  const tile = (i: number) => {
    const { x, y, size } = place(i);
    const [a, b] = dice(i);
    const on = event.includes(i);
    const text = state.showTotals ? String(a + b) : `${a}, ${b}`;
    return (
      <Tile x={x} y={y} size={size} on={on}>
        <text
          x={x + size / 2}
          y={y + size / 2 + 0.5}
          fontSize={Math.max(10, Math.min(18, size * (state.showTotals ? 0.42 : 0.33)))}
          fontWeight={on ? 700 : 400}
          textAnchor="middle"
          dominantBaseline="central"
          style={{ fill: "var(--el-fg)" }}
        >
          {text}
        </text>
      </Tile>
    );
  };

  const fade = (v: number) => Math.max(0, 1 - v * 3);
  return (
    <>
      {fade(t) > 0 && (
        <g opacity={fade(t)} aria-hidden="true">
          <text x={gx + 3 * gridSize} y={gy - 32} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
            second die →
          </text>
          <text transform={`translate(${gx - 32} ${gy + 3 * gridSize}) rotate(-90)`} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
            ← first die
          </text>
          {[1, 2, 3, 4, 5, 6].map((k) => (
            <g key={k} style={{ fill: "var(--el-fg)" }} fontSize={15} fontWeight={600} textAnchor="middle">
              <text x={gx + (k - 0.5) * gridSize} y={gy - 12} dominantBaseline="central">
                {k}
              </text>
              <text x={gx - 12} y={gy + (k - 0.5) * gridSize} dominantBaseline="central">
                {k}
              </text>
            </g>
          ))}
        </g>
      )}
      {fade(1 - t) > 0 && (
        <g opacity={fade(1 - t)} aria-hidden="true">
          <line x1={cx0} x2={cx0 + 11 * colSize} y1={base + 1} y2={base + 1} style={{ stroke: "var(--mafs-origin-color)", strokeWidth: 2 }} />
          {TOTALS.map((total, k) => (
            <g key={total} textAnchor="middle">
              <text x={cx0 + (k + 0.5) * colSize} y={base + 16} fontSize={15} fontWeight={600} dominantBaseline="central" style={{ fill: "var(--el-fg)" }}>
                {total}
              </text>
              <text x={cx0 + (k + 0.5) * colSize} y={base - withTotal(total).length * colSize - 10} fontSize={Math.min(14, colSize * 0.36)} dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
                {withTotal(total).length}/36
              </text>
            </g>
          ))}
        </g>
      )}
      {live && byColumn ? (
        <g>
          {TOTALS.map((total, k) => {
            const all = withTotal(total);
            const on = all.every((i) => event.includes(i));
            const act = () => update((s) => ({ ...s, event: toggleTotal(s.event, total) }));
            return (
              <g key={total} data-total={total} style={FOCUS} {...columns(k, on, `Total ${total}, ${all.length} of 36`, { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: 10 }, act)}>
                {/* The whole column takes a press, so short columns are as easy to hit as tall ones. */}
                <rect x={cx0 + k * colSize} y={base - 6 * colSize} width={colSize} height={6 * colSize + 28} fill="transparent" />
                {all.map((i) => (
                  <g key={i} data-outcome={i} data-on={event.includes(i)}>
                    {tile(i)}
                  </g>
                ))}
              </g>
            );
          })}
        </g>
      ) : (
        <g>
          {ALL.map((i) => {
            const [a, b] = dice(i);
            const on = event.includes(i);
            const keys = { ArrowRight: b < 6 ? i + 1 : -1, ArrowLeft: b > 1 ? i - 1 : -1, ArrowDown: a < 6 ? i + 6 : -1, ArrowUp: a > 1 ? i - 6 : -1, Home: 0, End: 35 };
            const act = () => update((s) => ({ ...s, event: toggle(s.event, i) }));
            return (
              <g key={i} data-outcome={i} data-on={on} style={live ? FOCUS : undefined} {...(live ? cells(i, on, `First die ${a}, second die ${b}, total ${totalOf(i)}`, keys, act) : {})}>
                {tile(i)}
              </g>
            );
          })}
        </g>
      )}
    </>
  );
}

function Rolls({ state }: Props) {
  const { seed, rolls } = state;
  const counts = tally(seed, rolls);
  const share = (c: number) => (rolls === 0 ? 0 : c / rolls);
  const max = Math.max(0.2, ...counts.map(share)) * 1.05;
  const label =
    rolls === 0
      ? "No rolls yet. Dashed outlines show the predicted shares of the totals 2 to 12."
      : `Shares of the totals 2 to 12 in ${rolls} rolls, against their predictions: ${TOTALS.map((t, i) => `${t}: ${counts[i]} times, about ${fmt(100 * share(counts[i]), 3).text}%, predicted ${withTotal(t).length} in 36`).join("; ")}`;
  return (
    <Bars
      bars={TOTALS.map((x, i) => ({ x, value: share(counts[i]), outline: chance(withTotal(x).length).value, text: String(counts[i]) }))}
      max={max}
      label={label}
      testId="pr-main"
    />
  );
}

export function Visual(props: Props) {
  const { state } = props;
  if (state.mode === "rolls") return <Rolls {...props} />;
  const one = state.mode === "one";
  const count = state.event.length;
  const label = one
    ? `The six faces of a die; ${count} selected`
    : `The 36 outcomes of two dice${state.t === 1 ? ", stacked in columns by their total" : ", first die down the side and second die across the top"}; ${count} selected`;
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.8} minHeight={250} maxHeight={560} label={label} testId="pr-main">
      {one ? <OneDie {...props} /> : <TwoDice {...props} />}
    </MafsFrame>
  );
}
