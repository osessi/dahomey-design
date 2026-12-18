import type { Figure, Part } from "../types";

/** A pane standing out of the window's face (+x), with what is drawn on it. */
function pane(u0: number, z0: number, u1: number, z1: number, group: string, inner: Part[], tone: "base" | "accent" = "base"): Part[] {
  return [{ kind: "box", at: [6, u0, z0], size: [2.5, u1 - u0, z1 - z0], r: 1.2, inset: 0.6, group, tone }, ...inner.map((p) => ({ ...p, group }))];
}
const X = 8.5;
// Code lines: [indent, length, strong].
const code: [number, number, boolean][] = [
  [0, 22, true],
  [5, 26, false],
  [5, 16, false],
  [10, 20, false],
  [5, 10, false],
  [0, 6, true],
];

const figure: Figure = {
  slug: "code-ide-window",
  title: "Éditeur de code",
  description: "Un éditeur de code en éclaté : l'arborescence, le code ou le terminal sous le pointeur se détache de la fenêtre.",
  category: "code",
  tags: ["éditeur", "ide", "code", "développeur", "programmation", "fenêtre"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [6, 96, 64], r: 3 },
    { kind: "dots", points: [[6, 90, 59], [6, 86, 59], [6, 82, 59]], level: "m", size: 1.3 },
    { kind: "line", points: [[6, 3, 54], [6, 93, 54]] },
    ...pane(70, 4, 92, 50, "tree", [
      ...[0, 1, 2, 3, 4, 5].map((k): Part => ({ kind: "line", points: [[X, 87 - (k % 3 === 0 ? 0 : 4), 44 - k * 6], [X, 77 - (k % 3 === 0 ? 0 : 4), 44 - k * 6]], strong: k % 3 === 0 })),
      { kind: "line", points: [[X, 86, 42], [X, 86, 28]] },
    ]),
    ...pane(16, 18, 66, 50, "code", [
      ...code.map(([ind, len, strong], k): Part => ({ kind: "line", points: [[X, 62 - ind, 45 - k * 4.6], [X, 62 - ind - len, 45 - k * 4.6]], strong })),
      { kind: "panel", face: "x", at: X, rect: [34, 30.5, 48, 33.5], r: 1.4, strong: true },
    ], "accent"),
    ...pane(4, 18, 13, 50, "map", [0, 1, 2, 3, 4, 5, 6, 7].map((k): Part => ({ kind: "line", points: [[X, 11, 46 - k * 3.4], [X, 11 - 2 - (k * 7) % 5, 46 - k * 3.4]] }))),
    ...pane(4, 4, 66, 15, "term", [
      { kind: "line", points: [[X, 61, 11], [X, 58, 9.5], [X, 61, 8]], strong: true },
      { kind: "line", points: [[X, 55, 9.5], [X, 40, 9.5]] },
    ]),
  ],
  groups: { tree: { move: [10, 0, 0] }, code: { move: [14, 0, 0] }, map: { move: [10, 0, 0] }, term: { move: [10, 0, 0] } },
  mark: "code",
  spread: 0.2,
};

export default figure;
