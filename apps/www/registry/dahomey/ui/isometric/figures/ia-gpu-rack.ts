import type { Figure, Part } from "../types";

// A training node: an open chassis holding four GPU cards, each with two fans on its +y face.
const card = (k: number, g: string, accent = false): Part[] => {
  const z = 6 + k * 14;
  return [
    { kind: "box", at: [4, 0, z], size: [72, 40, 10], r: 2, group: g, tone: accent ? "accent" : "base" },
    ...[22, 54].map((x): Part => ({ kind: "cyl", axis: "y", at: [x, 40, z + 5], radius: 4.2, h: 0.4, inset: 0.6, group: g })),
    ...[22, 54].map((x): Part => ({ kind: "line", points: [[x - 3, 40.5, z + 5], [x + 3, 40.5, z + 5]], group: g })),
    { kind: "box", at: [76, 4, z + 2], size: [2, 32, 6], r: 0.6, inset: 0.2, group: g },
  ];
};

const figure: Figure = {
  slug: "ia-gpu-rack",
  title: "Serveur de calcul GPU",
  description: "Un serveur de calcul et ses quatre cartes graphiques : la carte sous le pointeur glisse hors du châssis.",
  category: "ia",
  tags: ["gpu", "entraînement", "calcul", "serveur", "modèle", "accélérateur"],
  pro: false,
  parts: [
    { kind: "box", at: [0, -4, 0], size: [84, 48, 4], r: 2 },
    { kind: "box", at: [0, -4, 0], size: [3, 48, 64], r: 1 },
    { kind: "box", at: [0, -4, 0], size: [84, 3, 64], r: 1 },
    ...card(0, "g0"),
    ...card(1, "g1"),
    ...card(2, "g2", true),
    ...card(3, "g3"),
    { kind: "box", at: [0, -4, 62], size: [84, 48, 3], r: 2 },
  ],
  groups: { g0: { move: [0, 14, 0] }, g1: { move: [0, 14, 0] }, g2: { move: [0, 14, 0] }, g3: { move: [0, 14, 0] } },
  mark: "g2",
  spread: 0.15,
};

export default figure;
