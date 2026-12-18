import type { Figure, Part } from "../types";

// Candles as [open, close, low, high].
const candles: [number, number, number, number][] = [
  [10, 28, 4, 34],
  [28, 18, 12, 36],
  [18, 40, 14, 46],
  [40, 56, 34, 62],
  [56, 44, 38, 60],
  [44, 68, 40, 74],
];

const figure: Figure = {
  slug: "graphiques-candlestick",
  title: "Chandeliers boursiers",
  description: "Un graphique en chandeliers japonais sur son tableau : la bougie sous le pointeur sort du tableau.",
  category: "graphiques",
  tags: ["bourse", "chandeliers", "trading", "cours", "marché", "finance"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -8, -3], size: [16, 100, 3], r: 3 },
    { kind: "box", at: [-3, -4, 0], size: [3, 92, 80], r: 1.5 },
    ...[20, 40, 60].map((z): Part => ({ kind: "line", points: [[0.1, -1, z], [0.1, 85, z]] })),
    ...candles.flatMap(([o, c, lo, hi], k): Part[] => {
      const y = 76 - k * 14;
      const g = `c${k}`;
      const z0 = Math.min(o, c);
      const z1 = Math.max(o, c);
      const up = c > o;
      return [
        { kind: "line", points: [[4, y + 5, lo], [4, y + 5, z0]], group: g, strong: true },
        { kind: "box", at: [0, y, z0], size: [8, 10, z1 - z0], r: 1, inset: 0.6, group: g, tone: k === 5 ? "accent" : "base" },
        ...(up ? [] : [{ kind: "panel", face: "x", at: 8, rect: [y + 2, z0 + 2, y + 8, z1 - 2], r: 0.6, plate: true, group: g } as Part]),
        { kind: "line", points: [[4, y + 5, z1], [4, y + 5, hi]], group: g, strong: true },
      ];
    }),
  ],
  groups: Object.fromEntries(candles.map((_, k) => [`c${k}`, { move: [6, 0, 0] }])),
  mark: "c5",
};

export default figure;
