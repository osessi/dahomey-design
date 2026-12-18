import type { Figure, Part } from "../types";

// Four books, each a cover with its block of pages showing on the visible edges.
function book(x: number, y: number, z: number, w: number, d: number, h: number, g: string, accent: boolean): Part[] {
  return [
    { kind: "box", at: [x, y, z], size: [w, d, h], r: 1, group: g, tone: accent ? "accent" : "base" },
    { kind: "panel", face: "x", at: x + w, rect: [y + 1.5, z + 1, y + d - 1.5, z + h - 1], r: 0.4, plate: true, group: g },
    { kind: "line", points: [[x + w + 0.1, y + 3, z + h / 2], [x + w + 0.1, y + d - 3, z + h / 2]], group: g },
  ];
}

const figure: Figure = {
  slug: "education-book-stack",
  title: "Pile de livres",
  description: "Une pile de manuels et une pomme posée dessus : le livre sous le pointeur sort de la pile, la pomme saute.",
  category: "education",
  tags: ["livre", "manuel", "lecture", "bibliothèque", "école", "éducation", "pile"],
  pro: false,
  parts: [
    { kind: "box", at: [-28, -30, -2], size: [60, 62, 2], r: 4 },
    ...book(-20, -22, 0, 36, 44, 7, "b0", false),
    ...book(-18, -18, 7, 32, 38, 6, "b1", false),
    ...book(-22, -20, 13, 34, 40, 8, "b2", true),
    ...book(-16, -14, 21, 28, 32, 5, "b3", false),
    { kind: "line", points: [[-2, 2, 32], [-1, 2, 36]], strong: true, group: "apple" },
    { kind: "sphere", at: [-2, 2, 30], radius: 5, group: "apple" },
  ],
  groups: { b0: { move: [0, -6, 0] }, b2: { move: [8, 0, 0] }, b1: { move: [0, 8, 0] }, b3: { move: [0, 0, 5] }, apple: { move: [0, 0, 7] } },
  mark: "b2",
};

export default figure;
