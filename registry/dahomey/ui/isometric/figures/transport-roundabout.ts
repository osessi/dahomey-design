import type { Figure, Part, Vec3 } from "../types";

// A roundabout: a planted island, the ring road and four arms, three cars going round.
const ring = (r: number): Vec3[] => Array.from({ length: 48 }, (_, k): Vec3 => [r * Math.cos((k / 48) * Math.PI * 2), r * Math.sin((k / 48) * Math.PI * 2), 2.05]);
const car = (x: number, y: number, along: "x" | "y", g: string, accent = false): Part[] => {
  const [w, d] = along === "x" ? [17, 10] : [10, 17];
  return [
    { kind: "box", at: [x - w / 2, y - d / 2, 2], size: [w, d, 5.5], r: 2.5, group: g, tone: accent ? "accent" : "base" },
    { kind: "box", at: [x - w / 4, y - d / 4, 7.5], size: [w / 2, d / 2, 3.4], r: 1.2, group: g },
  ];
};

const figure: Figure = {
  slug: "transport-roundabout",
  title: "Rond-point",
  description: "Un rond-point planté, son anneau et ses quatre routes : la voiture sous le pointeur avance sur sa voie.",
  category: "transport",
  tags: ["rond-point", "carrefour", "route", "circulation", "voitures", "ville"],
  pro: false,
  parts: [
    { kind: "box", at: [-70, -70, -2], size: [140, 140, 2], r: 6 },
    { kind: "box", at: [-70, -12, 0], size: [140, 24, 2], r: 1 },
    { kind: "box", at: [-12, -70, 0], size: [24, 140, 2], r: 1 },
    { kind: "cyl", at: [0, 0, 0], radius: 40, h: 2, inset: 1 },
    { kind: "line", closed: true, points: ring(29) },
    ...[[-66, -44], [44, 66]].flatMap(([a, b]): Part[] => [
      { kind: "line", points: [[a, 0, 2.05], [b, 0, 2.05]] },
      { kind: "line", points: [[0, a, 2.05], [0, b, 2.05]] },
    ]),
    ...car(-6, -55, "y", "c0"),
    ...car(-28, 10, "x", "c1"),
    { kind: "cyl", at: [0, 0, 2], radius: 18, h: 4, inset: 1.2 },
    { kind: "cyl", at: [0, 0, 6], radius: 2, h: 10 },
    { kind: "sphere", at: [0, 0, 22], radius: 10 },
    ...car(54, 6, "x", "c2", true),
    ...car(24, 18, "x", "c3"),
  ],
  groups: { c0: { move: [0, 16, 0] }, c1: { move: [0, 10, 0] }, c2: { move: [-16, 0, 0] }, c3: { move: [-8, 6, 0] } },
  mark: "c2",
};

export default figure;
