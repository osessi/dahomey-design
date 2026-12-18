import type { Figure, Part } from "../types";

const L = 44;
const W = 15;
const H = 15;

const container = (x: number, y: number, z: number, group: string, accent = false): Part[] => [
  { kind: "box", at: [x, y, z], size: [L, W, H], r: 0.8, inset: 0.8, group, ...(accent ? { tone: "accent" as const } : {}) },
  ...Array.from({ length: 9 }, (_, k): Part => ({ kind: "line", points: [[x + 4 + k * 4.5, y + W, z + 1.5], [x + 4 + k * 4.5, y + W, z + H - 1.5]], group })),
  { kind: "panel", face: "x", at: x + L, rect: [y + 1.2, z + 1.2, y + W / 2 - 0.3, z + H - 1.2], r: 0.4, group },
  { kind: "panel", face: "x", at: x + L, rect: [y + W / 2 + 0.3, z + 1.2, y + W - 1.2, z + H - 1.2], r: 0.4, group },
  { kind: "line", points: [[x + L, y + 4, z + 2.5], [x + L, y + 4, z + H - 2.5]], group },
  { kind: "line", points: [[x + L, y + W - 4, z + 2.5], [x + L, y + W - 4, z + H - 2.5]], group },
];

const figure: Figure = {
  slug: "logistique-container-stack",
  title: "Conteneurs empilés",
  description: "Des conteneurs maritimes empilés sur le quai : le conteneur sous le pointeur est soulevé de la pile.",
  category: "logistique",
  tags: ["conteneur", "port", "quai", "fret maritime", "import", "export", "empilement"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, -2], size: [L + 18, 2 * W + 16, 2], r: 3 },
    ...container(0, 0, 0, "a"),
    ...container(4, W + 1, 0, "b"),
    ...container(-2, 0, H, "c"),
    ...container(6, W + 1, H, "d", true),
    ...container(1, 7, 2 * H, "e"),
  ],
  groups: { a: { move: [6, 0, 0] }, b: { move: [6, 0, 0] }, c: { move: [0, 0, 7] }, d: { move: [0, 0, 8] }, e: { move: [0, 0, 10] } },
  mark: "d",
};

export default figure;
