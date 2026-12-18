import type { Figure } from "../types";

// A village hand pump on its concrete apron: column, pump head, long handle, spout over a basin.
const figure: Figure = {
  slug: "afrique-hand-pump",
  title: "Pompe du village",
  description: "La pompe à motricité humaine du village, sa dalle et sa bassine : le bras de la pompe s'abaisse, la bassine se remplit.",
  category: "afrique",
  tags: ["pompe", "forage", "eau potable", "village", "puits", "bassine", "afrique de l'ouest"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 34, h: 2 },
    { kind: "cyl", at: [0, 0, 0], radius: 26, h: 3, inset: 1 },
    { kind: "panel", face: "z", at: 3, rect: [-18, -18, 18, 18], r: 18 },
    { kind: "cyl", at: [-4, -4, 3], radius: 5, top: 4, h: 4, inset: 0.4 },
    { kind: "cyl", at: [-4, -4, 7], radius: 3.4, h: 30, inset: 0.4, tone: "accent" },
    { kind: "box", at: [-9, -9, 34], size: [10, 10, 10], r: 2 },
    { kind: "cyl", axis: "x", at: [1, -4, 30], radius: 1.6, h: 8, inset: 0.3 },
    { kind: "line", points: [[-4, -6, 44], [-4, -36, 48]], strong: true, group: "handle" },
    { kind: "box", at: [-6, -40, 46], size: [4, 6, 3], r: 1.4, group: "handle" },
    { kind: "cyl", at: [12, -4, 3], radius: 8, top: 10, h: 7, inset: 0.8 },
    { kind: "panel", face: "z", at: 10, rect: [3, -13, 21, 5], r: 9, plate: true },
    { kind: "panel", face: "z", at: 6, rect: [5, -11, 19, 3], r: 7, plate: true, group: "water" },
  ],
  groups: { handle: { move: [0, 0, -10] }, water: { move: [0, 0, 3] } },
  mark: "handle",
};

export default figure;
