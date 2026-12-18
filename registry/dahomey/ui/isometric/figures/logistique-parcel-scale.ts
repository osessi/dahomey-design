import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "logistique-parcel-scale",
  title: "Pèse-colis",
  description: "Une balance de quai avec son afficheur : le colis se soulève du plateau, l'afficheur se tourne vers vous.",
  category: "logistique",
  tags: ["balance", "pesée", "poids", "colis", "expédition", "tarif", "quai"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, 18, 0], size: [5, 6, 32], r: 1.2 },
    { kind: "box", at: [-9, 12, 32], size: [8, 18, 12], r: 2, group: "display" },
    { kind: "panel", face: "x", at: -1, rect: [14, 34, 28, 42], r: 1, plate: true, group: "display" },
    { kind: "line", points: [[-1, 16, 38], [-1, 24, 38]], group: "display", strong: true },
    { kind: "dots", points: [[-1, 26, 38]], level: "on", group: "display" },
    { kind: "box", at: [0, 0, 0], size: [44, 42, 4], r: 2 },
    { kind: "box", at: [3, 3, 4], size: [38, 36, 1.6], r: 1.5, inset: 0.6 },
    { kind: "box", at: [9, 7, 5.6], size: [26, 28, 18], r: 1, group: "parcel", tone: "accent" },
    { kind: "line", points: [[22, 7, 23.6], [22, 35, 23.6], [22, 35, 5.6]], group: "parcel" },
    { kind: "panel", face: "x", at: 35, rect: [12, 9, 22, 15], r: 0.8, group: "parcel" },
  ],
  groups: { parcel: { move: [0, 0, 10] }, display: { move: [4, 0, 2] } },
  mark: "parcel",
};

export default figure;
