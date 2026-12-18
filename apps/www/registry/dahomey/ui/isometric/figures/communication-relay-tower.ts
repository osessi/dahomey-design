import type { Figure, Part } from "../types";

// A telecom relay mast: a lattice tower, panel antennas at the top, a microwave dish, a cabinet below.
const H = 96;
const lattice: Part[] = Array.from({ length: 6 }, (_, k): Part[] => {
  const z0 = k * 16;
  const z1 = z0 + 16;
  const w0 = 10 - (k * 6) / 6;
  const w1 = 10 - ((k + 1) * 6) / 6;
  return [
    { kind: "line", points: [[-w0, w0, z0], [w1, w1, z1]] },
    { kind: "line", points: [[w0, w0, z0], [-w1, w1, z1]] },
    { kind: "line", points: [[w0, -w0, z0], [w1, w1, z1]] },
    { kind: "line", points: [[w0, w0, z0], [w1, -w1, z1]] },
  ];
}).flat();

const figure: Figure = {
  slug: "communication-relay-tower",
  title: "Pylône relais",
  description: "Un pylône relais, ses antennes et sa parabole : les antennes montent d'un cran, la parabole se tourne vers le visiteur.",
  category: "communication",
  tags: ["relais", "antenne", "réseau mobile", "4g", "pylône", "couverture"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -30, -3], size: [64, 64, 3], r: 4 },
    { kind: "box", at: [-26, -26, 0], size: [8, 8, 2], r: 1 },
    { kind: "line", points: [[-10, -10, 0], [-4, -4, H]], strong: true },
    { kind: "line", points: [[10, -10, 0], [4, -4, H]], strong: true },
    { kind: "line", points: [[-10, 10, 0], [-4, 4, H]], strong: true },
    ...lattice,
    { kind: "line", points: [[10, 10, 0], [4, 4, H]], strong: true },
    { kind: "box", at: [14, 14, 0], size: [14, 12, 18], r: 2 },
    { kind: "panel", face: "x", at: 28, rect: [17, 4, 23, 14], r: 1 },
    { kind: "cyl", axis: "x", at: [6, 0, 56], radius: 2, top: 9, h: 5, inset: 1, group: "dish" },
    { kind: "box", at: [-9, -2, H - 4], size: [3, 4, 18], r: 1.2, group: "antennas" },
    { kind: "box", at: [-2, -9, H - 4], size: [4, 3, 18], r: 1.2, group: "antennas" },
    { kind: "cyl", at: [0, 0, H], radius: 3, h: 4, group: "antennas" },
    { kind: "box", at: [6, -2, H - 4], size: [3, 4, 18], r: 1.2, group: "antennas", tone: "accent" },
    { kind: "box", at: [-2, 6, H - 4], size: [4, 3, 18], r: 1.2, group: "antennas", tone: "accent" },
    { kind: "line", points: [[0, 0, H + 4], [0, 0, H + 18]], strong: true, group: "antennas" },
  ],
  groups: { antennas: { move: [0, 0, 8] }, dish: { move: [6, 0, 0] } },
  mark: "antennas",
};

export default figure;
