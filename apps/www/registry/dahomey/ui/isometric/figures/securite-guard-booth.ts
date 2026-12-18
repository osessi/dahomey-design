import type { Figure } from "../types";

// A guard booth at a gate: glazed sides, an overhanging roof with a lamp, a sliding door facing +y.
const figure: Figure = {
  slug: "securite-guard-booth",
  title: "Poste de garde",
  description: "Un poste de garde vitré : la porte coulisse, la lampe du toit se lève et s'allume.",
  category: "securite",
  tags: ["gardien", "poste de garde", "vigile", "entrée", "site", "surveillance"],
  pro: false,
  parts: [
    { kind: "box", at: [-12, -12, -2], size: [80, 76, 2], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [44, 40, 20], r: 2 },
    { kind: "box", at: [0, 0, 20], size: [44, 40, 24], r: 2 },
    { kind: "panel", face: "x", at: 44, rect: [4, 22, 36, 40], r: 1.5, plate: true },
    { kind: "line", points: [[44, 20, 22], [44, 20, 40]] },
    { kind: "panel", face: "y", at: 40, rect: [24, 22, 40, 40], r: 1.5, plate: true },
    { kind: "panel", face: "y", at: 40, rect: [4, 0, 20, 40], r: 1, plate: true },
    { kind: "box", at: [4, 40, 0], size: [16, 2, 38], r: 1, group: "door" },
    { kind: "box", at: [16, 42, 18], size: [2, 2, 6], r: 0.6, group: "door" },
    { kind: "box", at: [-4, -4, 44], size: [52, 48, 4], r: 2 },
    { kind: "cyl", at: [22, 20, 48], radius: 4, h: 3, group: "lamp" },
    { kind: "cyl", at: [22, 20, 51], radius: 3.4, top: 1.6, h: 6, rings: [[3, 3.2]], group: "lamp", tone: "accent" },
  ],
  groups: { door: { move: [18, 0, 0] }, lamp: { move: [0, 0, 6] } },
  mark: "lamp",
};

export default figure;
