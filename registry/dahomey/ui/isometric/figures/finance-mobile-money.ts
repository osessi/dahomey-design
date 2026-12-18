import type { Figure } from "../types";

// A phone standing on a little dock, a transfer on its screen, coins flowing in from the side.
const figure: Figure = {
  slug: "finance-mobile-money",
  title: "Paiement mobile",
  description: "Un téléphone sur son socle, un transfert à l'écran : la pièce glisse vers le téléphone, la carte du transfert s'avance.",
  category: "finance",
  tags: ["mobile money", "transfert", "téléphone", "paiement", "portefeuille mobile", "envoi"],
  pro: false,
  parts: [
    { kind: "box", at: [-20, -10, -3], size: [96, 66, 3], r: 5 },
    { kind: "box", at: [0, 8, 0], size: [36, 26, 4], r: 3 },
    { kind: "box", at: [4, 14, 4], size: [28, 7, 66], r: 4 },
    { kind: "panel", face: "y", at: 21, rect: [7, 8, 29, 64], r: 2.5, plate: true },
    { kind: "panel", face: "y", at: 21, rect: [14, 66, 22, 67.5], r: 0.7 },
    { kind: "line", points: [[11, 21, 56], [25, 21, 56]], strong: true },
    { kind: "line", points: [[11, 21, 51], [21, 21, 51]] },
    { kind: "box", at: [9, 21, 26], size: [18, 2, 16], r: 2, group: "transfer", tone: "accent" },
    { kind: "line", points: [[12, 23, 34], [24, 23, 34], [20, 23, 37]], strong: true, group: "transfer" },
    { kind: "line", points: [[24, 23, 31], [12, 23, 31], [16, 23, 28]], group: "transfer" },
    { kind: "line", points: [[11, 21, 18], [25, 21, 18]] },
    { kind: "line", points: [[11, 21, 13], [19, 21, 13]] },
    { kind: "cyl", axis: "y", at: [56, 24, 18], radius: 8, h: 2.4, inset: 1, group: "coin" },
    { kind: "cyl", axis: "y", at: [56, 26.4, 18], radius: 4.6, h: 0.4, inset: 0.6, group: "coin" },
    { kind: "dots", points: [[44, 25, 18], [40, 25, 18], [36, 25, 18]], level: "off", size: 1.1, group: "coin" },
  ],
  groups: { coin: { move: [-12, 0, 2] }, transfer: { move: [0, 8, 0] } },
  mark: "transfer",
};

export default figure;
