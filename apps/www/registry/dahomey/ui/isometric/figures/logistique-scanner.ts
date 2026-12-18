import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "logistique-scanner",
  title: "Lecteur de codes-barres",
  description: "Un lecteur de codes-barres pointé sur un carton : le lecteur se lève ou le carton glisse, le faisceau reste sur l'étiquette.",
  category: "logistique",
  tags: ["scanner", "code-barres", "lecteur", "inventaire", "traçabilité", "étiquette"],
  pro: false,
  parts: [
    { kind: "box", at: [26, -4, 0], size: [32, 30, 18], r: 1, group: "box" },
    { kind: "panel", face: "z", at: 18, rect: [32, 4, 52, 18], r: 1, plate: true, group: "box" },
    ...[33.5, 35, 37.5, 39, 40, 42.5, 44, 46.5, 48, 50].map((x, i): Part => ({ kind: "line", points: [[x, 6, 18], [x, 16, 18]], strong: i % 3 === 0, group: "box" })),
    { kind: "line", points: [[42, -4, 9], [42, 26, 9]], group: "box" },
    { kind: "extrude", axis: "y", from: 3, to: 9, profile: [[-4, 6], [3, 4], [8, 22], [0, 22]], r: 2, group: "gun" },
    { kind: "box", at: [4, 4, 19], size: [5, 4, 5], r: 1, group: "gun" },
    { kind: "box", at: [-6, 1, 22], size: [26, 10, 10], r: 4, group: "gun" },
    { kind: "panel", face: "x", at: 20, rect: [2.5, 24, 9.5, 30], r: 1.5, plate: true, group: "gun", tone: "accent" },
    { kind: "line", points: [[20, 6, 27], [33.5, 11, 18]], ends: ["gun", "box"] },
    { kind: "line", points: [[20, 6, 27], [50, 11, 18]], ends: ["gun", "box"] },
  ],
  groups: { gun: { move: [-2, 0, 10] }, box: { move: [8, 0, 0] } },
  mark: "gun",
};

export default figure;
