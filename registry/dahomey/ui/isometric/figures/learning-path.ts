import type { Figure, Part } from "../types";

// Six steps climbing toward the far corner (-y), a ball on the second one and a flag on the last.
const N = 6;
const W = 46;
const D = 20;
const RISE = 12;

const figure: Figure = {
  slug: "learning-path",
  title: "Parcours en marches",
  description: "Un escalier de six marches, une bille et un fanion d'arrivée : la bille monte d'une marche, le fanion se hisse.",
  category: "education",
  tags: ["parcours", "progression", "étapes", "modules", "objectif", "escalier"],
  pro: false,
  parts: [
    { kind: "box", at: [-4, -N * D - 4, -3], size: [W + 8, N * D + 8, 3], r: 4 },
    ...Array.from({ length: N }, (_, i): Part => {
      const k = N - 1 - i;
      return { kind: "box", at: [0, -(k + 1) * D, 0], size: [W, D, (k + 1) * RISE], r: 3.5, tone: k < 2 ? "accent" : "base" };
    }).slice(0, 1),
    { kind: "line", points: [[W - 12, -N * D + 6, N * RISE], [W - 12, -N * D + 6, N * RISE + 24]], strong: true, group: "flag" },
    { kind: "line", closed: true, points: [[W - 12, -N * D + 6, N * RISE + 24], [W - 27, -N * D + 8, N * RISE + 19.5], [W - 12, -N * D + 6, N * RISE + 15]], strong: true, group: "flag" },
    ...Array.from({ length: N - 1 }, (_, i): Part => {
      const k = N - 2 - i;
      return { kind: "box", at: [0, -(k + 1) * D, 0], size: [W, D, (k + 1) * RISE], r: 3.5 };
    }),
    { kind: "sphere", at: [W / 2, -1.5 * D, 2 * RISE + 5.5], radius: 5.5, group: "ball", tone: "accent" },
  ],
  groups: { ball: { move: [0, -D, RISE] }, flag: { move: [0, 0, 6] } },
  mark: "ball",
};

export default figure;
