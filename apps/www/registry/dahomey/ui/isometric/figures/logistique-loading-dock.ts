import type { Figure, Part } from "../types";

const door = (y0: number, y1: number, group: string, accent = false): Part[] => [
  { kind: "panel", face: "x", at: 30, rect: [y0, 10, y1, 34], r: 1, plate: true },
  { kind: "panel", face: "x", at: 30.2, rect: [y0 + 0.5, 10.5, y1 - 0.5, 33.5], r: 0.8, plate: true, strong: true, group, ...(accent ? { tone: "accent" as const } : {}) },
  ...[15, 20, 25, 30].map((z): Part => ({ kind: "line", points: [[30.2, y0 + 1.5, z], [30.2, y1 - 1.5, z]], group })),
];
const wheel = (x: number, y: number): Part => ({ kind: "cyl", axis: "y", at: [x, y, 5], radius: 5, h: 4, inset: 1, group: "trailer" });

const figure: Figure = {
  slug: "logistique-loading-dock",
  title: "Quai de chargement",
  description: "Un quai à deux portes sectionnelles : la porte sous le pointeur se lève, la remorque recule vers le quai.",
  category: "logistique",
  tags: ["quai", "chargement", "porte", "remorque", "entrepôt", "réception", "expédition"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [30, 72, 42], r: 1.5 },
    { kind: "box", at: [30, 0, 0], size: [12, 72, 10], r: 1 },
    ...door(6, 28, "a"),
    ...door(44, 66, "b", true),
    { kind: "box", at: [32, 32, 10], size: [7, 8, 7], r: 0.8, group: "stack" },
    { kind: "box", at: [32.5, 32.5, 17], size: [6, 7, 6], r: 0.8, group: "stack" },
    wheel(78, 3),
    { kind: "box", at: [48, 4, 9], size: [44, 26, 28], r: 1.5, group: "trailer" },
    ...[52, 60, 68, 76, 84].map((x): Part => ({ kind: "line", points: [[x, 30, 12], [x, 30, 34]], group: "trailer" })),
    { kind: "box", at: [48, 6, 3], size: [4, 22, 6], r: 1, group: "trailer" },
    wheel(78, 30),
  ],
  groups: { a: { move: [0, 0, 18] }, b: { move: [0, 0, 18] }, trailer: { move: [-5, 0, 0] }, stack: { move: [0, 0, 6] } },
  mark: "b",
};

export default figure;
