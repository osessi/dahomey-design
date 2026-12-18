import type { Figure, Part } from "../types";

const leg = (x: number, y: number): Part => ({ kind: "box", at: [x, y, 7], size: [2, 2, 40], r: 0.6, inset: 0.3, group: "pod" });
const shelf = (z: number): Part => ({ kind: "box", at: [0, 0, z], size: [26, 26, 1.6], r: 0.6, inset: 0.4, group: "pod" });

const figure: Figure = {
  slug: "logistique-agv",
  title: "Robot d'entrepôt",
  description: "Des robots mobiles d'entrepôt : l'un soulève son étagère, l'autre file sur la grille au passage du pointeur.",
  category: "logistique",
  tags: ["robot", "agv", "automatisation", "entrepôt", "préparation", "e-commerce", "grille"],
  pro: false,
  parts: [
    { kind: "dots", points: [0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2, 3].map((j): [number, number, number] => [-8 + i * 18, -8 + j * 18, 0])), size: 1, level: "off" },
    { kind: "box", at: [1, 1, 0], size: [24, 24, 5], r: 5 },
    { kind: "cyl", at: [13, 13, 5], radius: 6, h: 2, inset: 0.6 },
    leg(0, 0),
    leg(24, 0),
    leg(0, 24),
    shelf(12),
    { kind: "box", at: [3, 3, 13.6], size: [9, 10, 7], r: 0.6, group: "pod" },
    { kind: "box", at: [14, 4, 13.6], size: [9, 8, 9], r: 0.6, group: "pod" },
    shelf(25),
    { kind: "box", at: [4, 2, 26.6], size: [8, 12, 10], r: 0.6, group: "pod" },
    { kind: "box", at: [15, 12, 26.6], size: [8, 9, 6], r: 0.6, group: "pod" },
    shelf(38),
    { kind: "box", at: [6, 6, 39.6], size: [14, 12, 6], r: 0.6, group: "pod" },
    leg(24, 24),
    { kind: "box", at: [44, 30, 0], size: [24, 24, 5], r: 5, group: "bot", tone: "accent" },
    { kind: "cyl", at: [56, 42, 5], radius: 6, h: 2, inset: 0.6, group: "bot" },
    { kind: "dots", points: [[68, 42, 3]], level: "on", group: "bot" },
  ],
  groups: { pod: { move: [0, 0, 6] }, bot: { move: [14, 0, 0] } },
  mark: "bot",
};

export default figure;
