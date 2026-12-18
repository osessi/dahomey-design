import type { Figure } from "../types";

const figure: Figure = {
  slug: "gift-box",
  title: "Boîte cadeau",
  description: "Une boîte cadeau nouée d'un ruban : son couvercle se soulève au passage du pointeur.",
  category: "commerce",
  tags: ["cadeau", "promotion", "offre", "fidélité", "fête", "bon d'achat", "commerce"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [40, 40, 28], r: 1.5 },
    { kind: "panel", face: "x", at: 40, rect: [16, 0, 24, 26], r: 0.5, plate: true, tone: "accent" },
    { kind: "panel", face: "y", at: 40, rect: [16, 0, 24, 26], r: 0.5, plate: true, tone: "accent" },
    { kind: "box", at: [-1.5, -1.5, 26], size: [43, 43, 7], r: 2, group: "lid" },
    { kind: "panel", face: "z", at: 33, rect: [16, -1.5, 24, 41.5], r: 0.5, plate: true, group: "lid", tone: "accent" },
    { kind: "panel", face: "z", at: 33, rect: [-1.5, 16, 41.5, 24], r: 0.5, plate: true, group: "lid", tone: "accent" },
    { kind: "sphere", at: [15, 20, 37], radius: 4.5, group: "lid", tone: "accent" },
    { kind: "sphere", at: [25, 20, 37], radius: 4.5, group: "lid", tone: "accent" },
  ],
  groups: { lid: { move: [0, 0, 14] } },
};

export default figure;
