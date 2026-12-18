import type { Figure, Vec3 } from "../types";

const keys: Vec3[] = [0, 1, 2].flatMap((i) => [0, 1, 2, 3].map((j) => [10 + j * 4.2, 6 + i * 5, 8] as Vec3));

const figure: Figure = {
  slug: "payment-terminal",
  title: "Terminal de paiement",
  description: "Un terminal de paiement sans contact : la carte sous le pointeur vient se poser pour payer.",
  category: "commerce",
  tags: ["paiement", "terminal", "carte bancaire", "sans contact", "caisse", "achat", "mobile money"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [28, 40, 8], r: 3 },
    { kind: "panel", face: "z", at: 8, rect: [4, 21, 24, 36], r: 2, plate: true, strong: true },
    { kind: "dots", points: keys, level: "m", size: 1.2 },
    { kind: "dots", points: [[22.6, 16, 8]], level: "on", size: 1.6 },
    { kind: "box", at: [-4, 6, 26], size: [22, 30, 1.6], r: 2, inset: 0.6, group: "card", tone: "accent" },
    { kind: "panel", face: "z", at: 27.6, rect: [2, 10, 8, 16], r: 1, group: "card", strong: true },
    { kind: "line", points: [[12, 10, 27.6], [12, 30, 27.6]], group: "card" },
  ],
  groups: { card: { move: [0, 0, -12] } },
};

export default figure;
