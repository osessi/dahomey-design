import type { Figure, Part } from "../types";

// A school bag standing up: body, rounded flap over the top, front pocket, straps and handle.
const figure: Figure = {
  slug: "education-backpack",
  title: "Cartable",
  description: "Un cartable d'écolier, sa poche et sa règle qui dépasse : le rabat se soulève, la trousse sort de la poche.",
  category: "education",
  tags: ["cartable", "sac à dos", "école", "rentrée", "élève", "éducation", "fournitures"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -26, -2], size: [52, 54, 2], r: 4 },
    { kind: "box", at: [-14, -2, 30], size: [4, 4, 14], r: 1, inset: 0.3 },
    { kind: "box", at: [-12, -16, 0], size: [18, 32, 40], r: 6 },
    { kind: "line", points: [[-12, -10, 4], [-15, -10, 20], [-12, -10, 36]], strong: true },
    { kind: "box", at: [6, -10, 4], size: [6, 20, 15], r: 4, group: "pocket", tone: "accent" },
    { kind: "box", at: [7, -4, 14], size: [5, 8, 3], r: 1.4, group: "pouch" },
    { kind: "box", at: [-13, -17, 36], size: [21, 34, 6], r: 3, group: "flap" },
    { kind: "box", at: [6, -17, 24], size: [3, 34, 18], r: 2, group: "flap" },
    { kind: "box", at: [8.6, -3, 25], size: [1.4, 6, 4], r: 0.6, inset: 0.2, group: "flap" },
    { kind: "line", points: [[-6, -4, 42], [-6, -4, 47], [-6, 4, 47], [-6, 4, 42]], strong: true, group: "flap" },
  ],
  groups: { flap: { move: [-3, 0, 6] }, pocket: { move: [4, 0, 0] }, pouch: { move: [0, 0, 8] } },
  mark: "flap",
};

export default figure;
