import type { Figure, Part } from "../types";

// A vaccine carrier: insulated box, ice packs against the walls, vials standing in the middle.
const vials: Part[] = [];
let k = 0;
for (const x of [-6, 2]) for (const y of [-6, 2, 10]) {
  const g = `v${k}`;
  vials.push(
    { kind: "cyl", at: [x + 3, y, 14], radius: 2.6, h: 8, inset: 0.3, group: g },
    { kind: "cyl", at: [x + 3, y, 22], radius: 2, h: 2.4, inset: 0.3, group: g, tone: k === 4 ? "accent" : "base" },
  );
  k++;
}

const figure: Figure = {
  slug: "sante-vaccine-cooler",
  title: "Glacière à vaccins",
  description: "Une glacière de campagne de vaccination, accumulateurs de froid et flacons : le couvercle s'ouvre, le flacon se lève.",
  category: "sante",
  tags: ["vaccin", "chaîne du froid", "glacière", "vaccination", "campagne", "santé", "flacon"],
  pro: false,
  parts: [
    { kind: "box", at: [-26, -26, -2], size: [60, 58, 2], r: 4 },
    { kind: "box", at: [-16, -16, 0], size: [32, 36, 22], r: 4 },
    { kind: "panel", face: "z", at: 22, rect: [-13, -13, 13, 17], r: 2, plate: true },
    { kind: "box", at: [-13, -13, 12], size: [3, 30, 12], r: 1 },
    ...vials,
    { kind: "panel", face: "y", at: 20, rect: [-10, 6, 10, 14], r: 1 },
    { kind: "box", at: [-16, -22, 22], size: [32, 6, 36], r: 4, group: "lid", tone: "accent" },
    { kind: "box", at: [-6, -18, 56], size: [12, 2, 4], r: 1, group: "lid" },
  ],
  groups: { lid: { move: [-3, -3, 5] }, ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`v${i}`, { move: [0, 0, 8] }])) },
  mark: "lid",
};

export default figure;
