import type { Figure, Part } from "../types";

/** A slice standing in its slot, its foot hidden in the toaster. */
const toast = (x: number, g: string, accent = false): Part => ({
  kind: "box",
  at: [x, 5, 21.6],
  size: [2.6, 16, 9],
  r: 2.5,
  inset: 0.5,
  group: g,
  tone: accent ? "accent" : "base",
});

const figure: Figure = {
  slug: "maison-toaster",
  title: "Grille-pain",
  description: "Un grille-pain et ses deux tranches : la tranche sous le pointeur saute, la manette descend, l'assiette se lève.",
  category: "maison",
  tags: ["grille-pain", "toast", "pain", "petit-déjeuner", "cuisine", "électroménager", "matin"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [26, 26, 22], r: 7 },
    { kind: "panel", face: "z", at: 22, rect: [7.5, 4, 11, 22], r: 1.5, plate: true },
    toast(8, "t0"),
    { kind: "panel", face: "z", at: 22, rect: [14.5, 4, 18, 22], r: 1.5, plate: true },
    toast(15, "t1", true),
    { kind: "box", at: [10, 26, 14], size: [6, 3, 2.5], r: 1, inset: 0.3, group: "lever" },
    { kind: "box", at: [34, 8, 0], size: [20, 20, 1.5], r: 3 },
    { kind: "box", at: [38, 10, 1.5], size: [12, 14, 2.4], r: 2, group: "plate" },
  ],
  groups: { t0: { move: [0, 0, 9] }, t1: { move: [0, 0, 9] }, lever: { move: [0, 0, -5] }, plate: { move: [0, 0, 5] } },
  mark: "t1",
};

export default figure;
