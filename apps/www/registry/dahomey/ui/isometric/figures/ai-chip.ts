import type { Figure, Part } from "../types";

const pins = [0, 1, 2, 3, 4, 5].map((k) => 7 + k * 7.4);

const figure: Figure = {
  slug: "ai-chip",
  title: "Puce d'IA",
  description: "Un processeur d'IA : la puce se soulève de son boîtier et découvre la grille de ses cœurs.",
  category: "ia",
  tags: ["puce", "processeur", "gpu", "npu", "ia", "matériel", "silicium"],
  pro: false,
  parts: [
    ...pins.map((p): Part => ({ kind: "box", at: [p, -5, 0.5], size: [3, 6, 1.5], r: 0.5, inset: 0.3 })),
    ...pins.map((p): Part => ({ kind: "box", at: [-5, p, 0.5], size: [6, 3, 1.5], r: 0.5, inset: 0.3 })),
    { kind: "box", at: [0, 0, 0], size: [52, 52, 6], r: 3 },
    ...pins.map((p): Part => ({ kind: "box", at: [p, 51, 0.5], size: [3, 6, 1.5], r: 0.5, inset: 0.3 })),
    ...pins.map((p): Part => ({ kind: "box", at: [51, p, 0.5], size: [6, 3, 1.5], r: 0.5, inset: 0.3 })),
    { kind: "dots", points: [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => [17 + i * 6, 17 + j * 6, 6] as [number, number, number])), level: "off", size: 1.3 },
    { kind: "box", at: [13, 13, 6], size: [26, 26, 4], r: 2, group: "die", tone: "accent" },
    { kind: "panel", face: "z", at: 10, rect: [18, 18, 34, 34], r: 1.5, group: "die" },
    { kind: "line", points: [[22, 26, 10], [26, 26, 10], [26, 22, 10]], group: "die", strong: true },
    { kind: "dots", points: [[30, 30, 10]], level: "on", group: "die", size: 1.5 },
  ],
  groups: { die: { move: [0, 0, 14] } },
};

export default figure;
