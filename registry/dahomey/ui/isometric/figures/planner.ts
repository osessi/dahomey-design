import type { Figure, Part, Vec3 } from "../types";

// A desk calendar in relief: seven days (x) by five weeks (y), rings on the header.
const CW = 20;
const SESSIONS: [number, number][][] = [[[0, 1], [3, 4]], [[0, 3]], [[1, 2], [3, 4]], [[0, 0], [2, 4]], [[1, 3]]];
const loop = (x: number): Vec3[] =>
  Array.from({ length: 11 }, (_, k): Vec3 => {
    const a = Math.PI * (k / 10);
    return [x, -14 - 7 * Math.cos(a), 5 + 9 * Math.sin(a)];
  });

const week = (w: number, g?: string, bars = true): Part[] => {
  const y = w * CW;
  const cells: Part[] = Array.from({ length: 7 }, (_, d): Part => ({ kind: "box", at: [d * CW + 1.2, y + 1.2, 5], size: [CW - 2.4, CW - 2.4, d >= 5 ? 0.8 : 1.6], r: 2.5, inset: 0.6, group: g }));
  const slots: Part[] = !bars ? [] : SESSIONS[w].map(([a, b], k): Part => ({ kind: "box", at: [a * CW + 4, y + 5 + k * 6, 6.6], size: [(b - a) * CW + CW - 8, 3.6, 2.6], r: 1.6, inset: 0.4, group: g, tone: w === 2 && k === 0 ? "accent" : "base" }));
  return [...cells, ...slots];
};

const figure: Figure = {
  slug: "planner",
  title: "Planning",
  description: "Un calendrier en relief, une case par jour et des créneaux posés dessus : la semaine sous le pointeur se soulève.",
  category: "bureau",
  tags: ["planning", "calendrier", "semaine", "créneaux", "agenda", "sessions"],
  pro: false,
  parts: [
    { kind: "box", at: [-7, -27, 0], size: [7 * CW + 14, 5 * CW + 34, 5], r: 6 },
    { kind: "box", at: [-2, -22, 5], size: [7 * CW + 4, 17, 2], r: 2.5 },
    ...[30, 70, 110].map((x): Part => ({ kind: "line", points: loop(x), strong: true })),
    ...week(0, undefined, false),
    ...week(1, "w1"),
    ...week(2, "w2"),
    ...week(3, "w3"),
    ...week(4, undefined, false),
  ],
  groups: { w1: { move: [0, 0, 5] }, w2: { move: [0, 0, 7] }, w3: { move: [0, 0, 5] } },
  mark: "w2",
  spread: 0.25,
};

export default figure;
