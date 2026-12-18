import type { Figure, Part } from "../types";

// Command lines on a flat screen, read along +x: [row y, length, accent].
const rows: [number, number, boolean][] = [
  [12, 34, false],
  [19, 46, false],
  [26, 22, false],
  [33, 40, true],
  [40, 28, false],
];

const figure: Figure = {
  slug: "terminal",
  title: "Terminal",
  description: "Un terminal posé à plat : la ligne de commande sous le pointeur se soulève de l'écran.",
  category: "code",
  tags: ["terminal", "console", "ligne de commande", "shell", "cli", "développeur", "code"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [78, 56, 5], r: 4 },
    { kind: "dots", points: [[6, 5, 5], [10, 5, 5], [14, 5, 5]], level: "m", size: 1.3 },
    { kind: "line", points: [[2, 8, 5], [76, 8, 5]] },
    ...rows.flatMap(([y, len, accent], i): Part[] => [
      { kind: "line", points: [[6, y - 1.6, 5], [8.4, y, 5], [6, y + 1.6, 5]], strong: true, group: `r${i}` },
      { kind: "box", at: [11, y - 1.4, 5], size: [len, 2.8, 1.4], r: 1, inset: 0.4, group: `r${i}`, tone: accent ? "accent" : "base" },
    ]),
    { kind: "box", at: [11, 45.6, 5], size: [4, 2.8, 1.4], r: 0.6, inset: 0.4, group: "cursor", tone: "accent" },
  ],
  groups: { ...Object.fromEntries(rows.map((_, i) => [`r${i}`, { move: [0, 0, 6] }])), cursor: { move: [0, 0, 6] } },
  mark: "r3",
};

export default figure;
