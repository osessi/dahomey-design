import type { Figure, Part } from "../types";

// A page lying flat, and a dialog card raised above it with its title, text, two buttons and a close mark.
const figure: Figure = {
  slug: "interface-modal-dialog",
  title: "Fenêtre modale",
  description: "Une page et sa fenêtre modale posée au-dessus : la modale se soulève, le bouton principal s'enfonce.",
  category: "interface",
  tags: ["modale", "dialogue", "fenêtre", "confirmation", "ui", "pop-up"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [130, 100, 3], r: 6 },
    { kind: "panel", face: "z", at: 3, rect: [8, 8, 122, 18], r: 3 },
    ...[0, 1, 2, 3].map((k): Part => ({ kind: "panel", face: "z", at: 3, rect: [8 + k * 29, 26, 33 + k * 29, 50], r: 3 })),
    ...[0, 1, 2].map((k): Part => ({ kind: "line", points: [[8, 62 + k * 9, 3.1], [k === 2 ? 80 : 122, 62 + k * 9, 3.1]] })),
    { kind: "box", at: [25, 22, 16], size: [80, 58, 4], r: 5, group: "modal" },
    { kind: "line", points: [[33, 30, 20.1], [70, 30, 20.1]], strong: true, group: "modal" },
    { kind: "line", points: [[95, 29, 20.1], [99, 33, 20.1]], group: "modal" },
    { kind: "line", points: [[99, 29, 20.1], [95, 33, 20.1]], group: "modal" },
    { kind: "line", points: [[33, 40, 20.1], [96, 40, 20.1]], group: "modal" },
    { kind: "line", points: [[33, 47, 20.1], [84, 47, 20.1]], group: "modal" },
    { kind: "box", at: [52, 62, 20], size: [22, 10, 2.4], r: 3, group: "modal" },
    { kind: "box", at: [77, 62, 20], size: [22, 10, 3.4], r: 3, group: "cta", tone: "accent" },
  ],
  groups: { modal: { move: [0, 0, 10] }, cta: { move: [0, 0, 8.6] } },
  mark: "cta",
};

export default figure;
