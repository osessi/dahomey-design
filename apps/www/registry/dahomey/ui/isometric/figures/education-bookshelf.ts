import type { Figure, Part } from "../types";

// A library bookcase: two shelves of upright books of different heights; one leans, one is pulled out.
const shelfBooks = (z: number, row: number): Part[] => {
  const out: Part[] = [];
  let y = -30;
  const widths = [4, 5, 3, 6, 4, 5, 4, 3, 5];
  widths.forEach((w, i) => {
    const h = 12 + ((i * 5 + row * 3) % 7);
    const g = row === 0 && i === 4 ? "pull" : row === 1 && i === 2 ? "pull2" : undefined;
    out.push({ kind: "box", at: [1, y, z], size: [11, w, h], r: 0.6, inset: 0.3, group: g, tone: g === "pull" ? "accent" : "base" });
    y += w + 0.8;
  });
  return out;
};

const figure: Figure = {
  slug: "education-bookshelf",
  title: "Bibliothèque",
  description: "Une bibliothèque de classe garnie de livres : le livre sous le pointeur sort de son rayon.",
  category: "education",
  tags: ["bibliothèque", "livres", "lecture", "rayonnage", "école", "éducation", "médiathèque"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -40, -2], size: [26, 82, 2], r: 3 },
    { kind: "box", at: [-2, -36, 0], size: [3, 72, 54], r: 0.8 },
    { kind: "box", at: [-2, -36, 0], size: [16, 3, 54], r: 0.8 },
    { kind: "box", at: [-2, -33, 0], size: [16, 66, 3], r: 0.6 },
    ...shelfBooks(3, 0),
    { kind: "box", at: [-2, -33, 24], size: [16, 66, 2.4], r: 0.6 },
    ...shelfBooks(26.4, 1),
    { kind: "box", at: [-2, -33, 51], size: [16, 66, 3], r: 0.6 },
    { kind: "box", at: [-2, 33, 0], size: [16, 3, 54], r: 0.8 },
  ],
  groups: { pull: { move: [9, 0, 0] }, pull2: { move: [9, 0, 0] } },
  mark: "pull",
};

export default figure;
