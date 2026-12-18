import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "logistique-pallet-jack",
  title: "Transpalette",
  description: "Un transpalette glissé sous une palette : la charge se soulève quand on pompe, le timon s'abaisse.",
  category: "logistique",
  tags: ["transpalette", "palette", "manutention", "entrepôt", "levage", "quai"],
  pro: false,
  parts: [
    { kind: "line", points: [[-5, 11, 9], [-18, 11, 40]], strong: true, group: "handle" },
    { kind: "line", points: [[-18, 6, 40], [-18, 16, 40]], strong: true, group: "handle" },
    { kind: "box", at: [-9, 4, 1], size: [9, 14, 9], r: 2 },
    { kind: "cyl", axis: "y", at: [-5, 6, 2.5], radius: 2.5, h: 10, inset: 0.6 },
    { kind: "box", at: [0, 3, 0.5], size: [46, 5, 3], r: 0.8, inset: 0.4 },
    { kind: "box", at: [0, 14, 0.5], size: [46, 5, 3], r: 0.8, inset: 0.4 },
    ...[2, 22, 42].map((x): Part => ({ kind: "box", at: [x, 0, 3.5], size: [6, 22, 4], r: 0.6, inset: 0.4, group: "load" })),
    ...[1, 10, 19, 28, 37].map((x): Part => ({ kind: "box", at: [x, 0, 7.5], size: [8, 22, 1.6], r: 0.5, inset: 0.3, group: "load" })),
    { kind: "box", at: [3, 1, 9.1], size: [20, 20, 13], r: 1, group: "load", tone: "accent" },
    { kind: "box", at: [25, 2, 9.1], size: [18, 18, 17], r: 1, group: "load" },
    { kind: "line", points: [[34, 2, 26.1], [34, 20, 26.1]], group: "load" },
    { kind: "line", points: [[13, 1, 22.1], [13, 21, 22.1]], group: "load" },
  ],
  groups: { load: { move: [0, 0, 6] }, handle: { move: [4, 0, -6] } },
  mark: "load",
};

export default figure;
