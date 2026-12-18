import type { Figure, Part } from "../types";

// Three retractable bollards across a pedestrian street, each with a reflective band.
const bollard = (x: number, g: string, accent = false): Part[] => [
  { kind: "cyl", at: [x, 20, 0], radius: 7.5, h: 1, inset: 1 },
  { kind: "cyl", at: [x, 20, 1], radius: 5.5, h: 34, rings: [[32, 5.5], [34, 4]], top: 3, group: g, tone: accent ? "accent" : "base" },
  { kind: "line", points: Array.from({ length: 13 }, (_, k): [number, number, number] => {
    const a = -Math.PI / 4 + (k - 6) * 0.26;
    return [x + 5.6 * Math.cos(a), 20 + 5.6 * Math.sin(a), 26];
  }), strong: true, group: g },
  { kind: "line", points: Array.from({ length: 13 }, (_, k): [number, number, number] => {
    const a = -Math.PI / 4 + (k - 6) * 0.26;
    return [x + 5.6 * Math.cos(a), 20 + 5.6 * Math.sin(a), 22];
  }), group: g },
];

const figure: Figure = {
  slug: "securite-bollards",
  title: "Bornes escamotables",
  description: "Trois bornes escamotables en travers d'une rue piétonne : la borne sous le pointeur s'enfonce dans le sol.",
  category: "securite",
  tags: ["bornes", "potelets", "rue piétonne", "accès", "véhicules", "barrière"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -6, -3], size: [124, 52, 3], r: 4 },
    { kind: "line", points: [[-16, 4, 0.1], [108, 4, 0.1]] },
    { kind: "line", points: [[-16, 36, 0.1], [108, 36, 0.1]] },
    ...bollard(10, "b0"),
    ...bollard(46, "b1", true),
    ...bollard(82, "b2"),
  ],
  groups: { b0: { move: [0, 0, -28] }, b1: { move: [0, 0, -28] }, b2: { move: [0, 0, -28] } },
  mark: "b1",
  spread: 0.3,
};

export default figure;
