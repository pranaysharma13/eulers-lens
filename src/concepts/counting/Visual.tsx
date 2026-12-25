"use client";

import type { KeyboardEvent } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar } from "@/lib/palette";
import { dotsPath, type Pt } from "@/lib/svg";
import { LETTERS, PICKS, TRIOS, entry, namesOf, offOf, pizzasWith, shownOn, type CountControl, type CountState } from "./math";

type Props = ConceptViewProps<CountState, CountControl>;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Room for the caption at the top of every picture. */
const HEAD = 30;

function Caption({ children }: { children: string }) {
  const f = usePixelFrame();
  return (
    <text x={(f.left + f.right) / 2} y={f.top + 16} fontSize={14} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }} data-testid="ct-caption">
      {children}
    </text>
  );
}

/** A tree of choices: options[l] branches grow from every node of level l − 1. */
function Tree({ options, names, caption }: { options: readonly number[]; names: (level: number, path: readonly number[]) => string; caption: string }) {
  const f = usePixelFrame();
  const left = f.left + 34;
  const right = f.right - 8;
  const top = f.top + HEAD + 8;
  const gap = (f.bottom - 22 - top) / options.length;
  const total = options.reduce((a, b) => a * b, 1);
  const r = Math.min(13, ((right - left) / total) * 0.46);
  type Node = { x: number; y: number; path: readonly number[] };
  const levels: Node[][] = [[{ x: (left + right) / 2, y: top, path: [] }]];
  let lines = "";
  options.forEach((n, l) => {
    const parents = levels[l];
    const count = parents.length * n;
    const next: Node[] = [];
    parents.forEach((p, i) => {
      for (let j = 0; j < n; j++) {
        const x = left + ((i * n + j + 0.5) / count) * (right - left);
        const y = top + (l + 1) * gap;
        lines += `M${p.x.toFixed(1)} ${(p.y + (l ? r : 0)).toFixed(1)}L${x.toFixed(1)} ${(y - r).toFixed(1)}`;
        next.push({ x, y, path: [...p.path, j] });
      }
    });
    levels.push(next);
  });
  return (
    <g pointerEvents="none">
      <Caption>{caption}</Caption>
      <path d={lines} style={{ fill: "none", stroke: "var(--el-muted)", strokeWidth: 1.25 }} />
      {options.map((n, l) => (
        <text key={l} x={f.left + 8} y={top + (l + 1) * gap} fontSize={14} fontWeight={600} dominantBaseline="central" style={{ fill: cssVar("area") }}>
          {l ? `×${n}` : n}
        </text>
      ))}
      {levels.slice(1).flatMap((nodes, l) =>
        nodes.map((d) => (
          <g key={`${l}-${d.path.join("")}`} data-node={l}>
            <circle cx={d.x} cy={d.y} r={r} style={{ fill: "var(--el-surface)", stroke: cssVar("area"), strokeWidth: 1.5 }} />
            <text x={d.x} y={d.y + 0.5} fontSize={Math.max(9, r * 1.15)} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }}>
              {names(l, d.path)}
            </text>
          </g>
        )),
      )}
    </g>
  );
}

/** Columns and rows of a grid of `count` equal boxes that fill width × height as well as they can. */
function gridFor(count: number, width: number, height: number): { cols: number; rows: number; size: number } {
  let best = { cols: 1, rows: count, size: 0 };
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const size = Math.min(width / cols, height / rows);
    // Full rows look better, so a grid with a gap must be clearly bigger to win.
    const score = cols * rows === count ? size * 1.15 : size;
    const bestScore = best.cols * best.rows === count ? best.size * 1.15 : best.size;
    if (score > bestScore + 1e-9) best = { cols, rows, size };
  }
  return best;
}

/** The 336 ordered picks: rows by first topping, then the same dots gathered six to a pizza. */
function Picks({ state }: Props) {
  const f = usePixelFrame();
  const t = state.group;
  const top = f.top + HEAD;
  const w = f.width - 16;
  const h = f.height - HEAD - 10;
  // Rows: 7 groups of 6 dots, one group per second topping.
  const label = 20;
  const unit = Math.min((w - label) / (42 + 6 * 0.8), 15);
  const x0 = f.left + 8 + (w - label - unit * (42 + 4.8)) / 2 + label;
  const rowH = h / 8;
  // Blocks: 8 across and 7 down.
  const bw = Math.min(w / 8, 100);
  const bh = Math.min(h / 7, 76);
  const bx = f.left + 8 + (w - 8 * bw) / 2;
  const by = top + (h - 7 * bh) / 2;
  const step = Math.min(bw / 3.7, bh / 2.9);
  const place = (i: number): Pt => {
    const p = PICKS[i];
    const inRow = i % 42;
    const gx = bx + ((p.pizza % 8) + 0.5) * bw + ((p.place % 3) - 1) * step;
    const gy = by + (Math.floor(p.pizza / 8) + 0.5) * bh + (Math.floor(p.place / 3) - 0.5) * step;
    return [lerp(x0 + (inRow + 0.5 + Math.floor(inRow / 6) * 0.8) * unit, gx, t), lerp(top + (Math.floor(i / 42) + 0.5) * rowH, gy, t)];
  };
  const r = Math.min(lerp(unit * 0.36, step * 0.33, t), 7);
  const rest: Pt[] = [];
  const mine: Pt[] = [];
  PICKS.forEach((p, i) => (p.pizza === state.block ? mine : rest).push(place(i)));
  const boxes = TRIOS.map((_, i) => ({ x: bx + (i % 8) * bw + 2, y: by + Math.floor(i / 8) * bh + 2 }));
  const late = Math.max(0, t * 3 - 2);
  const early = Math.max(0, 1 - t * 3);
  return (
    <g pointerEvents="none">
      <Caption>{t === 0 ? "336 picks, one row per first topping" : t === 1 ? "336 picks in 56 blocks of 6" : "Gathering the picks that make the same pizza"}</Caption>
      {early > 0 && (
        <g opacity={early}>
          {LETTERS.map((l, i) => (
            <text key={l} x={x0 - 10} y={top + (i + 0.5) * rowH} fontSize={14} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
              {l}
            </text>
          ))}
        </g>
      )}
      {late > 0 && (
        <g opacity={late}>
          {boxes.map((b, i) => (
            <rect
              key={i}
              x={b.x}
              y={b.y}
              width={bw - 4}
              height={bh - 4}
              rx={6}
              style={i === state.block ? { fill: cssVar("area"), fillOpacity: 0.15, stroke: cssVar("area"), strokeWidth: 2.5 } : { fill: "none", stroke: "var(--el-border)", strokeWidth: 1.25 }}
            />
          ))}
        </g>
      )}
      <path d={dotsPath(rest, r)} style={{ fill: cssVar("point"), fillOpacity: 0.42, stroke: "none" }} data-testid="ct-rest" />
      <path d={dotsPath(mine, r * 1.35)} style={{ fill: cssVar("area"), stroke: "var(--el-surface)", strokeWidth: 0.75 }} data-testid="ct-mine" />
    </g>
  );
}

/** Every pizza with the same number of toppings. Each has 8 places around it, one per topping: filled means on. */
function Pizzas({ state }: Props) {
  const f = usePixelFrame();
  const { on, flip } = state;
  const all = pizzasWith(on.length);
  const mine = all.findIndex((p) => p.join() === on.join());
  const top = f.top + HEAD;
  const { cols, rows, size } = gridFor(all.length, f.width - 12, f.height - HEAD - 8);
  const cell = Math.min(size, 120);
  const x0 = (f.left + f.right) / 2 - (cols * cell) / 2;
  const y0 = top + (f.height - HEAD - 8 - rows * cell) / 2;
  const center = (i: number): Pt => [x0 + ((i % cols) + 0.5) * cell, y0 + (Math.floor(i / cols) + 0.5) * cell];
  const spot = (i: number, topping: number): Pt => {
    const [x, y] = center(i);
    const a = (topping / 8) * 2 * Math.PI - Math.PI / 2;
    return [x + Math.cos(a) * cell * 0.28, y + Math.sin(a) * cell * 0.28];
  };
  const r = cell * 0.082;
  const [mx, my] = center(Math.max(0, mine));
  const count = flip === 1 ? 8 - on.length : on.length;
  const title = (k: number) => `${all.length} ${all.length === 1 ? "pizza" : "pizzas"} with ${k} ${k === 1 ? "topping" : "toppings"}`;
  return (
    <g pointerEvents="none">
      <Caption>{flip > 0 && flip < 1 ? "Swapping on and off" : title(count)}</Caption>
      <path d={dotsPath(all.map((_, i) => center(i)), cell * 0.43)} style={{ fill: "var(--el-surface)", stroke: "var(--el-border)", strokeWidth: 1.5 }} />
      <circle cx={mx} cy={my} r={cell * 0.45} style={{ fill: cssVar("area"), fillOpacity: 0.12, stroke: cssVar("area"), strokeWidth: 2.5 }} />
      <path d={dotsPath(all.flatMap((_, i) => LETTERS.map((__, j) => spot(i, j))), r * 0.8)} style={{ fill: "none", stroke: "var(--el-muted)", strokeWidth: 0.75, strokeOpacity: 0.8 }} />
      {flip < 1 && <path d={dotsPath(all.flatMap((p, i) => p.map((j) => spot(i, j))), r)} style={{ fill: cssVar("area"), stroke: "none" }} opacity={1 - flip} data-testid="ct-on" />}
      {flip > 0 && <path d={dotsPath(all.flatMap((p, i) => offOf(p).map((j) => spot(i, j))), r)} style={{ fill: cssVar("area"), stroke: "none" }} opacity={flip} data-testid="ct-off" />}
    </g>
  );
}

function Triangle({ state, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const { n, k, rows } = state;
  const live = isEnabled("cell");
  const w = Math.min((f.width - 10) / (rows + 1), 80);
  const h = Math.min((f.height - 10) / (rows + 1), 56);
  const y0 = (f.top + f.bottom) / 2 - ((rows + 1) * h) / 2;
  const cx = (f.left + f.right) / 2;
  const go = (e: KeyboardEvent<SVGGElement>, to: readonly [number, number]) => {
    e.preventDefault();
    const [a, b] = to;
    if (a < 0 || a > rows || b < 0 || b > a) return;
    update({ n: a, k: b });
    e.currentTarget.parentElement?.querySelector<SVGGElement>(`[data-entry="${a}-${b}"]`)?.focus({ preventScroll: true });
  };
  const onKeyDown = (e: KeyboardEvent<SVGGElement>, a: number, b: number) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const to: Partial<Record<string, readonly [number, number]>> = {
      ArrowRight: [a, b + 1],
      ArrowLeft: [a, b - 1],
      ArrowUp: [a - 1, Math.min(b, a - 1)],
      ArrowDown: [a + 1, b],
      Home: [a, 0],
      End: [a, a],
    };
    const next = to[e.key];
    if (next) go(e, next);
  };
  return (
    <g role={live ? "radiogroup" : undefined} aria-label={live ? "Pascal’s triangle" : undefined} pointerEvents={live ? undefined : "none"}>
      {Array.from({ length: rows + 1 }, (_, a) =>
        Array.from({ length: a + 1 }, (_, b) => {
          const chosen = a === n && b === k;
          const parent = a === n - 1 && (b === k || b === k - 1);
          const twin = a === n && b === n - k && !chosen;
          const color = parent ? "input" : "area";
          const x = cx + (b - a / 2) * w;
          const y = y0 + (a + 0.5) * h;
          const radio = live
            ? {
                role: "radio",
                "aria-checked": chosen,
                "aria-label": `Row ${a}, place ${b}: ${entry(a, b)}`,
                tabIndex: chosen ? 0 : -1,
                className: "el-cell",
                style: { cursor: "pointer" },
                onClick: () => update({ n: a, k: b }),
                onKeyDown: (e: KeyboardEvent<SVGGElement>) => onKeyDown(e, a, b),
              }
            : {};
          return (
            <g key={`${a}-${b}`} data-entry={`${a}-${b}`} data-mark={chosen ? "chosen" : parent ? "parent" : twin ? "twin" : undefined} {...radio}>
              <rect
                x={x - w / 2 + 1.5}
                y={y - h / 2 + 1.5}
                width={w - 3}
                height={h - 3}
                rx={6}
                style={{
                  fill: chosen || parent ? cssVar(color) : "var(--el-surface)",
                  fillOpacity: chosen ? 0.25 : parent ? 0.14 : 1,
                  stroke: chosen || parent || twin ? cssVar(color) : "var(--el-border)",
                  strokeWidth: chosen ? 3 : parent || twin ? 2 : 1,
                  strokeDasharray: twin ? "4 3" : undefined,
                }}
              />
              <text x={x} y={y + 0.5} fontSize={Math.min(17, w * 0.41, h * 0.6)} fontWeight={chosen || parent ? 700 : 400} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }}>
                {entry(a, b)}
              </text>
            </g>
          );
        }),
      )}
    </g>
  );
}

function labelFor(s: CountState): string {
  switch (s.view) {
    case "outfits":
      return `A tree: ${s.shirts} shirts, each with ${s.trousers} trousers, ends in ${s.shirts * s.trousers} outfits`;
    case "books":
      return `A tree of every order of ${s.books} ${s.books === 1 ? "book" : "books"}: ${[1, 1, 2, 6, 24][s.books]} in all`;
    case "picks":
      return s.group === 1
        ? `336 dots in 56 blocks of 6. The outlined block is the pizza with ${namesOf(TRIOS[s.block])}`
        : `336 dots, one for every way to pick three toppings in order. The 6 bigger dots all make the pizza with ${namesOf(TRIOS[s.block])}`;
    case "pizzas": {
      const on = shownOn(s);
      return `All ${entry(8, on.length)} pizzas with ${on.length} of 8 toppings. The outlined one has ${namesOf(on)}`;
    }
    case "triangle":
      return `Pascal’s triangle down to row ${s.rows}. Selected: row ${s.n}, place ${s.k}, the number ${entry(s.n, s.k)}`;
  }
}

function Picture(props: Props) {
  const { state } = props;
  switch (state.view) {
    case "outfits":
      return (
        <Tree
          options={[state.shirts, state.trousers]}
          names={(l, p) => (l ? "abcdef"[p[1]] : String(p[0] + 1))}
          caption={`${state.shirts} ${state.shirts === 1 ? "shirt" : "shirts"} × ${state.trousers} trousers = ${state.shirts * state.trousers} ${state.shirts * state.trousers === 1 ? "outfit" : "outfits"}`}
        />
      );
    case "books": {
      const options = Array.from({ length: state.books }, (_, i) => state.books - i);
      const total = options.reduce((a, b) => a * b, 1);
      // Each branch is the j-th book still on the table.
      const book = (path: readonly number[]) => {
        const left = "ABCD".slice(0, state.books).split("");
        return path.map((j) => left.splice(j, 1)[0]).pop()!;
      };
      return <Tree options={options} names={(_, p) => book(p)} caption={`${options.join(" × ")}${options.length > 1 ? ` = ${total}` : ""} ${total === 1 ? "order" : "orders"}`} />;
    }
    case "picks":
      return <Picks {...props} />;
    case "pizzas":
      return <Pizzas {...props} />;
    case "triangle":
      return <Triangle {...props} />;
  }
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.8} minHeight={250} maxHeight={560} label={labelFor(props.state)} testId="ct-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
