import type { Figure } from "../types";

// A range of peaks over a lake, snow on the highest, a cloud drifting by.
const figure: Figure = {
  slug: "nature-mountain",
  title: "Montagnes et lac",
  description: "Un massif aux sommets enneigés au-dessus d'un lac : le nuage dérive, la neige du sommet scintille.",
  category: "nature",
  tags: ["montagne", "sommet", "neige", "lac", "paysage", "nature", "randonnée"],
  pro: false,
  parts: [
    { kind: "box", at: [-44, -40, -2], size: [92, 84, 2], r: 4 },
    { kind: "cyl", at: [-16, -16, 0], radius: 26, top: 1, h: 56, inset: 0.6 },
    { kind: "cyl", at: [-16, -16, 40], radius: 8.6, top: 1, h: 16, inset: 0.4, group: "snow", tone: "accent" },
    { kind: "cyl", at: [16, -20, 0], radius: 20, top: 1, h: 36, inset: 0.6 },
    { kind: "cyl", at: [16, -20, 26], radius: 6, top: 1, h: 10, inset: 0.4 },
    { kind: "cyl", at: [-24, 14, 0], radius: 16, top: 1, h: 26, inset: 0.6 },
    { kind: "slab", points: [[4, 8], [30, 6], [40, 18], [34, 34], [10, 34], [0, 22]], z: 0, h: 0.8, r: 5, group: "lake" },
    { kind: "line", points: [[14, 18, 1], [24, 18, 1]], group: "lake" },
    { kind: "line", points: [[18, 26, 1], [30, 26, 1]], group: "lake" },
    { kind: "sphere", at: [30, -30, 50], radius: 6, group: "cloud" },
    { kind: "sphere", at: [36, -34, 52], radius: 7, group: "cloud" },
    { kind: "sphere", at: [40, -28, 50], radius: 5, group: "cloud" },
  ],
  groups: { cloud: { move: [0, -12, 0] }, snow: { move: [0, 0, 4] }, lake: { move: [0, 0, 1] } },
  mark: "cloud",
};

export default figure;
